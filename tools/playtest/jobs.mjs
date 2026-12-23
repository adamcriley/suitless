// The three kinds of test a worker can run. Each returns plain numbers the report adds up.
import { gameData, recommended, setUps, seeded, setTune } from './engine.mjs';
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
// A win's drop is a choice of two cards or shards (data.js rollOffer). Bots take the rarer card, like most players would.
export function takeBest(SL, s){ if(!s.offer) return; const best = s.offer.ids.reduce((a, k) => SL.RAR.indexOf(SL.CARDS[k].r) > SL.RAR.indexOf(SL.CARDS[a].r) ? k : a); SL.takeOffer(s, best); }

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
    save = JSON.parse(last.save); takeBest(SL, save);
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
// 6. Courts. A save like a real player's on arriving at stage n (1-20) of court c as their (step+1)th court: every stage before it won at a
// mixed grade, with its real rewards, packs bought with the shards, and skill points spent. Your own court is first, so it sets the hero's suit;
// the courts in between come in a random order. The party is two companions picked at random (a player with a plan does better than this),
// except that people like to try a new companion in their own court.
export function arrive(SL, c, step, n, rand, suit){
  const any = a => a[Math.floor(rand() * a.length)], mix = a => { a = [...a]; for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  suit ??= step ? any(SL.ORDER.filter(x => x !== c)) : c;
  SL.wipe(); const s = SL.newGame('boy', 'Bot', suit), grade = () => any(['S','A','A','B','B','C']);
  const buy = () => { while(s.shards >= SL.PACK_PRICE) SL.buyPack(s); };
  for(let i = 0; i < SL.DISCARD; i++) (SL.winRewards(s, i, grade()), takeBest(SL, s));
  buy();
  const before = step ? [suit, ...mix(SL.ORDER.filter(x => x !== c && x !== suit))].slice(0, step) : [];
  for(const x of before){ for(let i = 0; i < 20; i++) (SL.winRewards(s, SL.courtAt(x) + i, grade()), takeBest(SL, s));
    // --extras on: this player also won both dungeons of every court so far and bought its market's free card.
    if(process.env.EXTRAS) { for(const d of SL.DUNLIST.filter(d => d[0] === x)){ const k = SL.DUNGEONS[d].card; s.owned[k] = 1; s.dun.done[d] = 1; } s.shards = Math.max(s.shards, 250); SL.buyCourt(s, x, SL.FREEBIE[x]); }
    buy(); }
  for(let i = 0; i < n - 1; i++) (SL.winRewards(s, SL.courtAt(c) + i, grade()), takeBest(SL, s));
  buy(); s.at = SL.courtAt(c) + n - 1; s.courts[c] ??= 0;
  s.party = mix(s.recruits).slice(0, 2);
  // Skills: each point goes where it can, most often further down a branch already begun.
  for(const id of ['hero', ...s.party]){
    const t = {b:[0, 0, 0], cap:0}; if(id==='hero') Object.assign(t, {pick:[], suit2:null});
    let p = SL.skillPoints(s), go = Math.floor(rand() * 3);
    while(p-- > 0){ if(t.b[go] === 3){ if(!t.cap && rand() < .7){ t.cap = 1 + Math.floor(rand() * SL.ultsOf(id).length); continue; } const left = [0, 1, 2].filter(i => t.b[i] < 3); if(!left.length) break; go = any(left); } t.b[go]++; }
    if(id==='hero'){
      SL.SKILLS.hero.br.forEach((b, i) => b.sk.slice(0, t.b[i]).forEach(k => { if(Array.isArray(k.pick)){ const o = k.pick.filter(o => s.recruits.includes(o.from)); if(o.length) t.pick.push(any(o).id); } }));
      if(t.b[1] === 3){ t.suit2 = any(SL.ORDER.filter(x => x !== suit)); s.skills.hero = t; SL.giftSuit(s, t.suit2); }
    }
    s.skills[id] = t;
  }
  const save = clone(s);
  for(const id of ['hero', ...save.party]) save.decks[id] = recommended(save, id);
  return clone(save);
}
// Many players at one court stage, each with their own save. tune: try these difficulty numbers instead of the ones in courts.js.
async function court({c, step, n, bot, players, fights, seed, tune}){
  setTune(tune || null);
  const rand = seeded(seed + step * 31 + n * 1009), SL = gameData(rand), t = tally(), problems = [], runs = [];
  for(let p = 0; p < players; p++){
    const save = arrive(SL, c, step, n, rand), stage = SL.courtAt(c) + n;
    for(let i = 0; i < fights; i++){ const s = seed + n * 1e6 + p * 7919 + i * 104729, f = await fight({save, stage, bot, seed:s, draw:p % 20===0 && !i});
      add(t, f); if(f.result==='win') runs.push([f.rounds, f.dmg, f.falls]); for(const x of f.problems) problems.push({suit:save.hero.suit, stage, bot, seed:s, what:x}); if(f.result==='stuck') problems.push({suit:save.hero.suit, stage, bot, what:`The fight never ended (stopped at round ${f.rounds})`}); }
  }
  setTune(null);
  return {kind:'court', c, step, n, bot, ...t, problems, runs};
}
// 7. Dungeons (dungeons.js). A save like a real player's at the point where the dungeon opens (arrive), usually bringing the companion it's about, goes
// through a whole run: health carries over, and a boon is picked like a person would (heal when hurt, otherwise whatever is there).
// k: just one of the seven fights at full health instead (0-5 the fights on the way, 6 the boss), to keep them about as hard as each other.
async function dungeon({id, step, bot, players, seed, tune, k = null}){
  setTune(tune || null);
  const rand = seeded(seed + step * 31 + 7), SL = gameData(rand), D = SL.DUNGEONS[id], problems = [], t = {runs:0, wins:0, fell:[0, 0, 0], rounds:0, left:0, boons:{}, perDay:{}};
  for(let p = 0; p < players; p++){
    // The finale: every King beaten, so the last court is played to the end.
    let save = id === SL.FINALE ? arrive(SL, SL.ORDER[Math.floor(rand() * 4)], 3, 21, rand) : arrive(SL, D.court, step, D.opens + 1, rand);
    if(D.who && !save.party.includes(D.who) && rand() < .75){ save.party[1] = D.who; save.decks[D.who] = recommended(save, D.who); }
    save = clone(save); SL.dunStart(save, id); t.runs++;
    if(k != null) save.dun.run.path = [k, k], save.dun.run.at = k === 6 ? 2 : id === SL.FINALE && k === 5 ? 1 : 0;
    const got = [];
    for(;;){
      const at = save.dun.run.at, s = seed + p * 7919 + at * 104729, f = await fight({save, stage:'dungeon', bot, seed:s, draw:p % 15===0});
      t.rounds += f.rounds;
      for(const x of f.problems) problems.push({what:x, seed:s, stage:id + ' fight ' + (at + 1)}); if(f.result==='stuck') problems.push({what:'The fight never ended', seed:s, stage:id + ' fight ' + (at + 1)});
      if(f.result !== 'win'){ t.fell[at]++; break; }
      if(k != null){ t.wins++; const u = Object.values(JSON.parse(f.save).dun.run?.hp || {}); t.left += u.length ? u.reduce((a, x) => a + x.hp/x.max, 0)/u.length : f.heroHp; break; }
      save = JSON.parse(f.save);
      const r = save.dun.run; if(!r){ t.wins++; break; }
      const team = Object.values(r.hp), share = team.reduce((a, x) => a + x.hp/x.max, 0)/team.length, heal = r.offer.find(b => SL.BOONS[b].now), b = heal && share < .7 ? heal : r.offer[Math.floor(rand() * 2)];
      SL.takeBoon(save, b); got.push(b); save = clone(save);
    }
    for(const b of got){ const x = t.boons[b] ??= [0, 0]; x[0]++; x[1] += !save.dun.run; }
  }
  setTune(null);
  return {kind:'dungeon', id, step, bot, k, ...t, problems};
}
// 8. The daily challenge (data.js DAILY_RULES): many players who have just cleared court stage n play it again with one rule ('none': no rule),
// so each rule can be compared with the plain fight.
async function daily({c, n, rule, bot, players, seed}){
  const rand = seeded(seed + n * 1009), SL = gameData(rand), t = tally(), problems = [], stage = SL.courtAt(c) + n;
  for(let p = 0; p < players; p++){
    const save = arrive(SL, c, 0, n + 1, rand), s = seed + n * 1e6 + p * 7919, f = await fight({save, stage:rule==='none' ? stage : `daily/${rule}/${stage}`, bot, seed:s, draw:p % 10===0});
    add(t, f); for(const x of f.problems) problems.push({suit:save.hero.suit, stage:`${rule} on ${stage}`, bot, seed:s, what:x}); if(f.result==='stuck') problems.push({suit:save.hero.suit, stage:`${rule} on ${stage}`, bot, seed:s, what:`The fight never ended (stopped at round ${f.rounds})`});
  }
  return {kind:'daily', c, n, rule, bot, ...t, problems};
}
export const run = job => ({stage, campaign, power, party, worth, court, dungeon, daily})[job.kind](job);
