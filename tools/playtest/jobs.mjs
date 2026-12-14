// The three kinds of test a worker can run. Each returns plain numbers the report adds up.
import { gameData, recommended, seeded } from './engine.mjs';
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
    for(const [k, p] of Object.entries(f.plays)){ const q = plays[k] ??= {n:0, dmg:0, heal:0, cost:0}; for(const x in q) q[x] += p[x]; }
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
  const problems = [];
  for(const st of stages){
    const save = saveAt(SL, suit, st);
    // A court companion's card (v0.9): bring them along as the second companion.
    if(owner !== 'hero' && !save.decks[owner]){ SL.recruitTest(save, owner); save.party = [save.party[0], owner].filter(Boolean); }
    const deck = {...save.decks[owner]};
    // Make room: drop three cards, one from each of the three most common entries, never the card being measured.
    let drop = 3; while(drop) { const k = Object.keys(deck).filter(x => x !== card).sort((a, b) => deck[b] - deck[a])[0]; if(!--deck[k]) delete deck[k]; drop--; }
    if(card) deck[card] = (deck[card]||0) + 3;
    save.decks[owner] = deck;
    for(let i = 0; i < fights; i++){ const s = seed + st * 1e6 + i * 7919, f = await fight({save, stage:st, bot, seed:s, foeHp}); add(t, f); note(problems, f, {suit, stage:st, bot}); }
  }
  return {kind:'power', card, owner, suit, ...t, problems};
}
export const run = job => ({stage, campaign, power})[job.kind](job);
