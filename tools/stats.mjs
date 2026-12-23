// Reads the play stats and writes a plain report. Two sources, both go in the playerdata/ folder (git-ignored):
//   - the Google Sheet the game sends fights to: File > Download > Comma-separated values (.csv)
//   - files friends send by hand, suitless-stats-….txt (the map's Share button went on 22 December 2026; a friend can copy the same
//     thing from the browser console with copy(JSON.stringify(SL.playStats())) and paste it into a .txt file)
//   1. Put the files in playerdata/. Old downloads can stay: the newest sheet download has everything anyway.
//   2. node tools/stats.mjs                 writes reports/players.md and prints the highlights
//      node tools/stats.mjs --balance xyz   only fights played on one version of the balance (codes are listed in the report)
//      node tools/stats.mjs --from itch     only fights from the itch.io copy (--from web: only the GitHub Pages one)
// The same fight in several files (a newer download, a shared file) is counted once.
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { gameData } from './playtest/engine.mjs';

const ROOT = new URL('../', import.meta.url), DIR = new URL('playerdata/', ROOT), SL = gameData();
const only = process.argv.includes('--balance') ? process.argv[process.argv.indexOf('--balance') + 1] : null;
const from = process.argv.includes('--from') ? process.argv[process.argv.indexOf('--from') + 1] : null;   // fights from itch carry src:'itch'
if(!existsSync(DIR)){ mkdirSync(DIR); console.log('Made the playerdata/ folder. Put the stats files in it and run this again.'); process.exit(); }

// ---------- read and merge ----------
const fights = new Map(), saves = new Map(), bad = [];
// A downloaded sheet: one fight per row, the whole fight in the Data column.
function fromCsv(text){
  const rows = [], row = [], s = text.replace(/^\uFEFF/, ''); let cell = '', q = false;
  for(let i = 0; i < s.length; i++){ const ch = s[i];
    if(q){ if(ch === '"' && s[i+1] === '"'){ cell += '"'; i++; } else if(ch === '"') q = false; else cell += ch; }
    else if(ch === '"') q = true; else if(ch === ','){ row.push(cell); cell = ''; } else if(ch === '\n' || ch === '\r'){ if(ch === '\r' && s[i+1] === '\n') i++; row.push(cell); rows.push(row.splice(0)); cell = ''; } else cell += ch; }
  if(cell || row.length){ row.push(cell); rows.push(row.splice(0)); }
  const head = rows.shift() || [], P = head.indexOf('Player'), D = head.indexOf('Data');
  if(P < 0 || D < 0) return null;
  const byPlayer = {}; for(const r of rows){ try { (byPlayer[r[P]] ??= []).push(JSON.parse(r[D])); } catch {} }
  return Object.entries(byPlayer).map(([player, fights]) => ({game:'suitless', player, fights}));
}
for(const f of readdirSync(DIR).filter(f => /\.(txt|json|csv)$/i.test(f))){
  const raw = readFileSync(new URL(encodeURIComponent(f), DIR), 'utf8');
  if(/\.csv$/i.test(f)){ const all = fromCsv(raw); if(!all){ bad.push(f); continue; } for(const d of all) take(d); continue; }
  let d; try { d = JSON.parse(raw); } catch { bad.push(f); continue; }
  take(d, f);
}
function take(d, f){
  if(d?.game !== 'suitless' || !Array.isArray(d.fights)){ bad.push(f); return; }
  const seen = {};
  for(const x of d.fights){
    if(!SL.STAGES[x.stage - 1] || !SL.SUITS[x.suit] || !['win','loss','left','skip'].includes(x.r)) continue;
    // Fights carry a number (n) since automatic sending began; older ones are matched on what they hold.
    const base = [d.player, x.run, x.at, x.stage, x.r, x.sec, x.dmg].join('|'), k = x.n != null ? d.player + '#' + x.n : base + '|' + (seen[base] = (seen[base] || 0) + 1);
    fights.set(k, {...x, player:d.player, used:x.used || {}, party:x.party || []});
  }
  if(d.now) saves.set(d.player + '|' + d.now.run, {player:d.player, ...d.now});
}
for(const f of bad) console.log(`Skipped ${f}: not a Suitless stats file.`);
const versions = {}; for(const f of fights.values()) (versions[f.v] ??= []).push(f);
const all = [...fights.values()].filter(f => (!only || f.v === only) && (!from || (f.src || 'web') === from));
if(!all.length && !saves.size){ console.log('No fights found. Put the sheet download (.csv) or stats files in playerdata/ first.'); process.exit(); }

// ---------- sums ----------
const pct = (n, of) => of ? Math.round(n / of * 100) + '%' : '–', avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const one = a => a.length ? avg(a).toFixed(1) : '–', group = (a, f) => a.reduce((m, x) => ((m[f(x)] ??= []).push(x), m), {});
const suit = s => SL.SUITS[s].n, card = k => k === 'ultimate' ? 'Ultimate' : SL.CARDS[k]?.n || k, who = id => id === 'hero' ? 'Hero' : SL.COMPANIONS[id]?.n || id;
const wins = a => a.filter(f => f.r === 'win'), real = all.filter(f => (f.r === 'win' || f.r === 'loss') && !f.dun), deep = all.filter(f => f.dun && f.r !== 'left');   // dungeon fights get their own table: they aren't graded, and a run is three fights
// Attempts at a stage the player hadn't beaten yet, grouped by playthrough: this is what "first try" and "tries" come from.
const fresh = real.filter(f => !f.replay), runs = Object.values(group(fresh, f => [f.player, f.run, f.stage].join('|')));
const grades = a => { const w = wins(a); return 'SABCD'.split('').map(g => `${g} ${pct(w.filter(f => f.g === g).length, w.length)}`).join(', '); };
// Stages 1-20 are the Discard; after that come 20 for each court, in the game's own order (courts.js).
const label = st => { const c = SL.courtOf(st - 1); return `${c ? SL.COURTS[c].name + ' ' : ''}${SL.stageNo(st - 1)}. ${SL.STAGES[st - 1].n}`; };
const legs = [...SL.LEGS, ...SL.ORDER.flatMap(c => SL.COURTS[c].legs.map(l => `${SL.COURTS[c].name}: ${l}`))];
const stageRow = (st, R) => { const a = R.flat(), done = R.filter(r => r.some(f => f.r === 'win')), w = wins(a);
  return `| ${label(st)} | ${R.length} | ${pct(R.filter(r => r[0].r === 'win').length, R.length)} | ${one(done.map(r => r.findIndex(f => f.r === 'win') + 1))} | ${w.length ? grades(a) : '–'} | ${one(w.map(f => f.rounds))} | ${one(w.map(f => f.dmg))} | ${one(a.map(f => f.breaks || 0))} | ${all.filter(f => f.stage === st && f.r === 'left').length} / ${all.filter(f => f.stage === st && f.r === 'skip').length} |`; };
const md = ['# Suitless: how real players are doing', '', `${new Set(all.map(f => f.player)).size} player(s), ${new Set(all.map(f => f.player + f.run)).size} playthrough(s), ${real.length} finished fights${only ? `, balance ${only} only` : ''}${from ? `, from ${from} only` : ''}.`, '', ...(!from && all.some(f => f.src === 'itch') ? [`From itch.io: ${all.filter(f => f.src === 'itch').length} fights. Use \`--from itch\` or \`--from web\` to look at one copy.`, ''] : [])];
if(Object.keys(versions).length > 1 && !only) md.push(`**These fights span ${Object.keys(versions).length} versions of the balance.** Use \`--balance <code>\` to look at one: ${Object.entries(versions).map(([v, a]) => `\`${v}\` (${a.length} fights, ${a.map(f => f.at).sort()[0].slice(0, 10)} on)`).join(', ')}.`, '');
md.push('Small numbers mislead: treat anything with fewer than about 5 playthroughs as a hint.', '', '## Stage by stage', '', 'Stages not yet beaten; replays are left out. “Chain breaks” is per fight.', '', '| Stage | Playthroughs | Won first try | Tries to win | Grades on wins | Rounds | Damage taken | Chain breaks | Left / skipped |', '|---|---|---|---|---|---|---|---|---|');
const byStage = group(runs, r => r[0].stage);
for(let st = 1; st <= SL.STAGES.length; st++) if(byStage[st]) md.push(stageRow(st, byStage[st]));
const table = (title, note, rows, head) => rows.length && md.push('', `## ${title}`, '', ...(note ? [note, ''] : []), `| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map(r => `| ${r.join(' | ')} |`));
const leg = st => legs[Math.floor((st - 1) / 5)];
table('By starting suit', '', Object.entries(group(runs, r => suit(r[0].suit) + '|' + Math.floor((r[0].stage - 1) / 5))).sort().map(([k, R]) => { const [s, l] = k.split('|'); return [s, legs[l], R.length, pct(R.filter(r => r[0].r === 'win').length, R.length), pct(wins(R.flat()).filter(f => f.g === 'S').length, wins(R.flat()).length)]; }), ['Suit', 'Leg', 'Stages tried', 'Won first try', 'S on wins']);
table('By party', 'Companions chosen for the fight; guests on recruit stages are marked.', Object.entries(group(real, f => suit(f.suit) + ' hero' + (f.party.length ? ' + ' + [...f.party].sort().map(who).join(' + ') : ' alone') + (f.guest ? ` (guest ${who(f.guest)})` : ''))).sort((a, b) => b[1].length - a[1].length).map(([k, a]) => [k, a.length, `${Math.min(...a.map(f => f.stage))}–${Math.max(...a.map(f => f.stage))}`, pct(wins(a).length, a.length), one(a.map(f => f.chain || 0))]), ['Party', 'Fights', 'Stages', 'Win rate', 'Longest chain (average)']);
// Cards: how often a card in a deck got played, and how decks holding it did.
const C = {}; for(const f of real) for(const id in f.decks || {}) for(const k in f.decks[id]){ const c = C[k] ??= {f:0, w:0, n:0, st:[]}; c.f++; c.w += f.r === 'win'; c.n += f.used[id]?.[k] || 0; c.st.push(f.stage); }
table('Cards people take', 'Win rate is for fights where the card was in a deck, so strong players and early stages push it up. “Plays” is per fight.', Object.entries(C).sort((a, b) => b[1].f - a[1].f).map(([k, c]) => [card(k), c.f, pct(c.w, c.f), (c.n / c.f).toFixed(1), leg(Math.round(avg(c.st)))]), ['Card', 'Fights', 'Win rate', 'Plays', 'Mostly in']);
table('What beats people', '', Object.entries(group(real.filter(f => f.r === 'loss'), f => `${f.stage}|${f.by || '?'}`)).sort((a, b) => b[1].length - a[1].length).slice(0, 15).map(([k, a]) => { const [st, by] = k.split('|'); return [label(+st), by, a.length]; }), ['Stage', 'Final blow', 'Losses']);
// Skills: every one someone had learned for the fight (borrowed ones count for whoever borrowed them).
const SK = {}; for(const x of Object.values(SL.SKILLS)){ for(const b of x.br) for(const k of b.sk) SK[k.id] = k.n; for(const u of x.ults || [x.ult]) if(u) SK[u.id] = u.n; }
const K = {}; for(const f of real) for(const id in f.skills || {}) for(const k of f.skills[id]){ const c = K[id + '|' + k] ??= []; c.push(f); }
table('Skills people take', 'Win rate is for fights where that character had the skill. The last one in a full tree is the second ultimate.', Object.entries(K).sort((a, b) => b[1].length - a[1].length).map(([k, a]) => { const [id, s] = k.split('|'); return [who(id), SK[s] || s, a.length, pct(wins(a).length, a.length), pct(wins(a).filter(f => f.g === 'S').length, wins(a).length)]; }), ['Who', 'Skill', 'Fights', 'Win rate', 'S on wins']);
// The same stage played by the same person with different builds: one line per build (party, skills, second suit and decks).
const build = f => JSON.stringify([[...f.party].sort(), f.skills || {}, f.suit2 || '', Object.entries(f.decks || {}).sort().map(([id, d]) => [id, Object.entries(d).sort()])]);
const bySame = Object.values(group(real.filter(f => f.stage > 4), f => [f.player, f.run, f.stage].join('|'))).map(a => Object.values(group(a, build))).filter(b => b.length > 1);
const common = (b, id) => b.map(a => a[0].decks?.[id] || {}), diff = (b, a) => ['hero', ...a[0].party].map(id => { const d = a[0].decks?.[id] || {}, has = common(b, id), odd = Object.keys(d).filter(k => has.some(h => (h[k] || 0) !== d[k])); return odd.length ? `${who(id)}: ${odd.map(k => `${d[k]}× ${card(k)}`).join(', ')}` : ''; }).filter(Boolean).join('; ');
table('One stage, different builds', 'Stages somebody played with more than one build, replays included. “Cards that differ” lists only what isn’t the same in every build.', bySame.sort((a, b) => a[0][0].stage - b[0][0].stage).flatMap(b => b.sort((x, y) => x[0].at < y[0].at ? -1 : 1).map(a => [label(a[0].stage), a[0].party.map(who).join(' + ') || 'alone',
  Object.entries(a[0].skills || {}).map(([id, l]) => `${who(id)}: ${l.map(s => SK[s] || s).join(', ')}`).join('; ') + (a[0].suit2 ? ` (second suit ${suit(a[0].suit2)})` : '') || '–', diff(b, a) || '–', `${wins(a).length} of ${a.length}`, wins(a).map(f => f.g).sort((x, y) => 'SABCD'.indexOf(x) - 'SABCD'.indexOf(y))[0] || '–', one(a.map(f => f.rounds)), one(a.map(f => f.dmg))])), ['Stage', 'Party', 'Skills', 'Cards that differ', 'Won', 'Best grade', 'Rounds', 'Damage taken']);
// Dungeons: how runs end. A run is over at its first loss, or when the third fight is won.
table('Dungeons', 'Runs finished (the hero fell, or the boss did), including repeats after a win.', SL.DUNLIST.map(id => { const a = deep.filter(f => f.dun === id), lost = a.filter(f => f.r === 'loss'), won = a.filter(f => f.r === 'win' && f.fight === 3).length; return [`${SL.DUNGEONS[id].n} (${SL.DUNGEONS[id].boss.n})`, won + lost.length, pct(won, won + lost.length), [1, 2, 3].map(n => lost.filter(f => f.fight === n).length).join(' / ')]; }).filter(r => r[1]), ['Dungeon', 'Runs', 'Won', 'Lost in fight 1 / 2 / 3']);
if(saves.size){ md.push('', '## Current decks', ''); for(const s of saves.values()){ md.push(`**Player ${s.player}, ${suit(s.suit)}, ${s.cleared} of 20 cleared.** Party: ${s.party.map(who).join(', ') || 'none'}`, ''); for(const id of ['hero', ...s.party]) if(s.decks[id]) md.push(`- ${who(id)}: ${Object.entries(s.decks[id]).map(([k, n]) => `${n}× ${card(k)}`).join(', ')}`); md.push(''); } }
mkdirSync(new URL('reports/', ROOT), {recursive:true}); writeFileSync(new URL('reports/players.md', ROOT), md.join('\n') + '\n');
console.log(`${md[2]}\nWon first try: ${pct(runs.filter(r => r[0].r === 'win').length, runs.length)} of stages. Grades on wins: ${grades(real)}.\nFull report: reports/players.md`);
