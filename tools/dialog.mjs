// Every story scene in the game, written out plainly in the order a player meets them, for Adam to read through.
// Run: node tools/dialog.mjs   (writes reports/dialog.md; run it again after editing story.js or story-courts.js)
// It loads the game's own files, so the list is always exactly what's in the game.
import fs from 'fs';
import vm from 'vm';

const ROOT = new URL('../', import.meta.url);
const store = {};
const ctx = {console, localStorage:{getItem:k => store[k] ?? null, setItem:(k, v) => store[k] = String(v), removeItem:k => delete store[k]}};
ctx.window = ctx;
vm.createContext(ctx);
for(const f of ['courts.js', 'dungeons.js', 'data.js', 'story-courts.js', 'story.js']) vm.runInContext(fs.readFileSync(new URL(f, ROOT), 'utf8'), ctx, {filename:f});
const SL = ctx.SL, CS = ctx.COURTSTORY;

// The story.js scenes aren't exported one by one, so read them through STORY.SCENES.
const SCENES = ctx.STORY.SCENES;
const NPC = {pilgrim:'Masked pilgrim', sibling:'Your sibling', joker:'The Joker'};
const who = w => {
  if(!w) return null;
  if(w === 'hero') return 'You';
  if(w === 'first') return 'Your first companion';
  if(w === 'own') return 'Your own suit’s companion';
  if(w.pick) return w.pick.map(id => SL.COMPANIONS[id]?.n || id).join(' or ') + ' (whoever has joined)';
  return SL.COMPANIONS[w]?.n || NPC[w] || SL.ENEMIES[w]?.n || w;
};
const fill = t => t.replace(/\{name\}/g, '[the name you choose]').replace(/\{Suit\}/g, '[your suit]').replace(/\{court\}/g, '[your court]').replace(/\{own\}/g, '[your own suit’s companion]').replace(/\{served\}/g, '[your own suit’s companion (Vesper’s father, for Spades)]');
const out = [];
const say = s => out.push(s);
function lines(L){
  for(const [w, t] of L){
    if(w === 'ask'){ say('- **You:** *(the name box opens: the only time the game asks for a name)*'); continue; }
    const n = who(w);
    if(typeof t === 'string'){ say(n ? `- **${n}:** ${fill(t)}` : `- *${fill(t)}*`); continue; }
    say(n ? `- **${n}**, depending on who it is:` : '- *Depending on your companion:*');
    for(const [id, x] of Object.entries(t)) say(`  - ${SL.COMPANIONS[id]?.n || id}: ${fill(x)}`);
  }
}
function scene(title, L, note){ say(`\n### ${title}`); if(note) say(`*(${note})*\n`); else say(''); lines(L); }

say('# Suitless: every scene, in the order you meet them');
say(`\nWritten out from the game’s own files by \`node tools/dialog.mjs\` (${new Date().toISOString().slice(0, 10)}). **Bold** is who speaks, *italics* is narration. [Square brackets] stand for what changes with each player.`);

// ---------- the Discard ----------
say('\n## Part 1: The Discard');
const BEFORE = {0:['opening'], 9:['warden-before'], 15:['cultroad'], 19:['deuce-before']};
const AFTER = {4:['join:0'], 9:['warden-after', 'join:1'], 14:['join:2'], 19:['deuce-after', 'closing']};
const PLACE = {5:'Someone else was fighting on this road. When the dust settles, they’re still standing.', 10:'In the Warden’s shadow, someone else has been waiting for the fight to end.', 15:'At the ridge’s end, the ally you came for lowers their guard.'};
const order = ['first', 'second', 'third'];
let joinsShown = false;
for(let i = 0; i < 20; i++){
  for(const [when, list] of [['before the fight', BEFORE[i]], ['after the fight', AFTER[i]]]) for(const id of list || []){
    const st = `Stage ${i + 1}, ${SL.STAGES[i].n}`;
    if(id.startsWith('join:')){
      const k = +id.slice(5);
      say(`\n### ${st}: your ${order[k]} companion joins`);
      say(`*(${when}; which companion depends on your starting suit)*\n`);
      say(`- *${PLACE[i + 1]}*`);
      if(!joinsShown){ joinsShown = true; say('\nThen their own scene. All four Discard companions:');
        for(const c of ['maren', 'ash', 'brannoc', 'vesper']) if(SCENES['join-' + c]) scene(`${SL.COMPANIONS[c].n} joins`, SCENES['join-' + c].lines); }
      else say('- *(then their own scene, from stage 5 above)*');
      continue;
    }
    const x = SCENES[id]; if(x) scene(`${st}: ${x.n}`, x.lines, when);
  }
}

// ---------- the courts ----------
say('\n## Part 2: The four courts');
say('\nYour own court (your starting suit) comes first, then the other three in any order. Most scenes have two versions: one for when it’s your own court, one for when you’re a guest. After each King a reveal plays, in the order you beat them (Part 3).');
const WHEN = {arrive:['Stage 1', 'before the fight'], jack:['Stage 7, the Jack', 'before the fight'], join:['Stage 10', 'after the fight'], queenBefore:['Stage 14, the Queen', 'before the fight'], queenAfter:['Stage 14', 'after the fight'], thread:['Stage 17', 'after the fight'], kingBefore:['Stage 20, the King', 'before the fight']};
for(const c of SL.ORDER){
  const C = CS.COURTS[c]; if(!C) continue;
  say(`\n## ${SL.COURTS[c].name} (${SL.SUITS[c].n})`);
  for(const k of Object.keys(WHEN)){
    const x = C[k]; if(!x) continue;
    const [at, when] = WHEN[k];
    if(x.lines) scene(`${at}: ${x.n}`, x.lines, when);
    else { scene(`${at}: ${x.n} (your own court)`, x.own, when); scene(`${at}: ${x.n} (as a guest)`, x.guest, when); }
  }
  say(`\n*(After the King falls: the next reveal, Part 3.)*`);
  for(const d of SL.DUNLIST.filter(d => SL.DUNGEONS[d].court === c)){
    const D = CS.DUNS[d]; if(!D) continue;
    say(`\n### Dungeon: ${SL.DUNGEONS[d].n}`);
    scene(`${SL.DUNGEONS[d].n}: ${D.before.n}`, D.before.lines, 'before the boss');
    scene(`${SL.DUNGEONS[d].n}: ${D.after.n}`, D.after.lines, 'after the boss, the first win');
  }
}

// ---------- the reveals ----------
say('\n## Part 3: The reveals');
say('\nOne after each King, in the order you beat them (not tied to a court).');
CS.REVEALS.forEach((r, i) => scene(`After your ${['first', 'second', 'third', 'fourth'][i]} King: ${r.n}`, r.lines));

// ---------- the finale ----------
say('\n## Part 4: The Joker’s Stage');
const J = CS.DUNS.J1;
scene(`Entering the tent: ${J.enter.n}`, J.enter.lines, 'before the first fight');
scene(`Your sibling: ${J.sibBefore.n}`, J.sibBefore.lines, 'before the second fight');
say('\n*(During that fight, once, below half health: “Your sibling’s guard drops, and stays down. ‘Who taught me that?’ They lose their next turn.”)*');
scene(`Your sibling: ${J.sibAfter.n}`, J.sibAfter.lines, 'after the second fight');
scene(`The Joker: ${J.before.n}`, J.before.lines, 'before the last fight');
scene(`The Joker: ${J.after.n}`, J.after.lines, 'after the last fight');

say('\n## Part 5: The endings');
say('\nThe choice, then the ending you picked. The third choice only appears if all eight dungeons are won.');
for(const [k, e] of Object.entries(CS.ENDS)){
  say(`\n### ${e.n}${k === 'song' ? ' (only with all eight dungeons won)' : ''}`);
  say(`*(Button: “${e.pick}”. Under it: “${e.sub}”)*\n`);
  lines(e.lines);
  if(e.say) say(`\n*Last line on screen:* ${fill(e.say)}`);
}

// ---------- the camp journal ----------
// Each entry unlocks with a scene (sc, or h('…') in its when), a number of Kings or an ending (companions growing).
// They're listed by section, as camp shows them, and within a section in the order a player unlocks them.
const STORYJ = ctx.STORY.JOURNAL;
const chrono = ['opening', 'join-maren', 'join-ash', 'join-brannoc', 'join-vesper', 'warden-before', 'warden-after', 'cultroad', 'deuce-before', 'deuce-after', 'closing'];
for(const c of SL.ORDER){ for(const k of Object.keys(WHEN)) chrono.push(`${c}-${k}`); for(const d of SL.DUNLIST.filter(d => SL.DUNGEONS[d].court === c)) chrono.push(`dun-${d}-before`, `dun-${d}-after`); }
chrono.push('reveal-1', 'reveal-2', 'reveal-3', 'reveal-4', 'dun-J1-enter', 'dun-J1-sibBefore', 'dun-J1-sibAfter', 'dun-J1-before', 'dun-J1-after', ...Object.keys(CS.ENDS).map(k => 'end-' + k));
const base = id => id.replace(/-(own|guest)$/, '');
const sceneName = id => { const x = SCENES[id] || SCENES[id + '-own']; const c = id.match(/^([SHDC])-/); return x ? `“${x.n}”${c ? ` (${SL.COURTS[c[1]].name})` : ''}` : id; };
function unlock(j){
  if(j.id.startsWith('g-')){ const g = (CS.GROW || [])[+j.id.split('-').pop()]; return {at:g && g.end ? 9998 : 9000, why:g && g.end ? 'after any ending, if they’re with you' : `after your ${['', 'first', 'second', 'third', 'fourth'][g ? g.kings : 2]} King, if they’re with you`}; }
  const cl = String(j.when).match(/s\.cleared >= (\d+)/);   // a leg of the Discard road: open once you've walked that far
  if(cl && j.at) return {at:-1 + +cl[1] / 100, why:+cl[1] ? `once you’ve cleared ${cl[1]} stages (stages ${j.at[0]}–${j.at[1]})` : `from the start (stages ${j.at[0]}–${j.at[1]})`};
  const ids = [...new Set((j.sc && j.sc.length ? j.sc : [...String(j.when).matchAll(/h\('([^']+)'\)/g)].map(m => m[1])).map(base))];
  const at = Math.min(...ids.map(id => { const i = chrono.indexOf(id); return i < 0 ? 9999 : i; }));
  const which = j.own ? ' (your own court’s version)' : j.guest ? ' (a guest’s version)' : '';
  const names = [...new Set(ids.map(sceneName))];
  return {at, why:names.length ? `after ${names.length > 3 ? names.slice(0, 3).join(', ') + ' or another court’s' : names.join(' or ')}${which}` : 'from the start'};
}
say('\n## Part 6: The camp journal');
say('\nGrouped the way camp shows them, each in the order a player unlocks it. *(Italics say what unlocks it.)*');
const SECS = [['you', 'What we know of you'], ['realm', 'The realm'], ['comp', 'Companions'], ['road', 'The road'], ['found', 'Found things']];
for(const [sec, title] of SECS){
  const L = STORYJ.filter(j => j.sec === sec).map(j => ({j, ...unlock(j)})).sort((a, b) => a.at - b.at);
  if(!L.length) continue;
  say(`\n### ${title}\n`);
  for(const {j, why} of L) say(`- ${j.n ? `**${fill(j.n)}:** ` : ''}${fill(j.text)} *(${why})*`);
}

// ---------- who you've fought ----------
say('\n## Part 7: Who you’ve fought');
say('\nEach unlocks in the journal the first time you win a fight with that enemy in it. In the order you first meet them.');
const first = {};
SL.STAGES.forEach((st, i) => st.foes.forEach(f => { if(first[f] == null) first[f] = i; }));
const foes = Object.keys(CS.FOES || {}).filter(id => SL.ENEMIES[id]).sort((a, b) => (first[a] ?? 9999) - (first[b] ?? 9999));
let place = null;
for(const id of foes){
  const i = first[id], where = i == null ? 'Not met in any fight' : SL.dunOf(i) ? SL.DUNGEONS[SL.dunOf(i)].n : SL.courtOf(i) ? SL.COURTS[SL.courtOf(i)].name : 'The Discard';
  if(where !== place){ place = where; say(`\n### ${where}\n`); }
  say(`- **${SL.ENEMIES[id].n}** *(first met: ${i == null ? '–' : SL.stageName(i)})*: ${fill(CS.FOES[id])}`);
}

fs.mkdirSync(new URL('reports/', ROOT), {recursive:true});
fs.writeFileSync(new URL('reports/dialog.md', ROOT), out.join('\n') + '\n');
const n = out.filter(l => l.startsWith('- ') || l.startsWith('  - ')).length;
console.log(`Wrote reports/dialog.md: ${n} lines (scenes, ${STORYJ.filter(j => j.sec !== 'foes').length} journal entries, ${foes.length} enemies).`);
