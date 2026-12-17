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

const BAD = ['burning','soaked','rooted','shocked','marked','hushed','rigged','hexed'];
const STATUS = {soaked:'soaked', burning:'burning', rooted:'rooted', shocked:'shocked', marked:'marked'};
const CANCEL = {soaked:'burning', burning:'soaked', rooted:'shocked', shocked:'rooted'};
// Morrow's Nightmare: the first time an enemy has 4 statuses it loses its next turn. What reaching it is worth, with n statuses on it now and m after.
const nightmare = (B, t, n, m) => !B.knows || t.haunted || t.side!=='E' || !B.alive('P').some(a => B.knows(a, 'nightmare')) || m <= n ? 0 : n < 4 && m >= 4 ? (t.boss ? 12 : 8) : m < 4 ? 1.5 * (m - n) : 0;
const statuses = t => BAD.filter(k => t.st[k]).length;
function statusWorth(B, u, t, s){
  const n = statuses(t);
  return plainStatus(B, u, t, s) + (t.st[s] || t.st[CANCEL[s]] ? 0 : nightmare(B, t, n, n + 1));
}
function plainStatus(B, u, t, s){
  // Hexed: 2 damage per harmful status (itself too) for 2 turns; a refresh only adds a turn.
  if(s==='hexed'){ const has = k => !!B.knows && B.alive('P').some(a => B.knows(a, k)), long = !!B.knows?.(u, 'longhex');
    const n = (BAD.filter(k => k!=='hexed' && t.st[k]).length + 1) * (B.hexFor ? B.hexFor(t)/2 : 1), more = (has('thirst') ? 1.3 + (has('sharedblood') ? 1 : 0) : 0) + (has('festering') ? 1.5 : 0) + (has('dread') ? 1.5 : 0) + (has('paralysing') && t.hand.some(id => B.C[id].steal || B.C[id].cut) ? 2 : 0);
    return t.st.hexed ? (t.st.hexed < (long ? 3 : 2) ? n : 0) : (long ? 3.5 : 2.5) * n + more; }
  // Dragged Under (Maren): every Soaked enemy takes 3 at the end of Maren's turn, so keeping them Soaked is worth more.
  const drag = s==='soaked' && B.knows && B.alive('P').some(a => B.knows(a, 'draggedunder'));
  if(t.st[s]) return drag && t.st.soaked < 2 ? 2.5 : 0;
  if(t.st[CANCEL[s]]) return -2;
  const later = B.alive('P').flatMap(a => a.hand.map(id => B.C[id]));
  const knew = k => !!B.knows && B.alive('P').some(a => B.knows(a, k)), rest = B.alive('E').length - 1;
  // The dungeon bosses: each status takes the Wardkeeper's bonus down, and water puts the Fever out.
  const boss = t.fsk?.yoke && statuses(t) < t.fsk.yoke.n/t.fsk.yoke.per ? t.fsk.yoke.per * 1.3 : s==='soaked' && t.fsk?.fever ? 1 + t.st.heat * 1.6 : 0;
  let v = boss + {burning:3 + (knew('whiteheat') ? 1.5 : 0) + (knew('flareup') ? 2 : 0), soaked:.5, rooted:1.2, shocked:1.2, marked:.3, rigged:4 + (knew('barbedwire') ? 4.5 : 0) + (knew('snappedshut') ? 3 : 0), hushed:knew('lownotes') ? 3.2 : 1.6}[s] ?? 1;
  if(s==='soaked' && knew('deepsorrow')) v += 3;
  if(s==='rooted' && knew('strangle')) v += 3.5;
  if(s==='soaked') v += Math.min(2, later.filter(c => c.el==='lightning').length) * 1.5;
  if(drag) v += 4;
  if(s==='marked') v += later.some(c => c.el==='phys') ? 2.5 : 0;
  if((s==='burning' && t.st.rooted) || (s==='rooted' && t.st.burning)) v += 3 + (knew('firestorm') ? 4 * rest : 0);
  return v + Math.min(2, later.filter(c => c.bonus?.[0]===s).length) * 1.5;
}
function hitWorth(B, u, t, c){
  let d = c.dmg + (c.bonus && t.st[c.bonus[0]] ? c.bonus[1] : 0);
  for(const [s, n] of c.plusIf||[]) if(t.st[s]) d += n;
  if(c.finish && t.hp < t.max/2) d *= 2;
  if(c.perLink) d += Math.min(c.perLink, B.S.chain.n + (B.S.chain.last !== u.id ? 1 : 0));
  if(c.perBad) d += c.perBad * BAD.filter(k => t.st[k]).length;
  if(c.perSet) d += c.perSet * B.alive('P').filter(a => a.reaction).length;
  if(c.perLost) d += Math.floor((u.max - u.hp)/c.perLost);
  if(c.perGuard) d += c.perGuard * B.alive('P').reduce((a, m) => a + !!m.reaction + !!m.st.barkskin, 0);
  if(c.wait) d += Math.min(c.waitMax, c.wait * (u.nine || 0));
  if(c.burnHand) d = c.dmg * Math.max(0, u.hand.length - 1);
  if(c.ambush && B.S.order.indexOf(t) > B.S.ti) d += c.ambush;
  if(u.did && B.knows){ if(t.st.shocked && B.knows(u, 'livewire')) d += 2; if(c.n==='Siphon Cut' && B.knows(u, 'lighttouch')) d += 2;
    if(c.el==='water' && t.st.soaked && B.knows(u, 'swell')) d += 3; if(t.st.rooted && B.knows(u, 'tinder')) d += 5; if(u.reaction && B.knows(u, 'heavyhands')) d += 3; if(u.wound) d += 4;
    if((c.detonate || t.st.rigged) && B.knows(u, 'biggercharge')) d += 5; if(t.st.burning && B.knows(u, 'accelerant')) d += 5;
    if(u.st.barkskin && !c.perBark && B.knows(u, 'claws')) d += 2; if(t.st.rooted && B.knows(u, 'ripandtear')) d += 2; d += B.scars(u); if(c.c >= 3 && B.knows(u, 'overchannel')) d += 4; if(B.surges(u)) d += 3;
    if(!u.did.pay && B.knows(u, 'payday')) d += Math.min(8, Math.max(0, B.S.pool.P.cur - B.cost(u, c)));
    if(u.st.hidden && !u.did.dark && B.knows(u, 'fromdark')) d *= 2; }
  if(c.perInsp) d += c.perInsp * B.alive('P').filter(a => a.st.inspired && a !== u).length;
  if(u.st.hushed) d -= 2;
  if(t.st.barkskin) d = Math.max(0, d - 3);
  const n = B.S.chain.n + (B.S.chain.last !== u.id ? 1 : 0); d += B.bonusAt(n);
  if(t.fsk && B.foeLess) d = Math.max(0, d - B.foeLess(t).reduce((a, x) => a + x[0], 0));   // court enemies' own skills
  if(u.st.inspired && B.knows){ const on = B.alive('P'); if(on.some(a => B.knows(a, 'stirring'))) d += 2; if(on.some(a => B.knows(a, 'harmonise'))) d += 2 * on.filter(a => a !== u && a.st.inspired).length; }
  if(c.s && B.HSUITS?.includes(c.s)){ if(B.knows(u, 'truecolours')) d += 2; if(B.kindred(t) && B.knows(u, 'kinship')) d += 3; }
  const opens = u.did && B.opens?.(u);
  if(c.el==='phys' && (t.st.marked || opens)) d += B.knows?.(u, 'killingedge') ? 6 : 3;
  if(c.el==='lightning' && t.st.soaked) d = Math.ceil(d * 1.5);
  if(c.hits || (c.echo && t.st[c.echo]) || (c.twiceAt && n >= c.twiceAt)) d *= 2;
  if(B.beasts?.(u)) d *= 1.9;
  if(t.st.shocked && u.did && !u.did.over && B.knows?.(u, 'overload')) d *= 1.9;
  if(t.reaction && !c.unmask && !c.pinch && !c.pierce) d -= 3;
  const real = Math.max(0, Math.min(d, t.hp)), kills = d >= t.hp, boss = B.alive('E').find(f => f.boss);
  let v = real * (boss ? (t===boss ? 1.3 : .7) : 1) + (kills ? 5 : 0) + (1 - t.hp/t.max);
  // In the courts: first whoever guards, heals or leads the others; and a Rigged attacker takes half of it back.
  if(t.fsk && B.alive('E').length > 1) v *= t.fsk.guard || t.fsk.choir || t.fsk.rally || t.fsk.hoard ? 1.3 : 1;
  if(t.fsk?.spikes && !kills) v -= 2;
  if(u.st.rigged){ const back = Math.ceil(d/2); v = v * .5 - back * (u.leader ? 1 : .7) - (back >= u.hp ? 40 : 0) + 3; }
  if(opens && !t.st.marked && !kills && (c.el!=='phys' || B.knows(u, 'oldwounds'))) v += statusWorth(B, u, t, 'marked');
  const edge = u.did && B.edges?.(u); if(edge && !kills) v += statusWorth(B, u, t, edge);
  if(t.st.rooted && B.shakes?.(u)) v += B.alive('E').filter(f => f !== t).reduce((a, f) => a + Math.min(d, f.hp) + (d >= f.hp ? 5 : 0), 0);
  if(u.did && B.scorches?.(u) && !kills && (t.st.burning || c.ap==='burning')) v += statusWorth(B, u, t, 'rooted');
  if(u.did && c.s && !kills && B.kinOf?.(u, c)) v += statusWorth(B, u, t, B.kinOf(u, c));
  if(u.did && B.remotes?.(u, c, t)) v += B.alive('E').filter(f => f !== t).reduce((a, f) => a + Math.min(B.REMOTE, f.hp) + (B.REMOTE >= f.hp ? 5 : 0), 0);
  if(t.st.burning && !kills && B.knows?.(u, 'flareup')) v += Math.min(B.burnFor(t), t.hp - real) + (t.st.rooted && B.knows(u, 'firestorm') ? 5 * (B.alive('E').length - 1) : 0);
  if(c.ap && !kills) v += statusWorth(B, u, t, c.ap);
  if((c.ap2==='hushed' || c.n==='Sea Shanty' && B.knows?.(u, 'funeral')) && !kills && !t.st.hushed) v += statusWorth(B, u, t, 'hushed');
  if(c.inspireNext) v += inspireWorth(B, u);
  if(c.wait && (u.nine || 0) < 2 && !kills) v *= u.nine ? .75 : .5;   // Nine Days: worth keeping
  if(c.burnHand) v -= u.hand.filter((id, i) => B.C[id].n!==c.n && B.cost(u, B.C[id]) <= B.S.pool.P.cur - B.cost(u, c)).length * 2;   // cards that could still have been played
  if(c.passOn) v += B.alive('P').reduce((a, m) => a + bad(m) * 1.2 + BAD.filter(k => m.st[k] && !t.st[k]).reduce((x, k) => x + (kills ? 0 : statusWorth(B, u, t, k)), 0), 0);
  if(c.barkSelf) v += barkWorth(B, u);
  if(c.apSet && u.reaction && !kills) v += statusWorth(B, u, t, c.apSet);
  const rest = B.alive('E').filter(f => f !== t);
  if(c.spread) v += rest.reduce((a, f) => a + statusWorth(B, u, f, c.ap), 0);
  if(c.burnRigged && t.st.rigged && !kills) v += statusWorth(B, u, t, 'burning');
  if(c.torch && kills) v += B.alive('E').filter(f => f !== t).reduce((a, f) => a + statusWorth(B, u, f, 'burning') + statusWorth(B, u, f, 'rigged'), 0);
  if(c.healIf && t.st[c.healIf[0]]) v += Math.max(0, ...B.alive('P').map(m => healWorth(m, c.healIf[1])));
  if(c.fault) v += B.alive('E').filter(f => f !== t && f.st[c.fault]).reduce((a, f) => a + Math.min(c.dmg, f.hp) + (c.dmg >= f.hp ? 5 : 0), 0);
  if(c.stoke && !kills) v += t.st.burning ? 3 : 0;
  if(c.gainIf && t.st[c.gainIf[0]]) v += 1.8 * c.gainIf[1];
  if(c.killHeal && kills) v += B.alive('P').reduce((a, m) => a + healWorth(m, c.killHeal), 0);
  if(c.hold) v += B.S.chain.held ? 0 : B.S.chain.n >= 2 || B.S.pool.P.cur <= 3 ? 2.2 : 1;
  if(c.healHurt) v += Math.max(0, ...B.alive('P').map(m => healWorth(m, c.healHurt)));
  if(c.burst && t.st[c.burst]) v += rest.reduce((a, f) => a + Math.min(c.dmg, f.hp) * (boss ? .7 : 1) + (c.dmg >= f.hp ? 5 : 0), 0);
  if(c.refund && kills) v += c.refund * 1.5;
  if(c.pay && !B.knows?.(u, 'fireproof')) v -= u.hp > 8 ? c.pay * .6 : 5;
  if(c.unmask && t.reaction) v += 4;
  if(c.pinch && t.reaction) v += u.reaction ? 4 : 8;
  if(c.trip && !kills && B.S.order.indexOf(t) > B.S.ti && B.S.order.indexOf(t) < B.S.order.length - 1) v += 1.5;
  if(c.reap && kills && rest.length) v += hitWorth({...B, alive:k => k==='E' ? rest : B.alive(k)}, u, [...rest].sort((a, b) => a.hp - b.hp)[0], c);
  if(c.contagion) v += BAD.filter(k => t.st[k]).reduce((a, k) => a + rest.reduce((x, f) => x + statusWorth(B, u, f, k), 0), 0);
  if(c.selfheal) v += Math.min(c.selfheal, u.max - u.hp) * .8;
  return v + (c.steal ? c.steal * 1.8 : 0) + (c.turncoat ? 9 : 0);
}
// Inspired is worth about one energy to whoever acts next, more when the pool is tight (it keeps the chain alive).
const nextAlly = (B, u) => B.S.order.slice(B.S.ti + 1).find(x => x.side==='P' && !x.fallen && x !== u);
const inspireWorth = (B, u, a = nextAlly(B, u)) => !a ? (B.S.inspireNext ? 0 : .8) : a.st.inspired ? 0 : a.st.shocked ? 1.5 : 1.4 + (B.S.pool.P.cur <= 2 ? 1 : 0) + ['stirring','soothing','harmonise'].filter(k => B.knows && B.alive('P').some(x => B.knows(x, k))).length * .8;
// Barkskin: worth more on whoever the enemies are hitting (the hero) and when many enemies are left; nothing if it's already fresh.
const barkWorth = (B, a) => { if(a.st.barkskin >= 2) return 0; if(a.st.burning) return 2.5;
  const knew = k => !!B.knows && B.alive('P').some(x => B.knows(x, k)), hits = (a.leader ? 2.2 : 1) * Math.min(3, B.alive('E').length) * .8, hurt = a.max - a.hp;   // and what Rowan's skills add
  return hits * (knew('bristling') ? 1.5 : 1) + (knew('creeping') ? 1 : 0) + (knew('greenshoots') ? Math.min(2, hurt) * .7 : 0) + (knew('deepbark') ? .7 : 0) + (knew('heartwood') ? Math.min(4, hurt) * .7 : 0) + (B.knows?.(a, 'beastform') ? 4 : B.knows?.(a, 'claws') ? 2 : 0); };
const healWorth = (a, n) => Math.min(n, a.max - a.hp) * (a.hp/a.max < .45 ? 1.5 : .75) * (a.leader ? 1.15 : 1);
const bad = a => (a.st.burning ? 3 : 0) + (a.st.soaked ? 1 : 0) + (a.st.rooted ? 1 : 0) + (a.st.shocked ? 1 : 0) + (a.st.marked ? 2 : 0);
// steady is careful with human slips: it misjudges how good things are, and sometimes forgets to leave energy for allies.
const steady = (B, u, rand) => careful(B, u, rand);
const plainHeal = healWorth;
function careful(B, u, rand){
  // Maren's healing skills: 2 more on every heal, and what's left over becomes a shield (worth a little more with Strong Current).
  const has = k => !!B.knows?.(u, k), more = has('gentlehands') ? 3 : 0, brim = has('brimming'), wall = has('seawall') ? 4 : has('braced') ? 2 : 0;
  const healWorth = (a, n) => { n += more; const left = brim ? Math.min(6 - a.st.shield, Math.max(0, n - (a.max - a.hp))) : 0;
    return plainHeal(a, n) + left * (a.leader ? .7 : .45) + (left && !a.st.shield && has('strongcurrent') ? 1.5 : 0); };
  // HP drained by Morrow's cards: to the hero, and with skills half as much to the others, and what's left over at the weakest enemy.
  const drainWorth = (hero, n, gone) => { const left = n - Math.min(n, hero.max - hero.hp), weak = B.alive('E').filter(f => f !== gone).sort((a, b) => a.hp - b.hp)[0];
    return healWorth(hero, n) + (has('sharedblood') ? B.alive('P').filter(m => m !== hero).reduce((a, m) => a + healWorth(m, Math.ceil(n/2)), 0) : 0)
      + (has('bloodtithe') && left && weak ? Math.min(left, weak.hp) + (left >= weak.hp ? 5 : 0) : 0); };
  const foes = B.alive('E'), mates = B.alive('P'), pool = B.S.pool.P.cur, all = [];
  const toAct = B.S.order.slice(B.S.ti + 1).filter(x => x.side==='P' && !x.fallen).length;
  for(const o of options(B, u)){
    const c = o.c, add = (v, t = null) => all.push({...o, t, v});
    if(c.t==='reaction'){ const r = c.rx; add((has('woundspring') ? 3 : 0) + (has('vanish') ? (has('fromdark') ? 6 : 1) : 0) + (has('shrapnel') ? foes.length * 1.8 : 0) + (has('twicewound') ? 4 : 0) + (r.block ? wall * .8 : 0) + (has('holdtheline') ? foes.length : 0) + (has('unbroken') ? 4 : 0) + (has('heavyhands') ? 1.5 : 0) + (has('turningtide') ? (Math.min(r.block||0, 5) + wall) * .7 : 0) + (has('saltspray') ? .8 : 0) + Math.min((r.block||0) + (r.blockLink ? Math.min(r.blockLink, B.S.chain.n + 1) : 0), 7) * .8 + (r.counter||0) * (r.counterIf ? (foes.filter(f => f.st[r.counterIf]).length/foes.length) : 1) * .8 + (r.haze ? 14 : 0) + (r.plate ? 10 : 0) + (r.stays ? 5 : 0) + (r.mirror ? 4.5 : 0) + (r.heal||0) * .6 + (r.burn||r.mark ? 2.2 : 0) + (r.root||r.shock ? 1.2 : 0) + (r.tr==='ally' ? .8 : 0) + (r.first ? 4.5 : 0) + (r.mend||0) * .6 + (r.burnAll ? foes.length * 2.2 : 0) + (r.uses ? (r.uses - 1) * r.block * .6 : 0) + (r.inspire ? 1.2 : 0) + (r.bark ? 1.5 : 0) + (r.rig ? 3 : 0) + (r.hex ? 1.5 : 0) + (r.soak ? .8 : 0)); }
    else if(c.countBark){ const n = mates.filter(m => m.st.barkskin || m === u).length; add(foes.reduce((a, t) => a + hitWorth(B, u, t, {...c, dmg:c.dmg * n}), 0) * (u.st.encore ? 1.9 : 1) + barkWorth(B, u)); }
    else if(c.t==='attack' && c.aoe) add((foes.reduce((a, t) => a + hitWorth(B, u, t, c), 0) + (c.healSoaked ? mates.reduce((a, m) => a + healWorth(m, c.healSoaked * foes.filter(f => f.st.soaked).length), 0) : 0)) * (u.st.encore ? 1.9 : 1) - (c.payOnce && !has('fireproof') ? (u.hp > c.payOnce + 6 ? c.payOnce * (u.leader ? .8 : .4) : 8) : 0)
      + (c.inspireAll ? 1.4 + B.S.order.slice(B.S.ti + 1).filter(x => x.side==='P' && !x.fallen && !x.st.inspired).reduce((a, x) => a + inspireWorth(B, u, x), 0) : 0));
    else if(c.t==='attack') foes.forEach(t => add(hitWorth(B, u, t, c) * (u.st.encore && c.dmg < t.hp ? 1.9 : 1), t));
    else if(c.rigBurning) add(foes.filter(f => f.st.burning).reduce((a, f) => a + statusWorth(B, u, f, 'rigged'), 0) || -5);
    else if(c.rigAll) foes.forEach(t => add(t.st.rigged==='all' ? -5 : (t.boss ? 15 : 11) - (t.st.rigged ? 4 : 0) + statusWorth(B, u, t, 'burning'), t));
    else if(c.treasury) add(B.S.round <= 2 ? 9 : B.S.round <= 4 ? 5 : .5);
    else if(c.fill){ const miss = B.METER - B.S.meter - (B.S.chain.last !== u.id ? 1 : 0); add(B.S.hasMeter && miss > 0 ? 4 + 4 * miss : -5); }
    else if(c.ward) add(mates.every(m => m.st.ward) ? -5 : Math.max(...mates.map(m => (m.leader ? 1 : .4) * (m.hp/m.max < .35 ? 16 : m.hp/m.max < .6 ? 10 : 4))));
    else if(c.healFull) mates.forEach(t => add(healWorth(t, t.max) + bad(t), t));
    else if(c.encoreNext){ const nx = nextAlly(B, u); if(nx ? nx.st.encore : B.S.encoreNext) add(-5);
      else add(nx ? Math.max(0, ...nx.hand.map(id => B.C[id]).filter(x => x.t==='attack' && x.c - 1 <= pool - o.k).flatMap(x => x.aoe ? [foes.reduce((a, t) => a + hitWorth(B, nx, t, x), 0)] : foes.filter(t => x.dmg < t.hp).map(t => hitWorth(B, nx, t, x)))) : 5); }
    else if(c.revive) B.targets(c, 'P').forEach(t => add(16, t));
    else if(c.healAll) add(mates.reduce((a, m) => a + healWorth(m, c.healInsp && m.st.inspired ? c.healInsp : c.healAll) + (c.cleanse ? bad(m) : 0), 0));
    else if(c.detonate){ const had = foes.filter(f => f.st.rigged); add(had.length ? had.reduce((a, t) => a + hitWorth(B, u, t, c) - 3, 0) : -5); }
    else if(c.perStatus) foes.forEach(t => { const n = BAD.filter(k => t.st[k]).length, hero = mates.find(m => m.leader) || u;
      const per = c.dmg, got = c.drain * n;
      add(n ? hitWorth(B, u, t, {...c, dmg:per * n, ap:null}) + drainWorth(hero, got, per * n >= t.hp ? t : null) - (c.devour ? n * (t.st.hexed ? 2.5 : 1.2) : 0) : -5, t); });
    else if(c.curse) foes.forEach(t => add(c.curse.reduce((a, s) => a + (s==='hushed' ? (t.st.hushed ? 0 : statusWorth(B, u, t, 'hushed')) : statusWorth(B, u, t, s)), 0) + 2 * c.curse.filter(s => s!=='hexed' && !t.st[s]).length
      + (statuses(t) < 3 ? nightmare(B, t, statuses(t), statuses(t) + c.curse.filter(s => !t.st[s]).length) : 0), t));
    else if(c.curseAll) add(foes.reduce((a, t) => a + c.curseAll.reduce((x, s) => x + statusWorth(B, u, t, s) + (t.st[s] ? 0 : t.st.hexed ? 2 : .5), 0), 0));
    else if(c.mark==='gadget') add(mates.some(m => m.st.gadget) ? -5 : 4 * (3 + foes.length) + (foes.filter(f => f.hp <= 4).length * 4));
    else if(c.mark==='holds'){ const set = mates.filter(m => m.reaction).length; add(mates.some(m => m.st.holds) || !set ? -5 : 5 * set + 2 * foes.length); }
    else if(c.mark==='vigil'){ const low = mates.find(m => m.leader); add(mates.some(m => m.st.vigil) ? -5 : 10 + 3 * foes.length - (low && low.hp < 8 ? 8 : 0)); }
    else if(c.oak) add(B.S.round <= 2 ? 24 : 14);
    else if(c.mark==='song') add(mates.some(m => m.st.song) ? -5 : 6 + B.S.order.slice(B.S.ti + 1).filter(x => x.side==='P' && !x.fallen).length * 5);
    else if(c.silence) add(foes.some(f => f.st.silenced) ? -5 : 14 + 2 * B.S.round + (mates.some(m => m.leader && m.hp/m.max < .45) ? 5 : 0) - (foes.every(f => f.hp < 8) ? 10 : 0));
    else if(c.harvest){ const on = foes, hit = f => Math.min(f.hp, (B.hexFor ? B.hexFor(f) : 2) * (BAD.filter(k => f.st[k]).length + !f.st.hexed)) + (f.st.hexed ? 0 : 2), hero = mates.find(m => m.leader) || u; add(on.length ? on.reduce((a, f) => a + hit(f) + (hit(f) >= f.hp ? 5 : 0), 0) + drainWorth(hero, on.reduce((a, f) => a + hit(f), 0)) : -5); }
    else if(c.energy && c.payOnce){ const have = Math.min(10, pool - o.k + c.energy); add((u.hand.some((id, i) => { const k = B.cost(u, B.C[id]); return i!==o.i && k > pool && k <= have; }) ? 6 : toAct && have > pool ? 3 : 0) - (u.hp > c.payOnce + 8 ? 1.4 : 6)); }
    else if(c.rigBurn) foes.forEach(t => add(statusWorth(B, u, t, 'rigged') + statusWorth(B, u, t, 'burning'), t));
    else if(c.barkAll) add(mates.reduce((a, m) => a + barkWorth(B, m), 0));
    else if(c.taunt) add(u.st.taunt || u.hp < 10 ? -5 : foes.length * 3 + (foes.some(f => f.boss) ? 3 : 0) + (mates.find(m => m.leader && m.hp/m.max < .5) ? 5 : 0));
    else if(c.peace) add(mates.some(m => m.st.peace) ? 2 : 13 + (mates.some(m => m.leader && m.hp/m.max < .45) ? 5 : 0));
    else if(c.thorns) mates.forEach(t => add(t.st.thorns && t.st.barkskin >= 2 ? 0 : barkWorth(B, t) + (t.leader ? 1.6 : .5) * Math.min(3, foes.length), t));
    else if(c.bark) mates.forEach(t => add(barkWorth(B, t), t));
    else if(c.barkMore) mates.filter(t => t.st.barkskin).forEach(t => add(barkWorth(B, {...t, st:{...t.st, barkskin:0}}) * .7, t));
    else if(c.perBark){ const n = mates.filter(m => m.st.barkskin).length; add(n ? foes.reduce((a, t) => a + hitWorth(B, u, t, {...c, dmg:c.dmg * n}), 0) - n * 2 : -5); }
    else if(c.inspireAll) add(B.S.order.slice(B.S.ti + 1).filter(x => x.side==='P' && !x.fallen && !x.st.inspired).reduce((a, x) => a + inspireWorth(B, u, x), 0));
    else if(c.healSelf) add(healWorth(u, c.healSelf * (u.hp < u.max/2 ? 2 : 1)));
    else if(c.energyChain){ const n = Math.min(B.S.chain.n + (B.S.chain.last !== u.id ? 1 : 0) >= c.energyChain ? 2 : 0, 10 - pool); add(u.hand.length > 1 || toAct ? 1.3 * n : 0); }
    else if(c.energy) add(pool < 10 && u.hand.some((id, i) => i!==o.i && B.cost(u, B.C[id]) > pool) ? 3 * c.energy : toAct && pool < 10 ? 1.2 * c.energy : 0);
    else if(c.healLow) mates.forEach(t => add(healWorth(t, c.healLow * (t.hp < t.max/2 ? 2 : 1)), t));
    else if(c.heal) mates.forEach(t => { const left = c.spill ? c.heal - Math.min(c.heal, t.max - t.hp) : 0; add(healWorth(t, c.heal) + (c.cleanse ? bad(t) : 0) + (left ? Math.max(0, ...mates.filter(m => m !== t).map(m => healWorth(m, left))) : 0), t); });
    else add(1, B.targets(c, 'P')[0] || null);   // a new kind of card the bot doesn't know yet: still gets played
  }
  // With an Encore waiting, keep it for the best attack that can be paid for now, not a cheap one.
  if(u.st.encore){ const top = Math.max(0, ...all.filter(o => o.c.t==='attack').map(o => o.v)); all.forEach(o => { if(o.c.t==='attack' && o.v < top * .8) o.v = 0; }); }
  if(rand){ all.forEach(o => { o.v *= .45 + rand() * 1.1; }); }
  const uk = u.st.shocked ? 1 : 0;
  if(ultOk(B, u)){
    let n = foes.length, v = {hero:11*n, ash:foes.reduce((a, f) => a + (f.st.burning ? 12 : 6) + 2, 0), brannoc:7.5*n, vesper:18, maren:mates.reduce((a, m) => a + healWorth(m, 10) + bad(m), 0) + 2*n, lark:mates.length * 2 + 6, rowan:mates.length * 2.5 + foes.length * 1.5, tamsin:foes.length * 7, morrow:foes.length * 7}[u.id] ?? 12;
    if(B.ultOf(u).id==='vault') v = 3 * Math.min(B.S.pool.E.cur, 10 - pool) + (B.S.order.slice(B.S.ti + 1).some(x => x.side==='E' && !x.fallen) ? 2 * B.S.pool.E.cur : 0);
    if(B.ultOf(u).id==='fullhouse') v = foes.length * B.fullSuits().length * (5 + B.bonusAt(B.S.chain.n));
    if(B.ultOf(u).id==='newdeal') v = u.hand.length > 2 ? 1.2 : 12;   // play what you can first, then deal
    if(B.ultOf(u).id==='requiem'){ const hit = f => 5 * statuses(f) * (f.st.soaked ? 1.5 : 1); v = foes.reduce((a, f) => a + Math.min(hit(f), f.hp) + (hit(f) >= f.hp ? 5 : 0), 0)
      + (foes.some(f => hit(f) >= f.hp) && B.S.units.some(m => m.side==='P' && m.fallen && !m.leader) ? 16 : 0); }
    if(B.ultOf(u).id==='eldergrove') v = mates.filter(m => m.st.barkskin && !m.st.elder).reduce((a, m) => a + (m.leader ? 7 : 4) + (B.knows(u, 'heartwood') ? 4 : 0), 0);
    if(B.ultOf(u).id==='chainreaction') v = foes.filter(f => f.st.rigged).reduce((a, f) => a + Math.min(11, f.hp) - 2, 0);
    if(B.ultOf(u).id==='lament') v = foes.length * 5 + foes.reduce((a, f) => a + statusWorth(B, u, f, 'soaked'), 0) + (mates.some(m => m.leader && m.hp/m.max < .5) ? 10 : 0);
    if(B.ultOf(u).id==='laststand') v = foes.length * 6 + (mates.some(m => m.leader && m.hp/m.max < .5) ? 12 : 0) + (B.knows(u, 'oldscars') ? 3 : 0);
    if(B.ultOf(u).id==='supernova') v = foes.filter(f => f.st.burning).reduce((a, f) => a + Math.min(B.nova(f), f.hp) + (B.nova(f) >= f.hp ? 5 : 0) - 3, 0);
    if(B.ultOf(u).id==='reckoning') v = foes.reduce((a, f) => a + Math.min(B.owed(), f.hp) + (B.owed() >= f.hp ? 5 : 0), 0);
    all.push({ult:true, k:uk, v});
  }
  // Leave 1 energy for each ally still to act so the chain survives, unless this is the first card of the turn.
  // Dark Bargain gives back more than it costs, so it never takes an ally's energy.
  const net = o => o.c?.payOnce && o.c.energy ? Math.max(0, o.k - o.c.energy) : o.k;
  const ok = all.filter(o => o.v > .9 && (!u.played || net(o) <= pool - toAct || net(o)===0 || (rand && rand() < .3)));
  return ok.sort((a, b) => b.v/(net(b) + .6) - a.v/(net(a) + .6))[0] || null;
}
export const BOTS = {casual, careful:(B, u) => careful(B, u), steady};
