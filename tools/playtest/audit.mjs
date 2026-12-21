// Reads the card list (no fights) and looks for: text that disagrees with the rules, twins, and straight upgrades.
const STATUS_OF = {Soaked:'soaked', Burning:'burning', Rooted:'rooted', Shocked:'shocked', Marked:'marked'};
// What a card does, as numbers where bigger is better. Cost is handled separately (smaller is better).
function powers(c){
  const r = c.rx || {};
  return {damage:c.dmg||0, ['apply ' + (c.ap||'')]:c.ap ? 1 : 0, ['bonus vs ' + (c.bonus?.[0]||'')]:c.bonus?.[1]||0, heal:c.heal||0, 'heal all':c.healAll||0, cleanse:+!!c.cleanse, revive:+!!c.revive,
    energy:c.energy||0, 'chain energy':+!!c.energyChain, 'heal self':c.healSelf||0, 'heal ally (double when low)':c.healLow||0, unblockable:+!!c.pierce, 'pays HP':c.pay ? -c.pay : 0, spreads:+!!c.spread, bursts:+!!c.burst, 'status if set':+!!c.apSet, 'per set card':c.perSet||0, 'per link':c.perLink||0, finisher:+!!c.finish, refund:c.refund||0, hits:c.hits||0, 'hits soaked twice':+!!c.echo, ambush:c.ambush||0, 'free late':+!!c.freeAt,
    'strikes first':r.first||0, 'holds':r.uses||0, 'heals target':r.mend||0, 'burns all':+!!r.burnAll, steal:c.steal||0, unmask:+!!c.unmask, 'hits everyone':+!!c.aoe, 'self heal':c.selfheal||0, random:+!!c.rnd, 'suit status':+!!c.apSuit,
    block:r.block||0, counter:r.counter||0, 'reaction heal':r.heal||0, 'guards the party':+(r.tr==='ally'), 'burns attacker':+!!r.burn, 'shocks attacker':+!!r.shock, 'roots attacker':+!!r.root, 'marks attacker':+!!r.mark,
    'inspires next':+!!c.inspireNext, 'inspires all':+!!c.inspireAll, 'more heal if inspired':c.healInsp||0, 'per inspired ally':c.perInsp||0, ['apply ' + (c.ap2||'')]:c.ap2 ? 1 : 0, 'reaction inspires':+!!r.inspire,
    'gains barkskin':+!!c.barkSelf, 'gives barkskin':+!!c.bark, 'extends barkskin':c.barkMore||0, 'cashes in barkskin':+!!c.perBark, 'reaction barkskin':+!!r.bark,
    'rigs and burns':+!!c.rigBurn, 'burns rigged':+!!c.burnRigged, 'sets off traps':+!!c.detonate, 'reaction rigs':+!!r.rig,
    'per status':+!!c.perStatus, 'drains to hero':c.drain||0, 'devours statuses':+!!c.devour, 'curses':c.curse?.length||0, 'reaction hexes':+!!r.hex,
    'energy if status':c.gainIf?.[1]||0, 'heal spills':+!!c.spill, 'heals most hurt':c.healHurt||0, 'saves from falling':c.ward||0, 'reaction soaks':+!!r.soak, 'heals per Soaked':c.healSoaked||0,
    'heals to full':+!!c.healFull, 'holds the chain':+!!c.hold, 'gives encore':+!!c.encoreNext, 'heals on a kill':c.killHeal||0, 'fills the meter':+!!c.fill,
    'extra if two statuses':c.plusIf?.reduce((a, x) => a + x[1], 0)||0, 'counter needs a status':r.counterIf ? -1 : 0, 'rigs the Burning':+!!c.rigBurning, 'passes the torch':+!!c.torch, 'redirects':+!!r.haze, 'burns longer':c.stoke||0,
    'pays HP once':c.payOnce ? -c.payOnce : 0, 'rigs the hit':+!!r.plate, 'rigs the whole hit':+!!c.rigAll, 'energy each round':c.treasury||0,
    'heals if status':c.healIf?.[1]||0, 'barkskin for all':+!!c.barkAll, 'runs to other enemies':+!!c.fault, 'stays set':+!!r.stays, 'strikes back what it blocks':+!!r.mirror, 'draws attacks':+!!c.taunt, 'grows with HP lost':+!!c.perLost,
    'barkskin bites':c.thorns||0, 'counts barkskin':+!!c.countBark, 'per set card or barkskin':c.perGuard||0, 'stops hits':c.peace||0,
    'more per status':c.perBad||0, 'blocks more per link':r.blockLink||0, 'curses everyone':c.curseAll?.length||0, 'spreads statuses':+!!c.contagion, 'strikes twice late':+!!c.twiceAt, 'sends to the back':+!!c.trip, 'steals the set card':+!!c.pinch, 'harvests hexes':+!!c.harvest, 'takes a turn':+!!c.silence, 'strikes again on a kill':+!!c.reap, 'plays their attack':+!!c.turncoat,
    'passes statuses on':+!!c.passOn, 'grows in hand':c.wait||0, 'burns the hand':+!!c.burnHand, ['party effect ' + (c.mark||'')]:c.mark ? 1 : 0, 'strikes every round':c.oak||0};
}
export const shape = c => c.t + '|' + (c.el||'') + '|' + Object.entries(powers(c)).filter(([k, v]) => v && k.trim()).map(([k]) => k).sort().join('+');
function compare(a, b){   // is b at least as good as a everywhere?
  const A = powers(a), B = powers(b), keys = new Set([...Object.keys(A), ...Object.keys(B)]);
  let better = b.c < a.c, worse = b.c > a.c;
  for(const k of keys){ const x = A[k]||0, y = B[k]||0; if(y > x) better = true; if(y < x) worse = true; }
  return worse ? null : better ? 'better' : 'same';
}
export function audit(SL, C, U = {}){
  const text = [], twins = [], upgrades = [], near = [];
  // Camp shows each first ultimate as a card, from its own copy of the name and text: it must match the battle's.
  for(const [id, u] of Object.entries(U)){ const k = SL.SKILLS[id]; if(!k) continue;
    if(k.first !== u.n || k.firstX !== u.x) text.push(`${id}'s ultimate: "${k.first}: ${k.firstX}" in data.js SKILLS but "${u.n}: ${u.x}" in battle.html ULT`); }
  for(const id of new Set([...Object.keys(SL.CARDS), ...Object.keys(C)])){
    const d = SL.CARDS[id], c = C[id];
    if(!d || !c){ text.push(`${id} is only in ${d ? 'data.js' : 'battle.html'}`); continue; }
    for(const [what, x, y] of [['name', d.n, c.n], ['text', d.x, c.x], ['cost', d.c, c.c], ['suit', d.s, c.s], ['type', d.t.toLowerCase(), c.t]]) if(x !== y) text.push(`${d.n}: ${what} is "${x}" in data.js but "${y}" in battle.html`);
    const num = (re, want, what) => { const m = d.x.match(re), got = m ? +m[1] : 0; if(got !== (want||0)) text.push(`${d.n}: the card says ${what} ${got}, the battle uses ${want||0}`); };
    num(/[Dd]eal (\d+)/, c.dmg || c.rx?.counter || c.rx?.first, 'damage'); if(c.bonus) num(/\+(\d+)/, c.bonus[1], 'bonus'); if(c.rx && c.rx.block && c.rx.block < 99) num(/block (\d+)/, c.rx.block, 'block');
    if(c.heal || c.healAll || c.healLow) num(/[Hh]eal \D*(\d+)/, c.heal || c.healAll || c.healLow, 'heal');
    // "Apply X.", "Apply X and Y.", "Apply X if…" or "Apply X to every enemy.": the card's own status. "Apply X and Y to an enemy" and the like aren't.
    for(const [w, s] of Object.entries(STATUS_OF)) if(new RegExp(`Apply ${w}( and \\w+)?(\\.|$| if )|Apply ${w} to every enemy\\.|Every enemy gains ${w}`).test(d.x) !== (c.ap===s || c.apSet===s || s==='burning' && !!c.rigAll)) text.push(`${d.n}: the text and the battle disagree about applying ${w}`);
  }
  const mine = Object.keys(C).filter(k => SL.CARDS[k] && !SL.CARDS[k].enemy);
  const info = k => ({id:k, n:SL.CARDS[k].n, r:SL.CARDS[k].r, c:C[k].c, x:SL.CARDS[k].x, s:SL.CARDS[k].s});
  const R = ['Common','Rare','Epic','Legendary'];
  // Hero-only suit cards and companion cards are used by different characters, but the player still sees and compares them.
  for(let i = 0; i < mine.length; i++) for(let j = i + 1; j < mine.length; j++){
    const a = mine[i], b = mine[j], x = C[a], y = C[b]; if(x.s !== y.s || x.t !== y.t) continue;
    if(x.t==='attack' && x.el !== y.el) continue;
    const ab = compare(x, y), ba = compare(y, x);
    if(ab!=='same' && SL.CARDS[ab ? b : a].court && !SL.CARDS[ab ? a : b].court) continue;   // court cards may be straight upgrades of Discard cards (Adam)
    if(ab==='same') twins.push([info(a), info(b)]);
    else if(ab || ba){ const [lo, hi] = ab ? [a, b] : [b, a]; upgrades.push({lo:info(lo), hi:info(hi), sameRarity:SL.CARDS[lo].r===SL.CARDS[hi].r, backwards:R.indexOf(SL.CARDS[lo].r) > R.indexOf(SL.CARDS[hi].r)}); }
    else if(shape(x)===shape(y)) near.push([info(a), info(b)]);
  }
  // The same card in different colours: one shape shared by several suits.
  const groups = {}; for(const k of mine){ const s = shape({...C[k], el:'', ap:C[k].ap && 'status', bonus:C[k].bonus && ['status', C[k].bonus[1]]}) + '|' + C[k].c; (groups[s] ??= []).push(info(k)); }
  const recolours = Object.values(groups).filter(g => new Set(g.map(x => x.s)).size >= 3);
  return {text, twins, upgrades, near, recolours};
}
