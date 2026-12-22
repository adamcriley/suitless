// Packs the game for itch.io: writes itch/suitless-itch.zip with the pages, scripts, fonts, pictures and sounds.
// Upload it on the itch page as "HTML" and tick "This file will be played in the browser".
// The itch copy knows it's on itch (SL.ITCH in data.js): no offline play there, and its fights and crash reports are marked 'itch'.
// Usage: node tools/itch.mjs
import {readdirSync, readFileSync, writeFileSync, mkdirSync, statSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import zlib from 'node:zlib';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const TOP = ['index.html', 'suitless.html', 'home.html', 'battle.html', 'camp.html', 'shop.html', 'ending.html',
  'audio.js', 'courts.js', 'dungeons.js', 'data.js', 'story-courts.js', 'story.js', 'offline.js', 'sw.js', 'logo.webp'];
const DIRS = ['fonts', 'art', 'sound'];

const files = [...TOP];
const walk = d => { for(const e of readdirSync(join(root, d), {withFileTypes:true})){ const f = d + '/' + e.name; if(e.isDirectory()) walk(f); else files.push(f); } };
DIRS.forEach(walk);
// Pictures, sounds and fonts are already squeezed: stored as they are. Pages and scripts are deflated.
const packed = /\.(webp|png|jpg|mp3|woff2?)$/i;

// A plain zip file, written by hand so there's nothing to install.
const parts = [], central = []; let at = 0;
const dosTime = d => ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xffff;
const dosDate = d => (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xffff;
for(const f of files){
  const raw = readFileSync(join(root, f)), store = packed.test(f), data = store ? raw : zlib.deflateRawSync(raw, {level:9});
  const name = Buffer.from(f, 'utf8'), crc = zlib.crc32(raw), when = statSync(join(root, f)).mtime;
  const head = Buffer.alloc(30);
  head.writeUInt32LE(0x04034b50, 0); head.writeUInt16LE(20, 4); head.writeUInt16LE(0x0800, 6); head.writeUInt16LE(store ? 0 : 8, 8);
  head.writeUInt16LE(dosTime(when), 10); head.writeUInt16LE(dosDate(when), 12); head.writeUInt32LE(crc, 14);
  head.writeUInt32LE(data.length, 18); head.writeUInt32LE(raw.length, 22); head.writeUInt16LE(name.length, 26); head.writeUInt16LE(0, 28);
  const cen = Buffer.alloc(46);
  cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(20, 4); cen.writeUInt16LE(20, 6); cen.writeUInt16LE(0x0800, 8); cen.writeUInt16LE(store ? 0 : 8, 10);
  cen.writeUInt16LE(dosTime(when), 12); cen.writeUInt16LE(dosDate(when), 14); cen.writeUInt32LE(crc, 16);
  cen.writeUInt32LE(data.length, 20); cen.writeUInt32LE(raw.length, 24); cen.writeUInt16LE(name.length, 28); cen.writeUInt32LE(at, 42);
  parts.push(head, name, data); central.push(cen, name);
  at += head.length + name.length + data.length;
}
const cenSize = central.reduce((a, b) => a + b.length, 0), end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10); end.writeUInt32LE(cenSize, 12); end.writeUInt32LE(at, 16);
mkdirSync(join(root, 'itch'), {recursive:true});
const out = Buffer.concat([...parts, ...central, end]);
writeFileSync(join(root, 'itch', 'suitless-itch.zip'), out);
console.log(`itch/suitless-itch.zip: ${files.length} files, ${(out.length / 1048576).toFixed(1)} MB. Itch allows up to 1,000 files and 500 MB unzipped.`);
