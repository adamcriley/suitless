// Makes the small card pictures the game shows in hands, lists and the shop: art/cards/small/<id>.webp.
// The full pictures in art/cards are 768×1344 (about 190 KB); cards on screen are mostly under 150 px wide, so phones
// were downloading ten times more than they show. Zoomed cards still use the full picture.
//
// Run it whenever card art is added or changed:   node tools/thumbs.mjs
// It needs the image library sharp once:          npm i -D sharp
// Only pictures that are new or newer than their small copy are redone; add --all to redo every one.
// If a small copy is missing, the game falls back to the full picture (data.js faceHTML), so nothing breaks meanwhile.
import sharp from 'sharp';
import {readdirSync, statSync, mkdirSync, existsSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const WIDTH = 320;      // twice the largest small card on screen, so it stays sharp on phones
const QUALITY = 80;
const root = process.argv.find(a => !a.startsWith('-') && existsSync(join(a, 'art'))) || join(dirname(fileURLToPath(import.meta.url)), '..');
const all = process.argv.includes('--all');
const src = join(root, 'art/cards'), out = join(src, 'small');
mkdirSync(out, {recursive: true});

let made = 0, kept = 0, before = 0, after = 0;
for (const f of readdirSync(src).filter(f => f.endsWith('.webp'))) {
  const a = join(src, f), b = join(out, f);
  if (!all && existsSync(b) && statSync(b).mtimeMs >= statSync(a).mtimeMs) { kept++; continue; }
  await sharp(a).resize({width: WIDTH}).webp({quality: QUALITY}).toFile(b);
  before += statSync(a).size; after += statSync(b).size; made++;
}
const kb = n => Math.round(n / 1024);
console.log(`Small card pictures: ${made} made${kept ? `, ${kept} already up to date` : ''}.` + (made ? ` ${kb(before)} KB of full pictures became ${kb(after)} KB.` : ''));

// The picture list for offline play changes with the art.
(await import('./offline.mjs')).writeList(root);
