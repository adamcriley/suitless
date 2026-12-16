// The three kinds of test a worker can run. Each returns plain numbers the report adds up.
import { gameData, recommended, setUps, seeded } from './engine.mjs';
import { fight, saveAt } from './fight.mjs';

const clone = o => JSON.parse(JSON.stringify(o));
const tally = () => ({fights:0, wins:0, rounds:0, grades:{}, falls:0, hp:0, close:0});
function add(t, f){ t.fights++; t.wins += f.result==='win'; t.rounds += f.rounds; t.falls += f.falls; if(f.result==='win'){ t.hp += f.heroHp; t.close += f.heroHp <= .25; t.grades[f.grade] = (t.grades[f.grade]||0) + 1; } }

// 1. Stages: one suit, one stage, one bot, many fights with starter decks.
async function stage({suit, stage, bot, fights, seed}){
  const SL = gameData(), save = saveAt(SL, suit, stage), t = tally(), problems = [], plays = {};
  for(let i = 0; i < fights; i++){
    const s = seed + i * 7919, f = await fight({save, stage, bot, seed:s, draw:i % 20===0});   // every 20th fight also runs the screen code
    add(t, f); note(problems, f, {suit, stage, bot, seed:s});
    for(const [k, p] of Object.entries(f.plays)){ const q = plays[k] ??= {n:0, dmg:0, heal:0, cost:0, saved:0, energy:0}; for(const x in q) q[x] += p[x]; }
  }
  return {kind:'stage', suit, stage, bot, ...t, problems, plays};
}
function note(list, f, where){
  if(f.result==='stuck') list.push({...where, what:`The fight never ended (stopped at round ${f.rounds})`});
  for(const p of f.problems) list.push({...where, what:p});
}

// 2. Campaign: one pretend friend plays stages 1 to 20 in order, earns real rewards, buys packs, uses Recommended build.
async function campaign({suit, bot, seed}){
  const rand = seeded(seed), SL = gameData(rand), out = [], problems = [], MAX = 12;
  let save = clone(SL.newGame('boy', 'Bot', suit)), n = 0;
  for(let st = 1; st <= 20; st++){
    while(save.shards >= SL.PACK_PRICE) SL.buyPack(save);
    const before = clone(save.decks);
    for(const id of ['hero', ...save.party]){
      const d = recommended(save, id), size = Object.values(d).reduce((a, b) => a + b, 0);
      if(size >= 10 && size <= 20) save.decks[id] = d; else problems.push({suit, stage:st, bot, what:`Recommended build gave ${id} ${size} cards (needs 10 to 20)`});
    }
    save = clone(save);
    const size = id => Object.values(save.decks[id]).reduce((a, b) => a + b, 0);
    // Like a player, the bot takes the steady hand (easier retry) after STEADY_AFTER losses in a row.
    let tries = 0, won = false, last;
    while(!won && tries < MAX){ tries++; const s = seed + ++n * 104729; last = await fight({save, stage:st, bot, seed:s, steady:tries > SL.STEADY_AFTER}); note(problems, last, {suit, stage:st, bot, seed:s, campaign:true}); won = last.result==='win'; }
    const changed = Object.keys(save.decks.hero).filter(k => !before.hero[k]);
    out.push({stage:st, tries, won, grade:last.grade, rounds:last.rounds, close:last.heroHp <= .25, shards:save.shards, found:Object.keys(save.found).length, deck:size('hero'), changed});
    if(!won) break;
    save = JSON.parse(last.save);
    if(save.cleared !== st){ problems.push({suit, stage:st, bot, what:`After winning stage ${st} the save says ${save.cleared} stages cleared`}); break; }
  }
  const total = {}; for(const d of Object.values(save.decks)) for(const k in d) total[k] = (total[k]||0) + d[k];
  for(const k in total) if(total[k] > (save.owned[k]||0)) problems.push({suit, stage:save.cleared, bot, what:`Decks hold ${total[k]} ${k} but the player owns ${save.owned[k]||0}`});
  return {kind:'campaign', suit, bot, seed, steps:out, finished:out.length===20 && out[19].won, problems};
}

// 3. Card power: the same deck and the same fights, with three slots given to the card being measured.
//    A card that does nothing would score near the "empty slots" line, so the gap shows what the card adds.
async function power({card, owner, suit, stages, bot, fights, seed, foeHp}){
  const SL = gameData(), t = tally();
  const problems = [], use = {n:0, dmg:0, heal:0, cost:0, saved:0, energy:0};   // how the measured card did when played
  for(const st of stages){
    const save = saveAt(SL, suit, st);
    // A court companion's card (v0.9): bring them along as the second companion.
    if(owner !== 'hero' && !save.decks[owner]){ SL.recruitTest(save, owner); save.party = [save.party[0], owner].filter(Boolean); }
    const deck = {...save.decks[owner]};
    // Make room: drop three cards, one from each of the three most common entries, never the card being measured.
    let drop = 3; while(drop) { const k = Object.keys(deck).filter(x => x !== card).sort((a, b) => deck[b] - deck[a])[0]; if(!--deck[k]) delete deck[k]; drop--; }
    if(card) deck[card] = (deck[card]||0) + 3;
    save.decks[owner] = deck;
    for(let i = 0; i < fights; i++){ const s = seed + st * 1e6 + i * 7919, f = await fight({save, stage:st, bot, seed:s, foeHp}); add(t, f); const q = card && f.plays[card]; if(q) for(const x in use) use[x] += q[x]; note(problems, f, {suit, stage:st, bot}); }
  }
  return {kind:'power', card, owner, suit, ...t, problems, use};
}
// 4. Parties (v0.9): one hero suit and one pair of companions, as a late-game player would pick them. The save has
// reached the stage with every findable card owned (3 copies, the most a deck may hold) and every companion recruited, court ones
// included. Decks are the Recommended build for that fight, built for the party; --decks starter keeps the starter decks.
// The same seeds are used for every party, so differences come from the party and not from luck.
export function lateSave(SL, suit, stage, pair){
  const save = saveAt(SL, suit, stage);
  for(const id of Object.keys(SL.COMPANIONS)) if(!save.recruits.includes(id)) SL.recruitTest(save, id);
  for(const k of SL.pool(save)) save.owned[k] = 3;   // every card a player can find (free cards only come in starter decks)
  // Court sets that are built: 3 of each, 1 of each Legendary (--court off leaves them out, to compare).
  if(process.env.COURT !== 'off') for(const k in SL.CARDS) if(SL.CARDS[k].court) save.owned[k] = SL.CARDS[k].r==='Legendary' ? 1 : 3;
  save.party = [...pair];
  // --skills hero=0,3,3,2/S/heavyhands.keepbeat.oldscars: the Suitless also has a second suit and borrowed skills, and 2 as the last number is New Deal.
  // Their second suit has to be there before the decks are built; a suit that's already theirs falls back to the first one that isn't.
  const trees = {}; for(const x of (process.env.SKILLS || '').split(' ').filter(Boolean)){ const [id, v] = x.split('='), [n, two, pick] = v.split('/'), b = n.split(',').map(Number);
    trees[id] = {b:b.slice(0, 3), cap:b[3] || 0}; if(id==='hero') Object.assign(trees[id], {suit2:two && two !== suit ? two : 'HDCS'.replace(suit, '')[0], pick:(pick || '').split('.')}); }
  if(trees.hero?.b[1] === 3){ save.kings = ['H','D','C','S']; save.skills = {hero:{b:[0,3,0], suit2:trees.hero.suit2}}; for(const k of SL.pool(save)) save.owned[k] = Math.max(3, save.owned[k] || 0); }
  if(process.env.DECKS !== 'starter') for(const id of ['hero', ...pair]) save.decks[id] = recommended(save, id);
  // --skills vesper=3,0,3,1: skill trees to test (how far down each branch, then 1 for the capstone), with every King's point in hand.
  if(process.env.SKILLS){ save.cleared = 20; save.kings = ['H','D','C','S']; save.skills = trees; }
  return clone(save);
}
async function party({suit, pair, stages, bot, fights, seed}){
  const SL = gameData(), per = {}, problems = [];
  for(const st of stages){
    const save = lateSave(SL, suit, st, pair), t = per[st] = tally();
    for(let i = 0; i < fights; i++){ const s = seed + st * 1e6 + i * 7919, f = await fight({save, stage:st, bot, seed:s}); add(t, f); note(problems, f, {suit, stage:st, bot, seed:s}); }
  }
  return {kind:'party', suit, pair, per, problems};
}
// 5. Worth: what each card adds to a late party. Every fight starts from the Recommended decks with some cards swapped at random, so
// across many fights each card's share in winning can be worked out (playtest.mjs worth()).
async function worth({suit, pair, stages, fights, seed}){
  const SL = gameData(), rand = seeded(seed), rows = [], problems = [], who = ['hero', ...pair], legend = k => SL.CARDS[k].r==='Legendary';
  for(const st of stages){
    const base = lateSave(SL, suit, st, pair), can = {};
    for(const id of who) can[id] = Object.keys(SL.CARDS).filter(k => !SL.CARDS[k].enemy && base.owned[k] && SL.canUse(id, k, base));
    for(let i = 0; i < fights; i++){
      const save = {...base, decks:clone(base.decks)};
      for(const id of who){
        const d = save.decks[id], n = 2 + Math.floor(rand() * 7);
        for(let j = 0; j < n; j++){
          const L = Object.keys(d).flatMap(k => Array(d[k]).fill(k)), out = L[Math.floor(rand() * L.length)];
          const pool = can[id].filter(k => (d[k]||0) < 3 && !(legend(k) && who.some(x => save.decks[x][k]))), k = pool[Math.floor(rand() * pool.length)];
          if(!--d[out]) delete d[out]; d[k] = (d[k]||0) + 1;
        }
      }
      const s = seed + st * 1e6 + i * 7919, f = await fight({save, stage:st, bot:'careful', seed:s}); note(problems, f, {suit, stage:st, bot:'careful', seed:s});
      rows.push({st, w:+(f.result==='win'), d:who.map(id => save.decks[id]), u:setUps(save, who.map(id => save.decks[id]))});
    }
  }
  return {kind:'worth', suit, pair, rows, problems};
}
export const run = job => ({stage, campaign, power, party, worth})[job.kind](job);
