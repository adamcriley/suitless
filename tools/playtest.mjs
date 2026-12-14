// Headless playtester: plays thousands of fights without a browser and writes a report of what looks wrong.
// No setup and no server needed. From the repo root:
//   node tools/playtest.mjs                    everything: all suits, all 20 stages, campaigns, card power (a few minutes)
//   node tools/playtest.mjs --quick            the same with fewer fights, for a fast check
//   node tools/playtest.mjs --only stages      one part only: stages, campaign, power or cards (cards = the list check, instant)
//   node tools/playtest.mjs --suits HS --stages 1-5 --fights 1000     narrow it down
//   node tools/playtest.mjs --replay S,20,careful,12345               print one fight move by move (the report gives these)
//   node tools/playtest.mjs --lark --only stages --stages 5-20         Lark in place of the newest companion from stage 6 (testing a court companion early)
// The report goes to reports/playtest.md (open it in VS Code and press Ctrl+Shift+V for the formatted view).
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { mkdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import { gameData, battleCards } from './playtest/engine.mjs';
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
  if(has('lark')) process.env.LARK = '1';   // --lark: Lark (court companion, v0.9 test) replaces the newest companion from stage 6
  if(has('replay')) return replay(arg('replay'));
  const quick = has('quick'), only = arg('only'), want = k => !only || only===k;
  const suits = [...arg('suits', 'HDCS').toUpperCase()], [from, to = from] = arg('stages', '1-20').split('-').map(Number), seed = +arg('seed', 1);
  if(only && !['stages','campaign','power','cards'].includes(only) || suits.some(s => !'HDCS'.includes(s)) || !(from >= 1 && to <= 20 && from <= to)){ console.log('Check the options: --only stages|campaign|power|cards, --suits from HDCS, --stages between 1-20.'); process.exitCode = 1; return; }
  const fights = +arg('fights', quick ? 40 : 200), runs = quick ? 4 : 20, powerFights = quick ? 25 : 100;
  const SL = gameData(), C = battleCards(), cards = audit(SL, C), began = Date.now();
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
      if(c.enemy) continue;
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
    const use = {}; for(const t of stages.filter(x => x.bot==='steady')) for(const [k, p] of Object.entries(t.plays)){ const q = use[k] ??= {n:0, dmg:0, heal:0, cost:0}; for(const x in q) q[x] += p[x]; }
    const rows = Object.entries(use).filter(([k]) => SL.CARDS[k]).sort((a, b) => b[1].n - a[1].n);
    md.push('## What gets played', '', 'From the steady player’s starter decks. Damage and healing are what actually landed, so overkill and blocked hits don’t count.', '', '| Card | Times played | Damage per play | Healing per play |', '|---|---|---|---|', ...rows.map(([k, p]) => `| ${nm(k)} | ${p.n} | ${(p.dmg/p.n).toFixed(1)} | ${(p.heal/p.n).toFixed(1)} |`), '');
  }
  if(campaigns.length){
    md.push('## Full campaigns', '', `${runs} runs per suit and player type, with real rewards, packs bought as soon as they’re affordable, and camp’s Recommended build before every stage. “Tries” is how many attempts a stage took on average.`, '', '| Stage | Steady: won first try | Steady tries | Careful tries | Casual tries | Cards found | Shards after packs |', '|---|---|---|---|---|---|---|');
    for(let st = 1; st <= 20; st++){ const of = b => campaigns.filter(c => c.bot===b).map(c => c.steps[st-1]).filter(Boolean), a = of('casual'), b = of('careful'), m = of('steady'), all = [...a, ...b, ...m]; if(all.length) md.push(`| ${st}. ${SL.STAGES[st-1].n} | ${first('steady', st) ?? '–'}% | ${[m, b, a].map(q => q.length ? avg(q.map(x => x.tries)).toFixed(1) : '–').join(' | ')} | ${avg(all.map(x => x.found)).toFixed(0)} | ${avg(all.map(x => x.shards)).toFixed(0)} |`); }
    md.push('');
  }
  if(power.length){
    const zero = new Map(power.filter(p => !p.card).map(p => [p.suit + p.owner, pc(p)])), rows = power.filter(p => p.card).map(p => ({...p, c:SL.CARDS[p.card], gain:pc(p) - zero.get(p.suit + p.owner)})).sort((a, b) => a.owner.localeCompare(b.owner) || a.suit.localeCompare(b.suit) || b.gain - a.gain);
    md.push('## Card power', '', `How many points of win rate three copies of each card add to the same deck, played by the steady player against enemies a quarter sturdier than normal (so there’s room to see a difference). Compare cards **within the same character**. ${powerFights * 4} fights per card, so gaps under about ${Math.ceil(140/Math.sqrt(powerFights * 4))} points are luck. Adding any card also makes a deck thicker, so a weak card can score below zero.`, '', '| Tested on | Card | Cost | Rarity | Win rate added |', '|---|---|---|---|---|',
      ...rows.map(p => `| ${p.owner==='hero' ? `Hero (${suitName(p.suit)})` : SL.COMPANIONS[p.owner].n} | ${p.c.n} | ${p.c.c} | ${p.c.r} | ${p.gain > 0 ? '+' : ''}${p.gain} |`), '');
  }
  md.push('## Cards that look alike', '', '**Upgrades to a rarer card** (fine in small numbers, but each one is an automatic swap):', '', ...cards.upgrades.filter(u => !u.sameRarity && !u.backwards).map(u => `- ${u.lo.n} (${u.lo.r}) → ${u.hi.n} (${u.hi.r})`), '',
    '**Same idea, different size** (same suit, same effects, only cost and numbers change):', '', ...cards.near.map(([a, b]) => `- ${a.n} (${a.c} energy: ${a.x}) and ${b.n} (${b.c} energy: ${b.x})`), '',
    '**Same card in different colours** (one shape shared by three or more suits):', '', ...cards.recolours.map(g => `- ${g.map(x => x.n).join(', ')}`), '');
  return {md:md.join('\n'), brief, broken:broken.length};
}
