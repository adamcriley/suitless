// Offline play, part 2: runs on the title and map page (home.html, inside suitless.html's frame). Part 1 is sw.js.
// - start(): turns offline play on, then checks for a new version and offers a reload when there is one.
// - saveAll(): downloads every picture, for "Save for offline play" in the map's menu. Without it, pictures are kept as they're seen.
// On this computer (localhost, Live Server) it stays off, so you always see your latest edits.
// To try it there: run localStorage.setItem('suitless.offlineTest','1') in the browser console and reload. Remove it to turn it off again.
window.OFFLINE = (() => {
  const BOX = 'suitless-1', EVERY = 10 * 60 * 1000;   // look for a new version at most every 10 minutes
  const get = k => { try { return localStorage.getItem('suitless.' + k); } catch { return null; } };
  const set = (k, v) => { try { localStorage.setItem('suitless.' + k, v); } catch {} };
  const can = 'serviceWorker' in navigator && 'caches' in window && location.protocol !== 'file:' && !SL.ITCH && (!SL.DEV || get('offlineTest') === '1');
  const key = f => new URL(f, location.href.split('#')[0]).href;
  const fresh = f => fetch(f + '?fresh', {cache:'no-cache'});
  const plain = async r => new Response(await r.blob(), {status:200, headers:{'Content-Type': r.headers.get('Content-Type') || ''}});
  let busy = null;

  // ready: called when a new version has been stored and only needs a reload
  async function start(ready){
    if(!can){
      if(SL.DEV && 'serviceWorker' in navigator && location.protocol !== 'file:'){   // clear up after a test
        for(const r of await navigator.serviceWorker.getRegistrations()) if(r.scope === key('./')) await r.unregister();
        if('caches' in window) await caches.delete(BOX); }
      return; }
    try {
      await navigator.serviceWorker.register('sw.js');
      await navigator.serviceWorker.ready;
      if(Date.now() - (+get('checked') || 0) < EVERY || !navigator.onLine) return;
      if(await check()) ready();
      set('checked', Date.now());
    } catch(e) { /* no signal, or a private window: the game still works as a normal page */ }
  }

  // Fetch the game's pages and scripts again; if any differ from the stored ones, store the whole new set together.
  async function check(){
    const box = await caches.open(BOX), old = {}, now = {};
    const files = (await box.keys()).map(r => r.url).filter(u => !/\/(art\/.+\.webp|sound\/.+\.mp3)$/.test(u));
    const got = await Promise.all(files.map(async u => { const r = await fresh(u); if(!r.ok) throw new Error(u); return [u, await plain(r)]; }));
    let changed = false;
    for(const [u, r] of got){
      const a = await (await box.match(u)).clone().arrayBuffer(), b = await r.clone().arrayBuffer();
      const x = new Uint8Array(a), y = new Uint8Array(b);
      if(x.length !== y.length || x.some((v, k) => v !== y[k])) changed = true;
      if(u.endsWith('/art/files.json')){ Object.assign(old, JSON.parse(new TextDecoder().decode(a))); Object.assign(now, JSON.parse(new TextDecoder().decode(b))); }
    }
    if(!changed) return false;
    for(const [u, r] of got) await box.put(u, r);
    for(const f in old) if(!now[f] || now[f][1] !== old[f][1]) await box.delete(key(f));   // repainted pictures are fetched again
    if(get('offline') === '1') saveAll(() => {}).catch(() => {});
    return true;
  }

  async function missing(){
    const box = await caches.open(BOX), list = await (await fetch('art/files.json')).json();
    const have = new Set((await box.keys()).map(r => r.url));
    return Object.entries(list).filter(([f]) => !have.has(key(f))).map(([f, [size]]) => ({f, size}));
  }
  // What the menu button says
  async function state(){
    if(!can || !navigator.serviceWorker.controller) return null;
    if(busy) return 'busy';
    try { const m = await missing(); return m.length ? Math.max(1, Math.round(m.reduce((a, x) => a + x.size, 0) / 1048576)) : 'done'; } catch { return null; }
  }
  // step(percent) is called as it goes. Pictures already stored are skipped, so it can be stopped and picked up again.
  function saveAll(step){
    return busy ??= (async () => {
      try {
        navigator.storage?.persist?.();   // ask the browser not to clear it when space runs short
        const todo = await missing(), all = todo.reduce((a, x) => a + x.size, 0) || 1, box = await caches.open(BOX); let done = 0;
        const worker = async () => { for(let x; (x = todo.shift());){ const r = await fresh(x.f); if(r.ok) await box.put(key(x.f), await plain(r)); else if(r.status !== 404) throw new Error(x.f); done += x.size; step(Math.floor(done / all * 100)); } };
        await Promise.all([1,2,3,4,5,6].map(worker)); set('offline', '1');
      } finally { busy = null; }
    })();
  }
  return {start, state, saveAll};
})();
