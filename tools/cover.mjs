// The itch.io cover (630 × 500): the logo over the Pale Deuce's hall, with a hand of five cards fanned below,
// one per suit, printed by the game's own cardFace(). Writes itch/cover.png at twice the size. Needs Playwright (see CLAUDE.md, Testing).
// node tools/cover.mjs [card,card,card,card,card]
import {createRequire} from 'module';import fs from 'fs';import path from 'path';import {fileURLToPath,pathToFileURL} from 'url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const {chromium}=createRequire(path.join(ROOT,'package.json'))('playwright');
const ids=(process.argv[2]||'coupdegrace,stolenheart,wildcard,heist,timber').split(',');
const tmp=path.join(ROOT,'itch','cover.html');
// Fan: angle and lift per card, from the left. The middle card is the biggest and sits on top.
const fan=[[-20,44,0.86],[-10,14,0.93],[0,0,1],[10,14,0.93],[20,44,0.86]];
fs.writeFileSync(tmp,`<!DOCTYPE html><html><head><meta charset="utf-8"><base href="${pathToFileURL(ROOT+'/').href}">
<link rel="stylesheet" href="fonts/fonts.css"><script src="courts.js"></script><script src="dungeons.js"></script><script src="data.js"></script>
<style>*{margin:0;box-sizing:border-box}body{width:630px;height:500px;overflow:hidden;position:relative;background:#0b100d}
.bg{position:absolute;inset:0;background:url(art/backgrounds/bg-deuce.webp) center 40%/cover}
.v{position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,10,8,.92),rgba(8,10,8,.4) 42%,rgba(8,10,8,.55) 70%,rgba(8,10,8,.95))}
.logo{position:absolute;left:50%;top:22px;transform:translateX(-50%);width:480px;filter:drop-shadow(0 4px 10px #000) drop-shadow(0 0 18px rgba(0,0,0,.8))}
.tag{position:absolute;left:0;right:0;top:146px;text-align:center;color:#f3d27e;font:600 16px Cinzel,Georgia,serif;letter-spacing:.2em;text-transform:uppercase;text-shadow:0 2px 6px #000}
.hand{position:absolute;left:50%;top:205px;width:0}
.k{position:absolute;width:132px;left:-66px;transform-origin:50% 120%;border-radius:9px;box-shadow:0 12px 26px rgba(0,0,0,.85)}
.k .cf{border-radius:9px}</style></head><body><div class="bg"></div><div class="v"></div>
<img class="logo" src="logo.webp" alt=""><div class="tag">A deck-building card RPG</div><div class="hand" id="h"></div>
<script>document.head.insertAdjacentHTML('beforeend','<style>'+SL.CARD_CSS+'</style>');
const fan=${JSON.stringify(fan)};${JSON.stringify(ids)}.forEach((id,i)=>{const [a,y,s]=fan[i];
 document.getElementById('h').insertAdjacentHTML('beforeend','<div class="k" style="z-index:'+(10-Math.abs(i-2))+';transform:translate('+(i-2)*86+'px,'+y+'px) rotate('+a+'deg) scale('+s+')">'+SL.cardFace(id,'full')+'</div>')})</script></body></html>`);
const b=await chromium.launch();const p=await b.newPage({viewport:{width:630,height:500},deviceScaleFactor:2});
p.on('pageerror',e=>console.log('page error:',e.message));
await p.goto(pathToFileURL(tmp).href,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);
await p.screenshot({path:path.join(ROOT,'itch','cover.png')});await b.close();fs.unlinkSync(tmp);
console.log('itch/cover.png written (1260 × 1000: twice itch\'s 630 × 500, so it stays sharp).');
