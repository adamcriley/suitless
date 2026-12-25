// Headless playtester: plays thousands of fights without a browser and writes a report of what looks wrong.
// No setup and no server needed. From the repo root:
//   node tools/playtest.mjs                    everything: all suits, all 20 stages, campaigns, card power (a few minutes)
//   node tools/playtest.mjs --quick            the same with fewer fights, for a fast check
//   node tools/playtest.mjs --only stages      one part only: stages, campaign, power or cards (cards = the list check, instant)
//   node tools/playtest.mjs --suits HS --stages 1-5 --fights 1000     narrow it down
//   node tools/playtest.mjs --replay S,20,careful,12345               print one fight move by move (the report gives these)
//   node tools/playtest.mjs --only parties                             party sweep: every hero suit with every pair of companions (court ones too),
//                                                                      Recommended build decks (--decks starter for starter decks), stages 14/16/18/20,
//                                                                      careful player; writes reports/parties.md (--court off: without the court card sets)
//   node tools/playtest.mjs --only power --cards redtide,encore        card power for just these cards
//   node tools/playtest.mjs --with rowan --only stages --stages 6-20   a court companion (lark, rowan) in place of the newest companion from stage 6
//   node tools/playtest.mjs --only parties --skills "vesper=3,0,3,1"    the same with skills: how far down each branch, then 1 for the capstone
//   node tools/playtest.mjs --only dungeons [--ids S1,H2]               the dungeons (dungeons.js): whole runs on the day each opens; writes reports/dungeons.md
//   node tools/playtest.mjs --only dungeontune [--ids S1]               finds the numbers in dungeons.js TUNE (about 10 minutes for all eight)
//   node tools/playtest.mjs --only worth                               what each card adds to a late party, for camp's Recommended build in the courts:
//                                                                      rewrites the WORTH list in camp.html (about 10 minutes; run after adding or changing cards)
//   node tools/playtest.mjs --only courts                              the four courts (courts.js) with realistic saves: every stage as your own court, and the big
//                                                                      fights as your 2nd, 3rd and 4th; writes reports/courts.md (--suits S: one court)
//   node tools/playtest.mjs --only tune --suits S                       finds the numbers in courts.js TUNE that give the win rates in AIM below, and writes them in
// The report goes to reports/playtest.md (open it in VS Code and press Ctrl+Shift+V for the formatted view).
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import { gameData, battleCards, battleUlts } from './playtest/engine.mjs';
import { fight, saveAt } from './playtest/fight.mjs';
import { audit } from './playtest/audit.mjs';
import { run } from './playtest/jobs.mjs';

const PLAYERS = ['casual','steady','careful'];
// What counts as a problem. Change these as the target difficulty becomes clearer.
const LIMITS = {
  steadyMin:15,    // in a campaign, a steady player should win a stage on the first try at least this often (%). Lowered from 30 in v0.9:
                   // stages 10-20 are tuned on the careful player (closest to real friends) and weaker players get the steady hand retry.
  steadyMax:97,    // above this nobody is in danger: too easy (the first stage is meant to be easy)
  suitGap:25,      // starting suits further apart than this on one stage feel unfair
  longFight:8,     // average rounds
  stuckTries:4     // campaign attempts on one stage
};
// The courts: how often the careful player should win at the first try, per stage. The sim's players take random companions and skills, so a player who
// builds a party with a plan does better than this; the steady hand is there for everyone else.
const AIM = [68,66,64,62,60,57, 50, 62,60,56,57,55,53, 45, 55,53,51,49,46, 38];
const EASE = 9;   // tuning looks at the careful and the steady player together, so no court is far harsher than another on weaker players; their average aims this far below AIM
const share = t => Math.round(t.wins/t.fights*100);
// The dungeons (dungeons.js). How often a run should be won at the first try, averaged over the careful and the steady player, and how often each of
// the six fights on the way should be won alone at full health, so the two that are drawn matter less than how you play them.
const DUNAIM = {1:40, 2:33, J:35}, aimOf = id => DUNAIM[id[0]==='J' ? 'J' : id[1]], WAYAIM = 91;   // J: the finale

if(!isMainThread) parentPort.on('message', async job => parentPort.postMessage(await run(job)));
else await main();

async function runAll(jobs, label){
  const out = [], queue = [...jobs]; let done = 0;
  const workers = Array.from({length:Math.max(1, Math.min(os.cpus().length - 1, jobs.length))}, () => new Worker(new URL(import.meta.url)));
  await Promise.all(workers.map(w => new Promise((ok, fail) => {
    const next = () => { const j = queue.shift(); if(j) w.postMessage(j); else { w.terminate(); ok(); } };
    w.on('message', r => { out.push(r); done++; if(process.stdout.isTTY) process.stdout.write(`\r${label}: ${done}/${jobs.length}   `); next(); }); w.on('error', fail); next();
  })));
  console.log(`${process.stdout.isTTY ? '\n' : ''}${label} done.`); return out;
}

async function main(){
  const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; }, has = n => process.argv.includes('--' + n);
  if(has('lark')) process.env.WITH = 'lark';   // --lark is short for --with lark
  if(has('with')) process.env.WITH = arg('with');   // --with rowan: that court companion (v0.9 test) replaces the newest companion from stage 6
  if(has('replay')) return replay(arg('replay'));
  const quick = has('quick'), only = arg('only'), want = k => !only || only===k;
  const suits = [...arg('suits', 'HDCS').toUpperCase()], [from, to = from] = arg('stages', '1-20').split('-').map(Number), seed = +arg('seed', 1);
  if(has('decks')) process.env.DECKS = arg('decks');   // --decks starter: the party sweep keeps starter decks instead of Recommended build
  if(arg('extras')==='on') process.env.EXTRAS = '1';   // --extras on: court players arrive with every dungeon won and every free card bought in the courts before
  if(has('court')) process.env.COURT = arg('court');   // --court off: the party sweep leaves the court card sets out
  if(has('skills')) process.env.SKILLS = arg('skills');   // --skills "vesper=3,0,3,1": the party sweep gives these characters these skills
  if(only==='parties') return parties({quick, seed:+arg('seed', 1), fights:+arg('fights', quick ? 15 : 40)});
  if(only==='courts') return courts({suits, seed, players:+arg('fights', quick ? 60 : 240)});
  if(only==='tune') return tune({suits, seed, players:+arg('fights', quick ? 80 : 240)});
  if(only==='dungeons') return dungeons({ids:arg('ids'), seed, players:+arg('fights', quick ? 60 : 200)});
  if(only==='dungeontune') return dungeonTune({ids:arg('ids'), seed, players:+arg('fights', quick ? 60 : 160)});
  if(only==='daily') return daily({suits, seed, players:+arg('fights', quick ? 12 : 40), only:arg('rules')});
  if(only==='worth') return worth({seed:+arg('seed', 1), fights:+arg('fights', quick ? 20 : 200)});
  if(only && !['stages','campaign','power','cards'].includes(only) || suits.some(s => !'HDCS'.includes(s)) || !(from >= 1 && to <= 20 && from <= to)){ console.log('Check the options: --only stages|campaign|power|cards, --suits from HDCS, --stages between 1-20.'); process.exitCode = 1; return; }
  const fights = +arg('fights', quick ? 40 : 200), runs = quick ? 4 : 20, powerFights = quick ? 25 : 100;
  const SL = gameData(), C = battleCards(), cards = audit(SL, C, battleUlts()), began = Date.now();
  const stages = [], campaigns = [], power = [];

  if(want('stages')){
    const jobs = []; for(const suit of suits) for(let stage = from; stage <= to; stage++) for(const bot of PLAYERS) jobs.push({kind:'stage', suit, stage, bot, fights, seed:seed + stage * 1e6});
    stages.push(...await runAll(jobs, 'Stages'));
  }
  if(want('campaign')){
    const jobs = []; for(const suit of suits) for(const bot of PLAYERS) for(let i = 0; i < runs; i++) jobs.push({kind:'campaign', suit, bot, seed:seed + i * 1e5 + 17});
    campaigns.push(...await runAll(jobs, 'Campaigns'));
  }
  if(want('power')){
    const base = {kind:'power', stages:[8, 14, 18, 20], bot:'steady', fights:powerFights, seed, foeHp:1.25}, jobs = [];
    // Each card is tested by the character who uses it; Suitless cards by a Spades hero. Companions are tested from a fight where they are in the party.
    for(const [k, c] of Object.entries(SL.CARDS)){
      if(c.enemy || (has('cards') && !arg('cards').split(',').includes(k))) continue;   // --cards a,b: only these in the card power test
      const hero = c.hero || c.s==='X', owner = hero ? 'hero' : c.own || SL.BYSUIT[c.s];
      jobs.push({...base, card:k, owner, suit:c.s==='X' ? 'S' : c.hero ? c.s : SL.PARTNER[c.s]});
    }
    const bases = new Map(jobs.map(j => [j.suit + j.owner, {...base, card:null, owner:j.owner, suit:j.suit}]));
    power.push(...await runAll([...bases.values(), ...jobs], 'Card power'));
  }
  const R = report({SL, C, cards, stages, campaigns, power, fights, runs, powerFights, suits, from, to, secs:Math.round((Date.now() - began)/1000)});
  mkdirSync(new URL('../reports/', import.meta.url), {recursive:true});
  writeFileSync(new URL('../reports/playtest.md', import.meta.url), R.md);
  console.log('\n' + R.brief + '\n\nFull report: reports/playtest.md');
  if(R.broken) process.exitCode = 1;
}

// ---------- the courts ----------
async function tune({suits, seed, players}){
  const file = new URL('../courts.js', import.meta.url);
  let src = readFileSync(file, 'utf8');
  const SL = gameData(), now = {}; { const m = {window:{}}; new Function('window', src).call(null, m.window); Object.assign(now, JSON.parse(JSON.stringify(m.window.COURTS.TUNE))); }
  for(const c of suits){
    const T = now[c];
    // 1. Enemy health and bite on each stage, as a first court. Each pass nudges health towards the win rate in AIM; a fight that drags
    //    gets a harder bite and less health, one that's over too soon the other way round. All 20 stages at once.
    let hp = [...T.hp], bite = [...T.bite]; const tail = hp.map(() => []), GO = 8, BOTH = ['careful','steady'];
    const both = rs => Object.values(rs.reduce((m, r) => { const x = m[r.step + '-' + r.n] ??= {step:r.step, n:r.n, fights:0, wins:0, rounds:0}; x.fights += r.fights; x.wins += r.wins; x.rounds += r.rounds; return m; }, {}));
    for(let go = 0; go < GO; go++){
      const res = both(await runAll(BOTH.flatMap(bot => hp.map((_, i) => ({kind:'court', c, step:0, n:i + 1, bot, players:Math.ceil(players/2), fights:1, seed:seed + go * 77, tune:{[c]:{...T, hp, bite}}}))), `${SL.SUITS[c].n}, health, pass ${go + 1} of ${GO}`));
      hp = [...hp]; bite = [...bite];
      for(const r of res){ const i = r.n - 1, long = r.rounds/r.fights, big = [7,14,20].includes(r.n);
        hp[i] = Math.min(5, Math.max(.7, hp[i] * Math.exp((share(r) - AIM[i] + EASE)/100 * (2.2 - go * .2))));
        if(go < GO - 3){ if((long > (big ? 6 : 5.2) || hp[i] > 3.6) && bite[i] < (i < 7 ? 2 : 3)){ bite[i]++; hp[i] *= .78; } else if(long < (big ? 4 : 3.4) && bite[i]){ bite[i]--; hp[i] *= 1.25; } }
        else tail[i].push(hp[i]); }
    }
    T.hp = tail.map(t => Math.round(t.reduce((a, b) => a + b)/t.length * 20)/20); T.bite = bite;
    // 2. How much tougher it is as a 2nd, 3rd and 4th court.
    const key = [4, 7, 10, 13, 14, 18, 19, 20]; let step = [1, 1.1, 1.1, 1.25]; const last = [[], [], [], []];
    for(let go = 0; go < 6; go++){
      const res = both(await runAll([1, 2, 3].flatMap(k => key.flatMap(n => BOTH.map(bot => ({kind:'court', c, step:k, n, bot, players:Math.round(players * .35), fights:1, seed:seed + go * 91, tune:{[c]:{...T, step}}})))), `${SL.SUITS[c].n}, later visits, pass ${go + 1} of 6`));
      step = [...step];
      for(const k of [1, 2, 3]){ const gap = res.filter(r => r.step===k).reduce((x, r) => x + share(r) - AIM[r.n - 1] + EASE, 0)/key.length; step[k] = Math.min(4, Math.max(.7, step[k] * Math.exp(gap/100 * (2.2 - go * .25)))); if(go > 2) last[k].push(step[k]); }
    }
    T.step = [1, ...[1, 2, 3].map(k => Math.round(last[k].reduce((a, b) => a + b)/last[k].length * 20)/20)];
    for(const k of [1, 2, 3]) T.step[k] = Math.max(T.step[k], T.fierce[k] > T.fierce[k - 1] ? 1 : T.step[k - 1] + (k > 1 ? .05 : 0));   // never easier than the visit before
    // 3. Grades: an S for about a quarter of wins. Free rounds: what a quick win takes; the damage number then sets the share.
    const res = await runAll(T.hp.map((_, i) => ({kind:'court', c, step:0, n:i + 1, bot:'careful', players:players * 2, fights:1, seed:seed + 5000, tune:{[c]:T}})), `${SL.SUITS[c].n}, grades`);
    for(const r of res){ const rounds = r.runs.map(x => x[0]).sort((x, y) => x - y), free = rounds[Math.floor(rounds.length * .35)] || 4; T.rounds[r.n - 1] = free;
      let best = 3, gap = 9; for(let d = 1; d <= 9; d += .5){ const S = r.runs.filter(([ro, dm, f]) => 100 - f * 25 - Math.max(0, ro - free) * 6 - Math.floor(dm/d) >= 90).length/(r.runs.length || 1); if(Math.abs(S - .25) < gap){ gap = Math.abs(S - .25); best = d; } }
      T.dmg[r.n - 1] = best; }
    src = readFileSync(file, 'utf8').replace(new RegExp(` ${c}:\\{hp:.*`), ` ${c}:{hp:[${T.hp}], bite:[${T.bite}], step:[${T.step}], fierce:[${T.fierce}], rounds:[${T.rounds}], dmg:[${T.dmg}]},`);
    writeFileSync(file, src); console.log(`${SL.SUITS[c].n}: hp ${T.hp}\n  bite ${T.bite}\n  step ${T.step}\n  rounds ${T.rounds}\n  dmg ${T.dmg}`);
  }
}
async function courts({suits, seed, players}){
  const SL = gameData(), jobs = [], key = [1, 4, 7, 10, 14, 17, 20], began = Date.now();
  for(const c of suits) for(let step = 0; step < 4; step++) for(let n = 1; n <= 20; n++) if(!step || key.includes(n)) for(const bot of step ? ['careful'] : ['steady','careful']) jobs.push({kind:'court', c, step, n, bot, players, fights:1, seed});
  const res = await runAll(jobs, 'Courts'), at = (c, step, n, bot) => res.find(r => r.c===c && r.step===step && r.n===n && r.bot===bot), md = ['# The courts', '', `${new Date().toISOString().slice(0, 10)} · ${players} players per box, each with their own save · ${Math.round((Date.now() - began)/1000)}s`, '',
    'Share of fights won at the first try, %. Every pretend player arrives with real rewards from the stages before, two random companions, random skills and camp’s Recommended build. A real player who picks a party with a plan should do better.', ''];
  for(const c of suits){
    const C = SL.COURTS[c]; md.push(`## ${C.name} (${SL.SUITS[c].n})`, '', '| Stage | Steady, 1st court | Careful, 1st | 2nd | 3rd | 4th | Rounds | Grades |', '|---|---|---|---|---|---|---|---|');
    for(let n = 1; n <= 20; n++){ const a = at(c, 0, n, 'careful'), g = a.grades, w = a.wins || 1; md.push(`| ${n}. ${C.stages[n - 1].n} | ${share(at(c, 0, n, 'steady'))} | ${share(a)} | ${[1, 2, 3].map(k => key.includes(n) ? share(at(c, k, n, 'careful')) : '').join(' | ')} | ${(a.rounds/a.fights).toFixed(1)} | ${['S','A','B','C','D'].filter(k => g[k]).map(k => `${k} ${Math.round(g[k]/w*100)}%`).join(', ')} |`); }
    md.push('');
  }
  const probs = res.flatMap(r => r.problems), kinds = [...new Set(probs.map(p => p.what.replace(/\d+/g, '#')))];
  if(probs.length) md.push('## Problems', '', ...kinds.slice(0, 30).map(k => { const p = probs.find(p => p.what.replace(/\d+/g, '#')===k); return `- ${p.what} (${p.suit} hero, stage ${p.stage}, seed ${p.seed})`; }));
  mkdirSync(new URL('../reports/', import.meta.url), {recursive:true}); writeFileSync(new URL('../reports/courts.md', import.meta.url), md.join('\n'));
  console.log(md.join('\n')); if(probs.length) process.exitCode = 1;
}

// The daily challenge: each rule against the same fight without it, on court stages a player has just cleared (reports/daily.md).
async function daily({suits, seed, players, only}){
  const SL = gameData(), began = Date.now(), N = [6, 12, 18], rules = ['none', ...SL.DAILY_RULES.map(r => r.k).filter(k => !only || only.split(',').includes(k))], BOTH = ['steady','careful'];
  const jobs = suits.flatMap(c => N.flatMap(n => rules.flatMap(rule => BOTH.map(bot => ({kind:'daily', c, n, rule, bot, players, seed})))));
  const res = await runAll(jobs, 'Daily'), sum = f => { const q = res.filter(f), x = q.reduce((a, r) => (a.f += r.fights, a.w += r.wins, a.r += r.rounds, a), {f:0, w:0, r:0}); return {pc:Math.round(x.w/x.f*100), rounds:(x.r/x.f).toFixed(1)}; };
  const base = {}; for(const bot of BOTH) base[bot] = sum(r => r.rule==='none' && r.bot===bot);
  const md = ['# The daily challenge', '', `${new Date().toISOString().slice(0, 10)} · ${players} players per box, courts ${suits.join('')}, stages ${N.join(', ')} · ${Math.round((Date.now() - began)/1000)}s`, '',
    'Share of fights won, %, by players who have just cleared that court stage and play it again with the rule. “Change” is against the same fights with no rule (careful and steady together).', '',
    '| Rule | Steady | Careful | Change | Rounds | ' + N.map(n => `Stage ${n}`).join(' | ') + ' |', '|---|---|---|---|---|' + N.map(() => '---|').join('')];
  for(const rule of rules){ const s = sum(r => r.rule===rule && r.bot==='steady'), k = sum(r => r.rule===rule && r.bot==='careful'), ch = Math.round((s.pc + k.pc - base.steady.pc - base.careful.pc)/2);
    md.push(`| ${rule==='none' ? '(no rule)' : SL.DAILY_RULES.find(x => x.k===rule).n} | ${s.pc} | ${k.pc} | ${rule==='none' ? '' : (ch > 0 ? '+' : '') + ch} | ${sum(r => r.rule===rule).rounds} | ${N.map(n => sum(r => r.rule===rule && r.n===n).pc).join(' | ')} |`); }
  const probs = res.flatMap(r => r.problems), kinds = [...new Set(probs.map(p => p.what.replace(/\d+/g, '#')))];
  if(probs.length) md.push('', '## Problems', '', ...kinds.slice(0, 30).map(k => { const p = probs.find(p => p.what.replace(/\d+/g, '#')===k); return `- ${p.what} (${p.suit} hero, ${p.stage}, seed ${p.seed}, ${p.bot})`; }));
  mkdirSync(new URL('../reports/', import.meta.url), {recursive:true}); writeFileSync(new URL('../reports/daily.md', import.meta.url), md.join('\n'));
  console.log(md.join('\n')); if(probs.length) process.exitCode = 1;
}

// The dungeons: dungeonTune finds the numbers in TUNE, dungeons reports.
async function dungeonList(ids){ const SL = gameData(); return {SL, L:ids ? ids.split(',') : SL.DUNLIST}; }
async function dungeonTune({ids, seed, players}){
  const file = new URL('../dungeons.js', import.meta.url), {L} = await dungeonList(ids), m = {window:{}}; new Function('window', readFileSync(file, 'utf8')).call(null, m.window);
  const T = JSON.parse(JSON.stringify(m.window.DUNGEONS.TUNE)), BOTH = ['careful','steady'], cut = v => Math.min(4.5, Math.max(.6, v)), mean = a => a.reduce((x, y) => x + y, 0)/a.length, tail = {};
  // 1. The six fights on the way, each alone.
  for(let go = 0; go < 7; go++){
    const tune = JSON.parse(JSON.stringify(T)), res = await runAll(L.flatMap(id => [0, 1, 2, 3, 4, 5].flatMap(k => BOTH.map(bot => ({kind:'dungeon', id, step:0, bot, k, players:Math.ceil(players/2), seed:seed + go * 77, tune})))), `Fights on the way, pass ${go + 1} of 7`);
    for(const id of L) for(let k = 0; k < 6; k++){ const q = res.filter(r => r.id===id && r.k===k), w = mean(q.map(r => r.wins/r.runs))*100, long = mean(q.map(r => r.rounds/r.runs));
      T[id].hp[k] = cut(T[id].hp[k] * Math.exp((w - WAYAIM)/100 * (2.6 - go * .25)));
      if(go < 4){ if((long > 4.6 || T[id].hp[k] > 3.2) && T[id].bite[k] < 3){ T[id].bite[k]++; T[id].hp[k] *= .82; } else if(long < 2.6 && T[id].bite[k]){ T[id].bite[k]--; T[id].hp[k] *= 1.2; } } else (tail[id + k] ??= []).push(T[id].hp[k]); }
  }
  for(const id of L) for(let k = 0; k < 6; k++) T[id].hp[k] = Math.round(mean(tail[id + k]) * 20)/20;
  // 2. The boss, inside whole runs.
  for(let go = 0; go < 8; go++){
    const tune = JSON.parse(JSON.stringify(T)), res = await runAll(L.flatMap(id => BOTH.flatMap(bot => [0, 1].map(h => ({kind:'dungeon', id, step:0, bot, players, seed:seed + go * 91 + h * 13, tune})))), `Whole runs, pass ${go + 1} of 8`);
    for(const id of L){ const q = res.filter(r => r.id===id), w = mean(q.map(r => r.wins/r.runs))*100; T[id].hp[6] = cut(T[id].hp[6] * Math.exp((w - aimOf(id))/100 * (3 - go * .25))); if(go > 3) (tail[id + 6] ??= []).push(T[id].hp[6]);
      console.log(id, Math.round(w) + '%', 'lost at', [0, 1, 2].map(i => q.reduce((a, r) => a + r.fell[i], 0)).join('/'), 'boss hp', T[id].hp[6].toFixed(2)); }
  }
  let src = readFileSync(file, 'utf8');
  for(const id of L){ T[id].hp[6] = Math.round(mean(tail[id + 6]) * 20)/20; src = src.replace(new RegExp(` ${id}:\\{hp:.*`), ` ${id}:{hp:[${T[id].hp}], bite:[${T[id].bite}]},`); console.log(id, JSON.stringify(T[id])); }
  writeFileSync(file, src);
}
async function dungeons({ids, seed, players}){
  const {SL, L} = await dungeonList(ids), began = Date.now(), jobs = [];
  for(const id of L){ for(const bot of ['careful','steady']){ jobs.push({kind:'dungeon', id, step:0, bot, players, seed}); for(let k = 0; k < 7; k++) jobs.push({kind:'dungeon', id, step:0, bot, k, players:Math.ceil(players/2), seed:seed + 500}); } for(const step of [1, 2, 3]) jobs.push({kind:'dungeon', id, step, bot:'careful', players, seed}); }
  const res = await runAll(jobs, 'Dungeons'), at = (id, step, bot, k = null) => res.find(r => r.id===id && r.step===step && r.bot===bot && r.k===k), pc = r => Math.round(r.wins/r.runs*100);
  const md = ['# The dungeons', '', `${new Date().toISOString().slice(0, 10)} · ${players} runs per box, each with their own save · ${Math.round((Date.now() - began)/1000)}s`, '', 'Share of whole runs won at the first try, %, on the day the dungeon opens. “Lost at” is which fight the careful player’s lost runs ended in.', '',
    '| Dungeon | Boss | Careful | Steady | 2nd court | 3rd | 4th | Lost at 1 / 2 / 3 | Rounds a run |', '|---|---|---|---|---|---|---|---|---|',
    ...L.map(id => { const a = at(id, 0, 'careful'); return `| ${SL.DUNGEONS[id].n} | ${SL.DUNGEONS[id].boss.n} | ${pc(a)} | ${pc(at(id, 0, 'steady'))} | ${[1, 2, 3].map(s => pc(at(id, s, 'careful'))).join(' | ')} | ${a.fell.join(' / ')} | ${(a.rounds/a.runs).toFixed(1)} |`; }), '',
    '## Each fight alone, at full health (careful / steady)', '', '| Dungeon | 1 | 2 | 3 | 4 | 5 | 6 | Boss |', '|---|---|---|---|---|---|---|---|', ...L.map(id => `| ${SL.DUNGEONS[id].n} | ${[0, 1, 2, 3, 4, 5, 6].map(k => `${pc(at(id, 0, 'careful', k))} / ${pc(at(id, 0, 'steady', k))}`).join(' | ')} |`), '',
    '## Boons', '', 'How often a run with each boon was won, %. Heals are picked when the party is hurt, so they look worse than they are.', ''];
  const B = {}; for(const r of res.filter(r => r.k==null)) for(const [b, [n, w]] of Object.entries(r.boons)){ const x = B[b] ??= [0, 0]; x[0] += n; x[1] += w; }
  md.push(...Object.entries(B).sort((a, b) => b[1][1]/b[1][0] - a[1][1]/a[1][0]).map(([b, [n, w]]) => `- ${SL.BOONS[b].n}: ${Math.round(w/n*100)} (${n} times)`), '');
  const probs = res.flatMap(r => r.problems), kinds = [...new Set(probs.map(p => p.what.replace(/\d+/g, '#')))];
  if(probs.length) md.push('## Problems', '', ...kinds.slice(0, 30).map(k => { const p = probs.find(p => p.what.replace(/\d+/g, '#')===k); return `- ${p.what} (${p.stage}, seed ${p.seed})`; }));
  mkdirSync(new URL('../reports/', import.meta.url), {recursive:true}); writeFileSync(new URL('../reports/dungeons.md', import.meta.url), md.join('\n'));
  console.log(md.join('\n')); if(probs.length) process.exitCode = 1;
}

// Card worth: plays every party with part-random decks, then solves for how many points of win rate one copy of each card adds
// ([alone, extra when the party sets it up]). Each party and stage is compared only with itself, so strong parties don't flatter their cards.
async function worth({seed, fights}){
  const SL = gameData(), ids = Object.keys(SL.COMPANIONS), jobs = [];
  for(const suit of 'HDCS') for(let a = 0; a < ids.length; a++) for(let b = a + 1; b < ids.length; b++) jobs.push({kind:'worth', suit, pair:[ids[a], ids[b]], stages:[14, 16, 18, 20], fights, seed:seed * 1e7 + jobs.length * 1e4});
  const res = await runAll(jobs, 'Worth'), cards = [...new Set(res.flatMap(r => r.rows.flatMap(x => Object.keys(x.u))))].sort(), N = cards.length * 2, at = Object.fromEntries(cards.map((k, i) => [k, i]));
  const A = Array.from({length:N}, () => new Float64Array(N)), y = new Float64Array(N), seen = new Float64Array(N); let total = 0;
  for(const r of res) for(const st of [14, 16, 18, 20]){
    const rows = r.rows.filter(x => x.st===st), X = rows.map(x => { const v = new Float64Array(N); for(const d of x.d) for(const k in d){ v[at[k]] += d[k]; v[at[k] + cards.length] += d[k] * x.u[k]; } return v; });
    const m = new Float64Array(N), w = rows.reduce((a, x) => a + x.w, 0)/rows.length; for(const v of X) for(let i = 0; i < N; i++) m[i] += v[i]/X.length;
    X.forEach((v, n) => { total++; const nz = []; for(let i = 0; i < N; i++){ v[i] -= m[i]; if(v[i]) nz.push(i); } for(const i of nz){ y[i] += v[i] * (rows[n].w - w); seen[i] += v[i] * v[i]; for(const j of nz) A[i][j] += v[i] * v[j]; } });
  }
  for(let i = 0; i < N; i++) A[i][i] += i < cards.length ? 60 : 150;   // a pull towards 0, stronger for the extra part, so thin evidence stays small
  for(let i = 0; i < N; i++){ for(let j = i + 1; j < N; j++){ const f = A[j][i]/A[i][i]; if(f){ for(let k = i; k < N; k++) A[j][k] -= f * A[i][k]; y[j] -= f * y[i]; } } }
  const b = new Float64Array(N); for(let i = N - 1; i >= 0; i--){ let s = y[i]; for(let j = i + 1; j < N; j++) s -= A[i][j] * b[j]; b[i] = s/A[i][i]; }
  const r1 = v => Math.round(v * 1000)/10, fresh = cards.map(k => [k, r1(b[at[k]]), r1(b[at[k] + cards.length])]);
  const file = new URL('../camp.html', import.meta.url), src = readFileSync(file, 'utf8');
  // Averaged with the last run, so luck evens out run by run; --fresh starts again (after big card changes).
  const was = Object.fromEntries([...(src.match(/const WORTH=\{(.*?)\};/)?.[1] || '').matchAll(/(\w+):\[([^,]+),([^\]]+)\]/g)].map(m => [m[1], [+m[2], +m[3]]]));
  const out = fresh.map(([k, v, s]) => was[k] && !process.argv.includes('--fresh') ? [k, Math.round((v + was[k][0]) * 5)/10, Math.round((s + was[k][1]) * 5)/10] : [k, v, s]), line = `const WORTH={${out.map(([k, v, s]) => `${k}:[${v},${s}]`).join(',')}};`;
  if(!/const WORTH=\{.*?\};/.test(src)) throw new Error('Tester setup: the WORTH list is missing from camp.html.');
  writeFileSync(file, src.replace(/const WORTH=\{.*?\};/, () => line));
  const probs = res.flatMap(r => r.problems);
  console.log(`${total} fights, ${probs.length} problems${probs.length ? ' (' + [...new Set(probs.map(p => p.what))].slice(0, 5).join('; ') + ')' : ''}. WORTH rewritten in camp.html.\n` + out.sort((a, b) => b[1] + b[2]/2 - a[1] - a[2]/2).map(([k, v, s]) => `${SL.CARDS[k].n.padEnd(22)} ${SL.CARDS[k].c}  ${v}  ${s}`).join('\n'));
}
// Party sweep (v0.9): which parties are strongest late in the game, and does each court companion have a party that keeps up?
// A court companion is judged by their best party, not by an average: players in the courts pick parties that suit their plan.
async function parties({quick, seed, fights}){
  const SL = gameData(), ids = Object.keys(SL.COMPANIONS), stages = [14, 16, 18, 20], began = Date.now(), jobs = [];
  for(const suit of 'HDCS') for(let a = 0; a < ids.length; a++) for(let b = a + 1; b < ids.length; b++)
    jobs.push({kind:'party', suit, pair:[ids[a], ids[b]], stages, bot:'careful', fights, seed});
  const res = await runAll(jobs, 'Parties');
  const pct = (w, n) => Math.round(100 * w / n), name = id => SL.COMPANIONS[id].n, court = id => !!SL.COMPANIONS[id].court;
  const rows = res.map(r => { const w = stages.reduce((a, st) => a + r.per[st].wins, 0), n = stages.reduce((a, st) => a + r.per[st].fights, 0);
    return {...r, win:pct(w, n), by:stages.map(st => pct(r.per[st].wins, r.per[st].fights)), label:`${SL.SUITS[r.suit].n} hero + ${r.pair.map(name).join(' + ')}`}; })
    .sort((a, b) => b.win - a.win);
  const top = rows.slice(0, 10), line = r => `| ${r.label} | ${r.by.join(' | ')} | **${r.win}** |`;
  const head = `| Party | ${stages.map(s => 'Stage ' + s).join(' | ')} | All |\n|---|${stages.map(() => '---|').join('')}---|`;
  const discardOnly = rows.filter(r => !r.pair.some(court));
  const md = [`# Party sweep`, ``, `${new Date().toISOString().slice(0, 10)} · ${rows.length} parties · careful player · ${fights} fights per stage per party · ${Math.round((Date.now() - began)/1000)}s`, ``,
    `Every hero suit with every pair of companions. Each save has every card and every companion; decks are ${process.env.DECKS==='starter' ? 'the starter decks' : 'the Recommended build for that fight'}. First-try wins, %. Expect about ±${quick ? 12 : 7} points of luck on one stage, less on "All".`, ``,
    `## Strongest 10 parties`, ``, head, ...top.map(line), ``,
    `## Each companion at their best`, ``,
    `"Best" is their strongest party; "vs best Discard-only" compares that with the strongest party of the same hero suit using only Discard companions (Maren, Ash, Brannoc, Vesper). A court companion keeps up if their best party is within about 5 points.`, ``,
    `| Companion | Hero | Best party | Best | Middle of their parties | vs best Discard-only |`, `|---|---|---|---|---|---|`,
    ...ids.flatMap(id => 'HDCS'.split('').map(suit => {
      const mine = rows.filter(r => r.suit===suit && r.pair.includes(id)), best = mine[0], mid = mine[Math.floor(mine.length/2)].win;
      const base = discardOnly.filter(r => r.suit===suit && !r.pair.includes(id))[0], d = best.win - base.win;
      return `| ${name(id)}${court(id) ? ' (court)' : ''} | ${SL.SUITS[suit].n} | ${best.pair.filter(x => x!==id).map(name).join('')} | ${best.win} | ${mid} | ${d >= 0 ? '+' : ''}${d} |`;
    })), ``,
    `## In the strongest 10`, ``, ...ids.map(id => `- ${name(id)}${court(id) ? ' (court)' : ''}: ${top.filter(r => r.pair.includes(id)).length}`), ``,
    `## Every party`, ``, head, ...rows.map(line), ``];
  const probs = res.flatMap(r => r.problems);
  if(probs.length) md.push(`## Problems`, ``, ...[...new Set(probs.map(p => `- ${p.what} (${SL.SUITS[p.suit].n} hero, stage ${p.stage}${p.seed ? `, seed ${p.seed}` : ''})`))].slice(0, 30), ``);
  mkdirSync(new URL('../reports/', import.meta.url), {recursive:true});
  writeFileSync(new URL('../reports/parties.md', import.meta.url), md.join('\n'));
  console.log(`\nStrongest: ${top.slice(0, 3).map(r => `${r.label} ${r.win}%`).join(' · ')}\n${probs.length} problems.\n\nFull report: reports/parties.md`);
}

async function replay(spec){
  const [suit, stage, bot, seed] = spec.split(','), SL = gameData();
  const f = await fight({save:saveAt(SL, suit.toUpperCase(), +stage), stage:+stage, bot, seed:+seed, draw:true, keepLog:true});
  console.log(f.log.join('\n')); console.log(`\nResult: ${f.result}, round ${f.rounds}${f.grade ? ', grade ' + f.grade : ''}`); if(f.problems.length) console.log('Problems:\n- ' + f.problems.join('\n- '));
}

function report({SL, C, cards, stages, campaigns, power, fights, runs, powerFights, suits, from, to, secs}){
  const md = [], broken = [], hard = [], feel = [], look = [];
  const pc = t => Math.round(t.wins/t.fights*100), avg = a => a.reduce((x, y) => x + y, 0)/(a.length||1), suitName = s => SL.SUITS[s].n, nm = k => SL.CARDS[k]?.n || k;
  const at = (suit, stage, bot) => stages.find(x => x.suit===suit && x.stage===stage && x.bot===bot);

  // Broken things, grouped so one bug isn't listed a thousand times.
  const groups = {};
  for(const p of [...stages, ...campaigns, ...power].flatMap(x => x.problems)){ const g = groups[p.what.replace(/\b[ABC]\b has|\d+/g, m => /\d/.test(m) ? '#' : m)] ??= {n:0, ex:p}; g.n++; if(!p.campaign && p.seed && (g.ex.campaign || !g.ex.seed)) g.ex = p; }
  for(const g of Object.values(groups)){ const e = g.ex; broken.push(`${e.what}. Seen ${g.n}×, e.g. ${suitName(e.suit)} hero, stage ${e.stage}.${e.seed && !e.campaign ? ` Replay: \`node tools/playtest.mjs --replay ${e.suit},${e.stage},${e.bot},${e.seed}\`` : ''}`); }
  broken.push(...cards.text);
  broken.push(...saveCheck(SL));

  if(stages.length) for(let st = from; st <= to; st++){
    const name = `Stage ${st}, ${SL.STAGES[st-1].n}`, ca = suits.map(s => [s, at(s, st, 'steady')]);
    const v = ca.map(([, t]) => pc(t)); if(Math.max(...v) - Math.min(...v) > LIMITS.suitGap) feel.push(`${name}: starting suits are uneven (steady ${ca.map(([s, t]) => `${suitName(s)} ${pc(t)}%`).join(', ')}).`);
    const r = avg(ca.map(([, t]) => t.rounds/t.fights)); if(r > LIMITS.longFight) feel.push(`${name}: fights drag (${r.toFixed(1)} rounds on average).`);
  }
  const first = (bot, st) => { const t = campaigns.filter(c => c.bot===bot).map(c => c.steps[st-1]?.tries).filter(Boolean); return t.length ? Math.round(t.filter(n => n===1).length/t.length*100) : null; };
  if(campaigns.length) for(let st = 2; st <= 20; st++){ const p = first('steady', st), name = `Stage ${st}, ${SL.STAGES[st-1].n}`; if(p==null) continue; if(p < LIMITS.steadyMin) hard.push(`${name}: steady players win only ${p}% of first tries.`); if(p > LIMITS.steadyMax) feel.push(`${name}: too easy, steady players win ${p}% of first tries.`); }
  for(const bot of ['steady','careful']){
    const cs = campaigns.filter(c => c.bot===bot); if(!cs.length) continue;
    const quit = cs.filter(c => !c.finished); if(quit.length) hard.push(`${quit.length} of ${cs.length} ${bot} campaigns gave up after 12 tries, at stage ${[...new Set(quit.map(c => c.steps.at(-1).stage))].sort((a, b) => a - b).join(', ')}.`);
    for(let st = 1; st <= 20; st++){ const t = cs.map(c => c.steps[st-1]?.tries).filter(Boolean); if(avg(t) >= LIMITS.stuckTries) hard.push(`${bot==='steady' ? 'Steady' : 'Careful'} campaigns need ${avg(t).toFixed(1)} tries on stage ${st}, ${SL.STAGES[st-1].n}.`); }
  }
  for(const [a, b] of cards.twins) look.push(`**${a.n}** and **${b.n}** do exactly the same thing for the same cost.`);
  for(const u of cards.upgrades.filter(u => u.backwards)) look.push(`**${u.hi.n}** (${u.hi.r}, ${u.hi.c} energy) beats **${u.lo.n}** (${u.lo.r}, ${u.lo.c} energy) even though it is the more common card.`);
  for(const u of cards.upgrades.filter(u => u.sameRarity)) look.push(`**${u.hi.n}** is a straight upgrade on **${u.lo.n}** at the same rarity (${u.hi.r}).`);
  const brief = [`${broken.length ? broken.length + ' BROKEN' : 'Nothing broken'} · ${hard.length} too hard · ${feel.length} balance notes · ${look.length} cards that make another pointless (${secs}s)`, ...[...broken.map(x => 'BROKEN: ' + x), ...hard.map(x => 'HARD: ' + x), ...feel.map(x => 'NOTE: ' + x), ...look.map(x => 'CARDS: ' + x.replace(/\*\*/g, ''))].slice(0, 40)].join('\n');

  const list = (h, a, none) => md.push(`## ${h}`, '', ...(a.length ? a.map(x => '- ' + x) : [none]), '');
  md.push('# Suitless playtest report', '', `${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC · took ${secs} seconds`, '',
    'Three pretend players. **Casual** plays its biggest card and ignores combos. **Steady** uses statuses, payoffs and chains but makes human slips; it’s the best guess at a real friend, so the limits are judged on it. **Careful** never misjudges anything, so it’s the ceiling.', '');
  list('Broken', broken, 'No crashes, stuck fights, rule slips or mismatched card text.');
  list('Too hard', hard, 'Nothing over the limits.');
  list('Balance notes', feel, 'Nothing to flag.');
  list('Cards that make another card pointless', look, 'None.');
  if(stages.length){
    md.push('## Win rate by stage', '', `Starter decks with no drops added, ${fights} fights per box (expect about ±${Math.ceil(98/Math.sqrt(fights))} points of luck). Each box is casual / steady / careful. Later stages are meant to be hard with starter decks: players are expected to improve them.`, '', `| Stage | ${suits.map(suitName).join(' | ')} | Rounds | Steady grades |`, `|---|${suits.map(() => '---').join('|')}|---|---|`);
    for(let st = from; st <= to; st++){ const ts = suits.flatMap(s => PLAYERS.map(b => at(s, st, b))), g = {}; suits.forEach(s => Object.entries(at(s, st, 'steady').grades).forEach(([k, n]) => g[k] = (g[k]||0) + n)); const sum = Object.values(g).reduce((a, b) => a + b, 0)||1;
      md.push(`| ${st}. ${SL.STAGES[st-1].n} | ${suits.map(s => PLAYERS.map(b => pc(at(s, st, b))).join(' / ')).join(' | ')} | ${avg(ts.map(t => t.rounds/t.fights)).toFixed(1)} | ${['S','A','B','C','D'].filter(k => g[k]).map(k => `${k} ${Math.round(g[k]/sum*100)}%`).join(', ')} |`); }
    md.push('');
    const use = {}; for(const t of stages.filter(x => x.bot==='steady')) for(const [k, p] of Object.entries(t.plays)){ const q = use[k] ??= {n:0, dmg:0, heal:0, cost:0, saved:0, energy:0}; for(const x in q) q[x] += p[x]; }
    const rows = Object.entries(use).filter(([k]) => SL.CARDS[k]).sort((a, b) => b[1].n - a[1].n);
    md.push('## What gets played', '', 'From the steady player’s starter decks. Damage and healing are what actually landed, so overkill and blocked hits don’t count. They include what the card did later: burn ticks from its Burning, a reaction’s damage and heals. “Prevented” is damage that didn’t land because of the card: its block, or what Barkskin (3 a hit) or Hushed (2) it gave took off. “Energy” is energy saved by Inspired it gave. Impact per energy adds damage, healing, prevented damage and 3 per energy saved, divided by the energy the card cost (– for free cards).', '', '| Card | Cost | Times played | Damage per play | Healing per play | Prevented per play | Energy per play | Impact per energy |', '|---|---|---|---|---|---|---|---|', ...rows.map(([k, p]) => { const imp = p.dmg + p.heal + p.saved + 3 * p.energy; return `| ${nm(k)} | ${k.startsWith('ult-') ? 'ult' : SL.CARDS[k]?.c ?? ''} | ${p.n} | ${(p.dmg/p.n).toFixed(1)} | ${(p.heal/p.n).toFixed(1)} | ${(p.saved/p.n).toFixed(1)} | ${(p.energy/p.n).toFixed(1)} | ${p.cost && SL.CARDS[k]?.c ? (imp/p.cost).toFixed(1) : '–'} |`; }), '');
  }
  if(campaigns.length){
    md.push('## Full campaigns', '', `${runs} runs per suit and player type, with real rewards, packs bought as soon as they’re affordable, and camp’s Recommended build before every stage. “Tries” is how many attempts a stage took on average.`, '', '| Stage | Steady: won first try | Steady tries | Careful tries | Casual tries | Cards found | Shards after packs |', '|---|---|---|---|---|---|---|');
    for(let st = 1; st <= 20; st++){ const of = b => campaigns.filter(c => c.bot===b).map(c => c.steps[st-1]).filter(Boolean), a = of('casual'), b = of('careful'), m = of('steady'), all = [...a, ...b, ...m]; if(all.length) md.push(`| ${st}. ${SL.STAGES[st-1].n} | ${first('steady', st) ?? '–'}% | ${[m, b, a].map(q => q.length ? avg(q.map(x => x.tries)).toFixed(1) : '–').join(' | ')} | ${avg(all.map(x => x.found)).toFixed(0)} | ${avg(all.map(x => x.shards)).toFixed(0)} |`); }
    md.push('');
  }
  if(power.length){
    const zero = new Map(power.filter(p => !p.card).map(p => [p.suit + p.owner, pc(p)])), rows = power.filter(p => p.card).map(p => ({...p, c:SL.CARDS[p.card], gain:pc(p) - zero.get(p.suit + p.owner)})).sort((a, b) => a.owner.localeCompare(b.owner) || a.suit.localeCompare(b.suit) || b.gain - a.gain);
    md.push('## Card power', '', `How many points of win rate three copies of each card add to the same deck, played by the steady player against enemies a quarter sturdier than normal (so there’s room to see a difference). Compare cards **within the same character**. ${powerFights * 4} fights per card, so gaps under about ${Math.ceil(140/Math.sqrt(powerFights * 4))} points are luck. Adding any card also makes a deck thicker, so a weak card can score below zero.`, '', '“Impact per energy” is the card’s damage, healing, prevented damage and 3 per energy gained or saved, divided by the energy it cost, from the same fights (see What gets played).', '', '| Tested on | Card | Cost | Rarity | Win rate added | Impact per energy |', '|---|---|---|---|---|---|',
      ...rows.map(p => { const u = p.use, imp = u && u.cost && p.c.c ? ((u.dmg + u.heal + u.saved + 3 * u.energy) / u.cost).toFixed(1) : '–'; return `| ${p.owner==='hero' ? `Hero (${suitName(p.suit)})` : SL.COMPANIONS[p.owner].n} | ${p.c.n} | ${p.c.c} | ${p.c.r} | ${p.gain > 0 ? '+' : ''}${p.gain} | ${imp} |`; }), '');
  }
  md.push('## Cards that look alike', '', '**Upgrades to a rarer card** (fine in small numbers, but each one is an automatic swap):', '', ...cards.upgrades.filter(u => !u.sameRarity && !u.backwards).map(u => `- ${u.lo.n} (${u.lo.r}) → ${u.hi.n} (${u.hi.r})`), '',
    '**Same idea, different size** (same suit, same effects, only cost and numbers change):', '', ...cards.near.map(([a, b]) => `- ${a.n} (${a.c} energy: ${a.x}) and ${b.n} (${b.c} energy: ${b.x})`), '',
    '**Same card in different colours** (one shape shared by three or more suits):', '', ...cards.recolours.map(g => `- ${g.map(x => x.n).join(', ')}`), '');
  return {md:md.join('\n'), brief, broken:broken.length};
}

// Old saves (B-073, B-080): load() must fill in every field an old save lacks, through fix(). Twice a `//` note in the middle of fix()'s long
// line turned the rest of it into a comment, so foil cards stopped shining. An old-style save is loaded here and checked.
function saveCheck(SL){
  const out = [];
  SL.store({ver:1, run:'old', hero:{gender:'boy', name:'Old', suit:'H'}, cleared:3, recruits:[], party:[], owned:{strike:2}, decks:{hero:{strike:2}}, best:{}, shards:0, foil:{strike:1}});
  const s = SL.load(), need = ['swins', 'foil', 'gild', 'outfit', 'guide', 'nameless', 'daily', 'courts', 'clit', 'kings', 'dun', 'ends', 'skills', 'lost', 'gifts', 'once', 'trim0', 'swinsLog'];
  const gone = need.filter(k => s[k] === undefined);
  if(gone.length) out.push(`Saves: loading an old save left ${gone.join(', ')} unset (is part of fix() in data.js commented out?)`);
  if(!/\bfoil\b/.test(SL.cardFace('strike'))) out.push('Saves: a foil card in an old save draws without its shine (cardFace doesn\'t see it: is part of fix() in data.js commented out?)');
  if(s.daily && s.daily.top === undefined) out.push('Saves: loading an old save left daily.top unset');
  SL.wipe();
  return out;
}
