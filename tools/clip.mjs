// The itch.io clip: a staged moment from a real fight against the Pale Deuce. Maren soaks the Deuce (chain ×4), the
// Suitless follows with lightning on Soaked (chain ×5, the meter fills) and Ash uses an ultimate. The game plays it
// itself; only the starting state is set (chain ×3, meter 3, energy, hands, turn order). Writes itch/clip.gif.
// Needs a local server (npx serve -l 8765 .), Playwright, and npm i -D gifenc jpeg-js.
// node tools/clip.mjs [--still]   (--still saves a few PNGs instead, to check the staging)
import {createRequire} from 'module';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');const req=createRequire(path.join(ROOT,'package.json'));
const {chromium}=req('playwright');const {GIFEncoder,quantize,applyPalette}=req('gifenc');const jpeg=req('jpeg-js');
const URL='http://localhost:8765/',W=390,H=844,FPS=10,STILL=process.argv.includes('--still');
const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:H}});
p.on('pageerror',e=>console.log('page error:',e.message));
await p.goto(URL+'home.html');
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('suitless.skipScenes','1');localStorage.setItem('suitless.speed','fast');localStorage.setItem('suitless.send','0');
  const s=SL.newGame('girl','Tess','S');s.guide=0;s.cleared=19;s.lit=19;['maren','ash'].forEach(id=>{s.recruits.push(id);s.decks[id]={...SL.COMPANIONS[id].deck};for(const k in s.decks[id])s.owned[k]=(s.owned[k]||0)+s.decks[id][k]});s.party=['maren','ash'];SL.store(s)});
await p.goto(URL+'battle.html#stage-20');
for(let i=0;i<80;i++){await p.waitForTimeout(250);if(await p.evaluate(()=>{const S=SLB.S,a=SLB.active();return S.round>0&&a&&a.side==='P'&&!S.busy}))break;await p.mouse.click(195,300)}
// Set the stage: whose turn comes next, their cards, the chain and the meter.
await p.evaluate(()=>{const S=SLB.S,U=id=>S.units.find(u=>u.id===id);
  const rest=S.order.filter((u,i)=>i>=S.ti&&!['maren','hero','ash'].includes(u.id));
  S.order=[...S.order.slice(0,S.ti).filter(u=>!['maren','hero','ash'].includes(u.id)),...[]];S.ti=S.order.length;S.order.push(U('maren'),U('hero'),U('ash'),...rest);
  S.units.forEach(u=>{if(u.side==='E'){u.reaction=null;u.hp=u.max}u.st.shocked=false});
  U('maren').hand=['tidecut','mend','tshield','riptide','cleanse'];U('hero').hand=['arcstrike','strike','parry','expose','jolt'];
  S.pool.P.max=S.pool.P.cur=6;S.chain={n:3,last:'ash',links:['maren','hero','ash'],brokeBy:null};S.meter=3;S.round=Math.max(S.round,2)});
await p.click('#hand [data-card="0"]');await p.waitForTimeout(300);
const boss=async()=>{const r=await p.evaluate(()=>document.querySelector('.fig[data-unit="deuce"]').getBoundingClientRect().toJSON());await p.mouse.click(r.x+r.width/2,r.y+r.height*.45)};
// Record.
const frames=[];let cdp;
if(!STILL){cdp=await p.context().newCDPSession(p);cdp.on('Page.screencastFrame',f=>{frames.push({t:f.metadata.timestamp,d:f.data});cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{})});
  await cdp.send('Page.startScreencast',{format:'jpeg',quality:90,maxWidth:W,maxHeight:H,everyNthFrame:1})}
const shot=async n=>{if(STILL)await p.screenshot({path:path.join(ROOT,'itch',`clip-${n}.png`)})};
await p.waitForTimeout(900);await shot(1);
await boss();await p.waitForTimeout(1500);await shot(2);       // Maren: Tide Cut, chain ×4
await p.click('#endBtn');await p.waitForTimeout(900);
await p.click('#hand [data-card="0"]');await p.waitForTimeout(500);
await boss();await p.waitForTimeout(1700);await shot(3);       // Suitless: Arc Strike on Soaked, chain ×5, meter full
await p.click('#endBtn');await p.waitForTimeout(1000);
await p.click('#hand [data-ult]');await p.waitForTimeout(900);await shot(4);
await p.click('#goBtn');await p.waitForTimeout(2600);await shot(5);   // Ash: the ultimate
if(!STILL){await cdp.send('Page.stopScreencast');
  // Smaller and lighter: scaled to OW wide, one shared palette, and each frame stores only the pixels that changed
  // (the rest are see-through, so the frame before shows). Frames with no change just lengthen the one before.
  const OW=320,sc=W/OW,OH=Math.round(H/sc),t0=frames[0].t,t1=frames.at(-1).t;
  const small=d=>{const im=jpeg.decode(Buffer.from(d,'base64'),{useTArray:true}),o=new Uint8Array(OW*OH*4);
    for(let y=0;y<OH;y++)for(let x=0;x<OW;x++){let r=0,g=0,bl=0,c=0;
      for(let yy=Math.floor(y*sc);yy<Math.min(im.height,Math.floor((y+1)*sc));yy++)for(let xx=Math.floor(x*sc);xx<Math.min(im.width,Math.floor((x+1)*sc));xx++){const i=(yy*im.width+xx)*4;r+=im.data[i];g+=im.data[i+1];bl+=im.data[i+2];c++}
      const k=(y*OW+x)*4;o[k]=r/c;o[k+1]=g/c;o[k+2]=bl/c;o[k+3]=255}return o};
  const pick=[];let j=0;for(let t=t0;t<=t1+1e-6;t+=1/FPS){while(j+1<frames.length&&frames[j+1].t<=t)j++;pick.push(j)}
  const cache=new Map(),img=i=>{if(!cache.has(i))cache.set(i,small(frames[i].d));return cache.get(i)};
  const sample=new Uint8Array(OW*OH*4*8);[...new Set(pick)].filter((_,i,a)=>i%Math.ceil(a.length/8)===0).slice(0,8).forEach((i,n)=>sample.set(img(i),n*OW*OH*4));
  const pal=quantize(sample,255),T=255;pal.push([0,0,0]);
  const gif=GIFEncoder();let prev=null,shown=null,n=0,hold=0;const step=Math.round(1000/FPS);
  const flush=()=>{if(!shown)return;gif.writeFrame(shown.idx,OW,OH,{palette:n?undefined:pal,first:!n,delay:shown.delay,transparent:!!n&&!shown.key,transparentIndex:T,dispose:1});n++};
  for(let f=0;f<pick.length;f++){const cur=img(pick[f]);
    if(prev&&pick[f]===pick[f-1]){shown.delay+=step;continue}
    const idx=applyPalette(cur,pal);let changed=0;
    const key=f%20===0;   // every 2 seconds a whole frame, so faint leftovers don't build up
    if(key&&prev){prev=cur.slice();changed=1}
    else if(prev)for(let i=0,q=0;q<idx.length;i+=4,q++){if(Math.abs(cur[i]-prev[i])+Math.abs(cur[i+1]-prev[i+1])+Math.abs(cur[i+2]-prev[i+2])<6)idx[q]=T;else{changed++;prev[i]=cur[i];prev[i+1]=cur[i+1];prev[i+2]=cur[i+2]}}
    else prev=cur.slice();
    if(prev&&n+ (shown?1:0)>0&&!changed&&shown){shown.delay+=step;continue}
    flush();shown={idx,delay:step,key}}
  if(shown)shown.delay+=1500;   // hold the end before it loops
  flush();gif.finish();fs.writeFileSync(path.join(ROOT,'itch','clip.gif'),gif.bytes());
  console.log(`itch/clip.gif: ${OW}×${OH}, ${n} frames, ${(t1-t0).toFixed(1)} s, ${(fs.statSync(path.join(ROOT,'itch','clip.gif')).size/1048576).toFixed(1)} MB`)}
await b.close();
