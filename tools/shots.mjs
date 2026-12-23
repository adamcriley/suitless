// Screenshots for Adam's devlog (adamcriley.github.io/devlog/suitless): a battle, a story scene, the world map,
// a court road and the camp journal, from a test character (Wren, a Spades hero with Maren and Ash, one King beaten,
// in the Tide Court). Phone size, saved as WebP at twice the pixels (780 wide).
// Needs a local server (npx serve -l 8765 .) and Playwright.  node tools/shots.mjs <folder>
import {createRequire} from 'module';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const {chromium}=createRequire(path.join(ROOT,'package.json'))('playwright');
const OUT=path.resolve(process.argv[2]||path.join(ROOT,'..','adamcriley.github.io','assets','suitless','devlog'));
const URL='http://localhost:8765/',W=390,H=844;
const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:2});
p.on('pageerror',e=>console.log('page error:',e.message));
const wait=ms=>p.waitForTimeout(ms);
// WebP through the browser's own encoder, so no image library is needed.
async function save(name,clip){const png=(await p.screenshot(clip?{clip}:{})).toString('base64');
  const q=await b.newPage();const data=await q.evaluate(async src=>{const im=new Image();im.src=src;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);return c.toDataURL('image/webp',.82)},'data:image/png;base64,'+png);
  await q.close();fs.writeFileSync(path.join(OUT,name+'.webp'),Buffer.from(data.split(',')[1],'base64'));console.log('saved',name+'.webp')}
async function fresh(extra){await p.goto(URL+'home.html');await p.evaluate(extra=>{localStorage.clear();
  localStorage.setItem('suitless.speed','fast');localStorage.setItem('suitless.send','off');localStorage.setItem('suitless.news','v0.9');localStorage.setItem('suitless.keepLater','1');
  const s=SL.newGame('girl','Wren','S');s.guide=0;s.cleared=20;s.lit=20;
  for(const id of ['maren','ash','vesper']){s.recruits.push(id);s.decks[id]={...SL.COMPANIONS[id].deck};for(const k in s.decks[id])s.owned[k]=(s.owned[k]||0)+s.decks[id][k]}
  s.party=['maren','ash'];s.kings=['S'];s.courts={S:20,H:0};s.clit={S:20,H:0};s.shards=0;s.at=SL.courtAt('S')+14;Object.assign(s,extra.save||{});SL.store(s);
  if(extra.skip)localStorage.setItem('suitless.skipScenes','1')},extra)}
const myTurn=async()=>{for(let i=0;i<120;i++){await wait(250);if(await p.evaluate(()=>{const S=SLB.S,a=SLB.active();return S.round>0&&a&&a.side==='P'&&!S.busy}))return;await p.mouse.click(W/2,300)}};
fs.mkdirSync(OUT,{recursive:true});
// 1. A battle: the Tide Court's Low Water, at the start of Wren's turn.
await fresh({skip:1});await p.goto(URL+'battle.html#stage-45');await myTurn();await wait(800);await save('battle');
// 2. A story scene over the battlefield: the Tidewalk, Maren's fourth line.
await fresh({});await p.goto(URL+'battle.html#stage-41');await wait(2500);
for(let i=0;i<3;i++){await p.mouse.click(W/2,H*.62);await wait(900)}await wait(600);await save('scene');
// 3. The world map. 4. The Night Court's road.
await fresh({skip:1});await p.goto(URL+'home.html#world');await wait(2500);await save('realm');
await p.goto(URL+'home.html#map');await wait(2500);await save('road');
// 5. The camp journal, from its first heading.
await p.goto(URL+'camp.html');await wait(1500);
await p.evaluate(()=>{const t=[...document.querySelectorAll('button,[role=tab]')].find(x=>/journal/i.test(x.textContent));t&&t.click()});await wait(1200);
const top=await p.evaluate(()=>{const h=[...document.querySelectorAll('h2,h3,h4,b,strong,div')].find(x=>/what we know of you/i.test(x.textContent)&&x.children.length===0);if(!h)return 0;h.scrollIntoView();scrollBy(0,-8);return 1});
await wait(500);await save('journal',{x:0,y:0,width:W,height:500});
await b.close();
