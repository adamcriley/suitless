// Offline play, part 1: the helper the browser keeps running for this site (a "service worker").
// It answers the game's own requests from the copy stored on the device, so the game opens with no signal.
// Nothing here needs changing for a new version: offline.js (part 2) looks for changed files each time the map opens.
// If a page or script is added to the game, add it to CODE below.
const BOX = 'suitless-1';
// index.html is left out on purpose: it only sends players on to suitless.html, and it may become a "coming soon" page again for a big update.
const CODE = ['suitless.html','home.html','battle.html','camp.html','shop.html','ending.html','courts.js','dungeons.js','data.js','story-courts.js','story.js','offline.js','audio.js','suitless.webmanifest',
  'logo.webp','fonts/fonts.css','fonts/cinzel-700.woff2','fonts/crimson-text-600.woff2','art/files.json'];
const ROOT = new URL('./', self.location).pathname;

self.addEventListener('install', e => e.waitUntil((async () => {
  const box = await caches.open(BOX);
  // all or nothing: a half-stored game is worse than none
  const got = await Promise.all(CODE.map(async f => { const r = await fetch(f, {cache:'reload'}); if(!r.ok) throw new Error(f); return [f, await clean(r)]; }));
  for(const [f, r] of got) await box.put(ROOT + f, r);
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for(const k of await caches.keys()) if(k.startsWith('suitless-') && k !== BOX) await caches.delete(k);
  await self.clients.claim();
})()));

// A copy without any "I was redirected" mark, which browsers refuse to open as a page.
const clean = async r => new Response(await r.blob(), {status:200, headers:{'Content-Type': r.headers.get('Content-Type') || ''}});

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  // Only this game's own files. Fight results going to the sheet, and offline.js checking for updates (?fresh), pass straight through.
  if(e.request.method !== 'GET' || u.origin !== self.location.origin || !u.pathname.startsWith(ROOT) || u.search === '?fresh') return;
  let f = decodeURIComponent(u.pathname.slice(ROOT.length));
  if(CODE.includes(f + '.html')) f += '.html';
  if(!CODE.includes(f) && !/^art\/.+\.webp$/.test(f) && !/^sound\/.+\.mp3$/.test(f)) return;   // music and effects are kept as they're heard, like pictures
  e.respondWith(serve(f, e.request));
});
async function serve(f, req){
  const box = await caches.open(BOX), key = ROOT + f, have = await box.match(key);
  if(have) return have;
  try {
    const r = await fetch(f.endsWith('.html') ? key : req);
    if(r.ok) { const c = await clean(r); box.put(key, c.clone()).catch(() => {}); return c; }   // a full phone: play on without storing
    return r;
  } catch(err) {
    // no signal and not stored: a card's small picture will do for its big one
    const small = f.startsWith('art/cards/') && !f.startsWith('art/cards/small/') && await box.match(ROOT + f.replace('art/cards/', 'art/cards/small/'));
    return small || Response.error();
  }
}
