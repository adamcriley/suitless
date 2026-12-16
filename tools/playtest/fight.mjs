// Plays one whole fight with a bot and checks the rules after every move.
import { openBattle, seeded } from './engine.mjs';
import { BOTS } from './bots.mjs';

const MAX_ROUNDS = 30;
// Things that must always be true. Returns a list of plain-word problems (normally empty).
function broken(B, decks){
  const out = [], S = B.S;
  for(const u of S.units){
    if(!Number.isInteger(u.hp) || u.hp < 0 || u.hp > u.max) out.push(`${u.name} has impossible HP (${u.hp} of ${u.max})`);
    if(u.fallen !== (u.hp===0)) out.push(`${u.name} is at ${u.hp} HP but ${u.fallen ? 'counts as fallen' : 'is still standing'}`);
    const n = u.deck.length + u.hand.length + u.discard.length + (u.reaction && !u.stolen ? 1 : 0) + (u.robbed || 0);   // Light Fingers: a stolen set card belongs to nobody's deck
    if(n !== decks[u.id]) out.push(`${u.name} started with ${decks[u.id]} cards and now has ${n}`);
    if(u.st.burning && u.st.soaked) out.push(`${u.name} is Burning and Soaked at once`);
    if(u.st.rooted && u.st.shocked) out.push(`${u.name} is Rooted and Shocked at once`);
    if(u.reaction && B.C[u.reaction].t !== 'reaction') out.push(`${u.name} has ${u.reaction} set, which is not a reaction`);
  }
  for(const k of ['P','E']) if(!(S.pool[k].cur >= 0)) out.push(`The ${k==='P' ? 'party' : 'enemy'} energy pool is ${S.pool[k].cur}`);
  for(const l of S.log.slice(0, 12)) if(/undefined|NaN|\[object|null/.test(l.m)) out.push(`Battle log shows broken text: "${l.m}"`);
  return out;
}
export async function fight({save, stage, bot, seed, draw = false, keepLog = false, foeHp = 1, steady = false}){
  const rand = seeded(seed), think = seeded(seed ^ 0x5bd1e995), problems = new Set(), plays = {}, log = [], seen = new Set();
  // How the party's turns went: turns taken, turns passed (no card played), cards played, and energy left unspent when the round's last party member ended their turn.
  const flow = {turns:0, passes:0, cards:0, left:0, rounds:0};
  let w, B, result = 'stuck';
  const note = () => { if(keepLog) for(const l of [...B.S.log].reverse()) if(!seen.has(l)){ seen.add(l); log.push(l.m); } };
  try {
    w = openBattle(save, stage, rand, draw, steady); B = w.SLB;
    if(foeHp !== 1) for(const u of B.S.units) if(u.side==='E') u.hp = u.max = Math.round(u.max * foeHp);   // tougher enemies, for the card power test
    const decks = Object.fromEntries(B.S.units.map(u => [u.id, u.deck.length + u.hand.length + (u.robbed || 0)]));   // robbed: Quittance burns a card as the first round starts
    const check = () => { if(w.CRASH) throw w.CRASH; for(const p of broken(B, decks)) problems.add(p); note(); };
    for(let guard = 0; guard < 2000 && !B.S.over && B.S.round <= MAX_ROUNDS; guard++){
      for(let k = 0; k < 400 && !B.S.over && (B.S.busy || B.active()?.side !== 'P'); k++) await null;   // let the enemies finish
      if(B.S.over) break;
      if(w.CRASH) throw w.CRASH;
      const u = B.active(); if(u?.side !== 'P') break;
      check();
      for(let n = 0; n < 12 && !B.S.over && !u.fallen; n++){
        const a = BOTS[bot](B, u, think); if(!a) break;
        const hp = () => B.S.units.reduce((s, x) => (s[x.side] += x.hp, s), {P:0, E:0}), before = hp();
        if(a.ult) B.ultimate(u); else B.play(u, a.i, a.t || null);
        const after = hp(), p = plays[a.ult ? 'ult-' + u.id : a.id] ??= {n:0, dmg:0, heal:0, cost:0, saved:0, energy:0};
        p.n++; p.cost += a.k; p.dmg += before.E - after.E; p.heal += Math.max(0, after.P - before.P);
        if(w.NODRAW===false) w.SLB.S && note();
        check();
      }
      if(!B.S.over){ flow.turns++; flow.passes += !u.played; flow.cards += u.played || 0; if(!B.S.order.slice(B.S.ti + 1).some(x => x.side==='P' && !x.fallen)){ flow.left += B.S.pool.P.cur; flow.rounds++; } B.endTurn(); }
    }
    check();
    if(B.S.over) result = B.S.units.find(x => x.id==='hero').fallen && !/Victory/.test(w.els.overlay?.innerHTML || '') ? 'loss' : 'win';
  } catch(e){ result = 'crash'; problems.add('Crash: ' + (e.stack || e).toString().split('\n').slice(0, 3).join(' ').replace(/\s+/g, ' ')); }
  const S = B?.S, hero = S?.units.find(x => x.id==='hero');
  // What cards did after they were played (blocks, Barkskin, burn ticks, reactions; battle.html cred()), added to their numbers.
  for(const [id, c] of Object.entries(S?.credit || {})){ const p = plays[id] ??= {n:0, dmg:0, heal:0, cost:0, saved:0, energy:0}; for(const k in c) p[k] += c[k]; }
  return {result, rounds:S?.round || 0, grade:result==='win' ? (w.els.overlay.innerHTML.match(/class="grade[^>]*>(.)/)||[])[1] || '?' : null,
    falls:S?.stats.falls || 0, flow, dmg:S?.stats.dmg || 0, heroHp:hero ? hero.hp/hero.max : 0, problems:[...problems], plays, log, save:w?.store['suitless.save']};
}
// A save that has reached a stage by winning the ones before it, with starter decks (what tools/sim.mjs uses).
export function saveAt(SL, suit, stage){
  SL.wipe(); const s = SL.newGame('boy', 'Bot', suit);
  for(let i = 0; i < stage - 1; i++) SL.clearStage(s, i);
  // --with <id> (playtest.mjs sets WITH): from stage 6, a court companion joins and takes the newest companion's place, for testing them early.
  if(process.env.WITH && stage >= 6){ SL.recruitTest(s, process.env.WITH); s.party = [...s.party.slice(0, -1), process.env.WITH]; }
  return JSON.parse(JSON.stringify(s));
}
