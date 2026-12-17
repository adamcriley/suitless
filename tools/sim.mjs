// Balance bot: plays each stage N times with a simple strategy and prints win rates.
// Setup once: npm i -D playwright && npx playwright install chromium
// Run: start a local server for the game from the repo root (npx serve -l 8765 .), then
//   node tools/sim.mjs <suit H|D|C|S> <fights per stage> <first-last stage>   e.g. node tools/sim.mjs H 10 1-20
import { chromium } from 'playwright';
const SUIT=process.argv[2]||'H', N=+(process.argv[3]||20), STAGES=(process.argv[4]||'1-20').split('-').map(Number);
const b=await chromium.launch();const ctx=await b.newContext();
await ctx.addInitScript(()=>{window.SLFAST=true});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*.webp',r=>r.fulfill({status:200,contentType:'image/webp',body:''}));
const base=process.env.BASE||'http://localhost:8765/';
const out=[];
for(let st=STAGES[0];st<=STAGES[1];st++){
  let wins=0,rounds=0,grades={};
  for(let k=0;k<N;k++){
    await p.goto(base+'suitless.html');
    await p.evaluate(([suit,st])=>{const SL=window.SL;SL.wipe();localStorage.setItem('suitless.skipScenes','1');const s=SL.newGame('boy','Bot',suit);for(let i=0;i<st-1;i++)SL.clearStage(s,i);s.cleared=st-1;SL.store(s)},[SUIT,st]);
    await p.goto(base+'battle.html#stage-'+st);await p.reload();
    const r=await p.evaluate(async()=>{
      const B=window.SLB,w=ms=>new Promise(r=>setTimeout(r,ms));
      for(let guard=0;guard<4000&&!B.S.over;guard++){
        const a=B.active();
        if(!a||a.side!=='P'||B.S.busy){await w(2);continue}
        for(let n=0;n<8&&!B.S.over;n++){
          const pool=B.S.pool.P.cur;
          if(B.S.hasMeter&&B.S.meter>=B.METER&&pool>=(a.st.shocked?1:0)){B.ultimate(a);continue}
          const opts=a.hand.map((id,i)=>({i,c:B.C[id],k:B.cost(a,B.C[id])})).filter(o=>o.k<=pool);
          if(!opts.length)break;
          let pick=null,t=null;
          const foes=B.alive('E');const boss=foes.find(f=>f.boss);
          const allies=B.alive('P');const low=allies.filter(x=>x.hp/x.max<.5).sort((x,y)=>x.hp/x.max-y.hp/y.max)[0];
          const h=opts.find(o=>o.c.heal&&o.c.t==='item');if(low&&h){pick=h;t=low}
          if(!pick){const rx=opts.find(o=>o.c.t==='reaction');if(rx&&!a.reaction&&Math.random()<.5)pick=rx}
          if(!pick){const at=opts.filter(o=>o.c.t==='attack').sort((x,y)=>(y.c.dmg||0)-(x.c.dmg||0))[0];if(at){pick=at;t=boss||foes.sort((x,y)=>x.hp-y.hp)[0]}}
          if(!pick){const it=opts.find(o=>o.c.energy);if(it)pick=it}
          if(!pick)break;
          B.play(a,pick.i,pick.c.tg==='none'||pick.c.t==='reaction'?null:t);
        }
        if(!B.S.over)B.endTurn();
        await w(1);
      }
      const S=B.S;const win=S.over&&!S.units.find(u=>u.id==='hero').fallen;
      const g=document.querySelector('.grade');
      return {win,rounds:S.round,grade:g?g.textContent:(S.over?'L':'STUCK'),hp:S.units.map(u=>u.name+':'+u.hp).join(' ')};
    });
    if(r.win)wins++;rounds+=r.rounds;grades[r.grade]=(grades[r.grade]||0)+1;
  }
  out.push(`stage ${st}: win ${Math.round(wins/N*100)}% avg rounds ${(rounds/N).toFixed(1)} grades ${JSON.stringify(grades)}`);
  console.log(out.at(-1));
}
console.log('errors',[...new Set(errs)].slice(0,5));
await b.close();
