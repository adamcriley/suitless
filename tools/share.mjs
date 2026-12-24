// The link preview and the app icons (Adam, 23 December 2026). Needs Playwright (see CLAUDE.md, Testing).
//   art/share.jpg                1200 × 630: what a text, Discord or Facebook shows when someone shares the game's link
//                                (the logo over the Pale Deuce's hall, a hand of five real cards from cardFace())
//   art/icons/app-512.png, app-192.png   the four suit emblems on the felt: the icon of the installed game (suitless.webmanifest)
//   art/icons/app-mask-512.png   the same with more room around it, for Android's round and squircle icons
//   art/icons/apple-touch-icon.png  180 × 180, the iPhone home-screen icon (iPhones round the corners themselves)
//   art/icons/favicon-32.png     the browser tab icon
// node tools/share.mjs [card,card,card,card,card]
import {createRequire} from 'module';import fs from 'fs';import path from 'path';import {fileURLToPath,pathToFileURL} from 'url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const {chromium}=createRequire(path.join(ROOT,'package.json'))('playwright');
const ids=(process.argv[2]||'coupdegrace,stolenheart,wildcard,heist,timber').split(',');
const tmp=path.join(ROOT,'tools','share-tmp.html');
const head=`<!DOCTYPE html><html><head><meta charset="utf-8"><base href="${pathToFileURL(ROOT+'/').href}">
<link rel="stylesheet" href="fonts/fonts.css"><script src="courts.js"></script><script src="dungeons.js"></script><script src="data.js"></script>`;
const fan=[[-18,40,0.86],[-9,12,0.93],[0,0,1],[9,12,0.93],[18,40,0.86]];
const shareHTML=`${head}<style>*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;position:relative;background:#0b100d}
.bg{position:absolute;inset:0;background:url(art/backgrounds/bg-deuce.webp) center 40%/cover}
.v{position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,10,8,.94),rgba(8,10,8,.7) 45%,rgba(8,10,8,.35) 70%,rgba(8,10,8,.6))}
.left{position:absolute;left:60px;top:0;bottom:0;width:560px;display:flex;flex-direction:column;justify-content:center;gap:22px}
.logo{width:540px;filter:drop-shadow(0 4px 10px #000) drop-shadow(0 0 18px rgba(0,0,0,.8))}
.tag{color:#f3d27e;font:600 26px Cinzel,Georgia,serif;letter-spacing:.14em;text-transform:uppercase;text-shadow:0 2px 6px #000}
.line{color:#efe6d2;font:400 27px/1.35 "Crimson Text",Georgia,serif;text-shadow:0 2px 6px #000;max-width:520px}
.hand{position:absolute;left:850px;top:160px;width:0}
.k{position:absolute;width:158px;left:-79px;transform-origin:50% 120%;border-radius:11px;box-shadow:0 14px 30px rgba(0,0,0,.85)}
.k .cf{border-radius:11px}</style></head><body><div class="bg"></div><div class="v"></div>
<div class="left"><img class="logo" src="logo.webp" alt=""><div class="tag">A deck-building card RPG</div>
<div class="line">Cast out by the four courts, you fight the Joker’s cult. Free to play in your browser.</div></div><div class="hand" id="h"></div>
<script>document.head.insertAdjacentHTML('beforeend','<style>'+SL.CARD_CSS+'</style>');
const fan=${JSON.stringify(fan)};${JSON.stringify(ids)}.forEach((id,i)=>{const [a,y,s]=fan[i];
 document.getElementById('h').insertAdjacentHTML('beforeend','<div class="k" style="z-index:'+(10-Math.abs(i-2))+';transform:translate('+(i-2)*84+'px,'+y+'px) rotate('+a+'deg) scale('+s+')">'+SL.cardFace(id,'full')+'</div>')})</script></body></html>`;
// The icon: four emblems on green felt with a gold edge. pad is the room around the emblems (more for Android's masks).
const iconHTML=pad=>`${head}<style>*{margin:0;box-sizing:border-box}body{width:512px;height:512px;overflow:hidden}
.ic{width:512px;height:512px;background:radial-gradient(circle at 50% 42%,#24412f,#0d1712 75%);box-shadow:inset 0 0 0 ${pad>60?0:10}px #8a6d33;display:grid;grid-template-columns:1fr 1fr;place-items:center;padding:${pad}px}
.ic img{width:88%;filter:drop-shadow(0 6px 8px rgba(0,0,0,.6))}</style></head><body><div class="ic">
<img src="art/icons/emblem-hearts.webp"><img src="art/icons/emblem-diamonds.webp"><img src="art/icons/emblem-clubs.webp"><img src="art/icons/emblem-spades.webp"></div></body></html>`;
const b=await chromium.launch();
async function shot(html,w,h,out,scale=1,type='png'){
  fs.writeFileSync(tmp,html);const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:scale});
  p.on('pageerror',e=>console.log('page error:',e.message));
  await p.goto(pathToFileURL(tmp).href,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);
  await p.screenshot({path:path.join(ROOT,out),type,...(type==='jpeg'?{quality:86}:{})});await p.close();console.log('wrote',out);
}
await shot(shareHTML,1200,630,'art/share.jpg',1,'jpeg');
await shot(iconHTML(56),512,512,'art/icons/app-512.png');
await shot(iconHTML(56),512,512,'art/icons/app-192.png',192/512);
await shot(iconHTML(56),512,512,'art/icons/apple-touch-icon.png',180/512);
await shot(iconHTML(40),512,512,'art/icons/favicon-32.png',32/512);
await shot(iconHTML(104),512,512,'art/icons/app-mask-512.png');
await b.close();fs.unlinkSync(tmp);
console.log('Run node tools/offline.mjs next, so offline play knows about the new pictures.');
