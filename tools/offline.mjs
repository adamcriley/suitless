// Writes art/files.json: the list of every picture (art/) and sound (sound/) in the game, with its size and a fingerprint.
// Offline play (offline.js) uses it to download the whole game and to spot repainted pictures.
// tools/thumbs.mjs runs this by itself after card art changes. After adding other art, run:   node tools/offline.mjs
import {readdirSync, readFileSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export function artList(base = root){
  const out = {}, walk = d => { for(const e of readdirSync(join(base, d), {withFileTypes:true}).sort((a, b) => a.name < b.name ? -1 : 1)){
    const f = d + '/' + e.name; if(e.isDirectory()) walk(f); else if(f.endsWith('.webp')||f.endsWith('.mp3')){ const b = readFileSync(join(base, f)); out[f] = [b.length, createHash('sha1').update(b).digest('hex').slice(0, 8)]; } } };
  walk('art'); walk('sound'); return out; }   // sound/ too: "Save for offline play" downloads the music and effects
export function writeList(base = root){
  const l = artList(base), n = Object.keys(l).length; writeFileSync(join(base, 'art/files.json'), '{\n' + Object.entries(l).map(([f, v]) => JSON.stringify(f) + ':' + JSON.stringify(v)).join(',\n') + '\n}\n');
  console.log(`Offline list: ${n} pictures and sounds, ${(Object.values(l).reduce((a, v) => a + v[0], 0) / 1048576).toFixed(1)} MB.`); }
if(process.argv[1] && fileURLToPath(import.meta.url).toLowerCase() === process.argv[1].replace(/\//g, '\\').toLowerCase() || process.argv[1]?.endsWith('tools/offline.mjs')) writeList();
