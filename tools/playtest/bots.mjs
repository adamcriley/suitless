// Two pretend players. Real friends should land between them.
//   casual:  plays the biggest hit it can afford and ignores combos (same choices as tools/sim.mjs, the old balance bot)
//   careful: reads the board: statuses, payoffs, chains, finishing blows, saving energy for allies
const cheapest = (a, b) => a.k - b.k;
const ultOk = (B, u) => B.S.hasMeter && B.S.meter >= B.METER && B.S.pool.P.cur >= (u.st.shocked ? 1 : 0);
const options = (B, u) => u.hand.map((id, i) => ({i, id, c:B.C[id], k:B.cost(u, B.C[id])})).filter(o => o.k <= B.S.pool.P.cur && !(o.c.t==='reaction' && u.reaction));

function casual(B, u, rand){
  // The ultimate meter (v0.9): ready when the party's meter is full; costs nothing, or 1 if Shocked.
  if(ultOk(B, u)) return {ult:true};
  const o = options(B, u), foes = B.alive('E'), boss = foes.find(f => f.boss);
  const low = B.alive('P').filter(x => x.hp/x.max < .5).sort((x, y) => x.hp/x.max - y.hp/y.max)[0];
  const heal = o.find(x => x.c.heal && x.c.t==='item');
  if(low && heal) return {...heal, t:low};
  const rx = o.find(x => x.c.t==='reaction');
  if(rx && rand() < .5) return rx;
  const hit = o.filter(x => x.c.t==='attack').sort((x, y) => (y.c.dmg||0) - (x.c.dmg||0))[0];
  if(hit) return {...hit, t:hit.c.tg==='none' ? null : boss || foes.sort((x, y) => x.hp - y.hp)[0]};
  return o.find(x => x.c.energy) || null;
}

const STATUS = {soaked:'soaked', burning:'burning', rooted:'rooted', shocked:'shocked', marked:'marked'};
const CANCEL = {soaked:'burning', burning:'soaked', rooted:'shocked', shocked:'rooted'};
function statusWorth(B, u, t, s){
  if(t.st[s]) return 0;
  if(t.st[CANCEL[s]]) return -2;
  const later = B.alive('P').flatMap(a => a.hand.map(id => B.C[id]));
  let v = {burning:3, soaked:.5, rooted:1.2, shocked:1.2, marked:.3}[s];
  if(s==='soaked') v += Math.min(2, later.filter(c => c.el==='lightning').length) * 1.5;
  if(s==='marked') v += later.some(c => c.el==='phys') ? 2.5 : 0;
  if((s==='burning' && t.st.rooted) || (s==='rooted' && t.st.burning)) v += 3;
  return v + Math.min(2, later.filter(c => c.bonus?.[0]===s).length) * 1.5;
}
function hitWorth(B, u, t, c){
  let d = c.dmg + (c.bonus && t.st[c.bonus[0]] ? c.bonus[1] : 0);
  if(c.finish && t.hp < t.max/2) d *= 2;
  if(c.perLink) d += Math.min(c.perLink, B.S.chain.n + (B.S.chain.last !== u.id ? 1 : 0));
  if(c.perSet) d += c.perSet * B.alive('P').filter(a => a.reaction).length;
  if(c.ambush && B.S.order.indexOf(t) > B.S.ti) d += c.ambush;
  if(c.perInsp) d += c.perInsp * B.alive('P').filter(a => a.st.inspired && a !== u).length;
  if(u.st.hushed) d -= 2;
  const n = B.S.chain.n + (B.S.chain.last !== u.id ? 1 : 0); d += n >= 5 ? 4 : n >= 4 ? 3 : n >= 3 ? 2 : 0;
  if(c.el==='phys' && t.st.marked) d += 3;
  if(c.el==='lightning' && t.st.soaked) d = Math.ceil(d * 1.5);
  if(c.hits || (c.echo && t.st[c.echo])) d *= 2;
  if(t.reaction && !c.unmask && !c.pierce) d -= 3;
  const real = Math.max(0, Math.min(d, t.hp)), kills = d >= t.hp, boss = B.alive('E').find(f => f.boss);
  let v = real * (boss ? (t===boss ? 1.3 : .7) : 1) + (kills ? 5 : 0) + (1 - t.hp/t.max);
  if(c.ap && !kills) v += statusWorth(B, u, t, c.ap);
  if(c.ap2==='hushed' && !kills && !t.st.hushed) v += 1.6;
  if(c.inspireNext) v += inspireWorth(B, u);
  if(c.apSet && u.reaction && !kills) v += statusWorth(B, u, t, c.apSet);
  const rest = B.alive('E').filter(f => f !== t);
  if(c.spread) v += rest.reduce((a, f) => a + statusWorth(B, u, f, c.ap), 0);
  if(c.burst && t.st[c.burst]) v += rest.reduce((a, f) => a + Math.min(c.dmg, f.hp) * (boss ? .7 : 1) + (c.dmg >= f.hp ? 5 : 0), 0);
  if(c.refund && kills) v += c.refund * 1.5;
  if(c.pay) v -= u.hp > 8 ? c.pay * .6 : 5;
  if(c.unmask && t.reaction) v += 4;
  if(c.selfheal) v += Math.min(c.selfheal, u.max - u.hp) * .8;
  return v + (c.steal ? c.steal * 1.8 : 0);
}
// Inspired is worth about one energy to whoever acts next, more when the pool is tight (it keeps the chain alive).
const nextAlly = (B, u) => B.S.order.slice(B.S.ti + 1).find(x => x.side==='P' && !x.fallen && x !== u);
const inspireWorth = (B, u, a = nextAlly(B, u)) => !a ? (B.S.inspireNext ? 0 : .8) : a.st.inspired ? 0 : a.st.shocked ? 1.5 : 1.4 + (B.S.pool.P.cur <= 2 ? 1 : 0);
const healWorth = (a, n) => Math.min(n, a.max - a.hp) * (a.hp/a.max < .45 ? 1.5 : .75) * (a.leader ? 1.15 : 1);
const bad = a => (a.st.burning ? 3 : 0) + (a.st.soaked ? 1 : 0) + (a.st.rooted ? 1 : 0) + (a.st.shocked ? 1 : 0) + (a.st.marked ? 2 : 0);
// steady is careful with human slips: it misjudges how good things are, and sometimes forgets to leave energy for allies.
const steady = (B, u, rand) => careful(B, u, rand);
function careful(B, u, rand){
  const foes = B.alive('E'), mates = B.alive('P'), pool = B.S.pool.P.cur, all = [];
  const toAct = B.S.order.slice(B.S.ti + 1).filter(x => x.side==='P' && !x.fallen).length;
  for(const o of options(B, u)){
    const c = o.c, add = (v, t = null) => all.push({...o, t, v});
    if(c.t==='reaction'){ const r = c.rx; add(Math.min(r.block||0, 7) * .8 + (r.counter||0) * .8 + (r.heal||0) * .6 + (r.burn||r.mark ? 2.2 : 0) + (r.root||r.shock ? 1.2 : 0) + (r.tr==='ally' ? .8 : 0) + (r.first ? 4.5 : 0) + (r.mend||0) * .6 + (r.burnAll ? foes.length * 2.2 : 0) + (r.uses ? (r.uses - 1) * r.block * .6 : 0) + (r.inspire ? 1.2 : 0)); }
    else if(c.t==='attack' && c.aoe) add(foes.reduce((a, t) => a + hitWorth(B, u, t, c), 0));
    else if(c.t==='attack') foes.forEach(t => add(hitWorth(B, u, t, c), t));
    else if(c.revive) B.targets(c, 'P').forEach(t => add(16, t));
    else if(c.healAll) add(mates.reduce((a, m) => a + healWorth(m, c.healInsp && m.st.inspired ? c.healInsp : c.healAll) + (c.cleanse ? bad(m) : 0), 0));
    else if(c.inspireAll) add(B.S.order.slice(B.S.ti + 1).filter(x => x.side==='P' && !x.fallen && !x.st.inspired).reduce((a, x) => a + inspireWorth(B, u, x), 0));
    else if(c.healSelf) add(healWorth(u, c.healSelf * (u.hp < u.max/2 ? 2 : 1)));
    else if(c.energyChain){ const n = Math.min(B.S.chain.n + (B.S.chain.last !== u.id ? 1 : 0) >= c.energyChain ? 2 : 0, 10 - pool); add(u.hand.length > 1 || toAct ? 1.3 * n : 0); }
    else if(c.energy) add(pool < 10 && u.hand.some((id, i) => i!==o.i && B.cost(u, B.C[id]) > pool) ? 3 * c.energy : toAct && pool < 10 ? 1.2 * c.energy : 0);
    else if(c.heal) mates.forEach(t => add(healWorth(t, c.heal) + (c.cleanse ? bad(t) : 0), t));
    else add(1, B.targets(c, 'P')[0] || null);   // a new kind of card the bot doesn't know yet: still gets played
  }
  if(rand){ all.forEach(o => { o.v *= .45 + rand() * 1.1; }); }
  const uk = u.st.shocked ? 1 : 0;
  if(ultOk(B, u)){
    const n = foes.length, v = {hero:11*n, ash:foes.reduce((a, f) => a + (f.st.burning ? 12 : 6) + 2, 0), brannoc:7.5*n, vesper:18, maren:mates.reduce((a, m) => a + healWorth(m, 10) + bad(m), 0) + 2*n, lark:mates.length * 2 + 6}[u.id] ?? 12;
    all.push({ult:true, k:uk, v});
  }
  // Leave 1 energy for each ally still to act so the chain survives, unless this is the first card of the turn.
  const ok = all.filter(o => o.v > .9 && (!u.played || o.k <= pool - toAct || o.k===0 || (rand && rand() < .3)));
  return ok.sort((a, b) => b.v/(b.k + .6) - a.v/(a.k + .6))[0] || null;
}
export const BOTS = {casual, careful:(B, u) => careful(B, u), steady};
