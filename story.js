// Suitless: the story. Scene scripts, the scene player and the camp journal.
// The outline and the decisions behind it are in STORY.md. Change the words here freely: the player doesn't care
// what the lines say. battle.html plays scenes before and after fights (STORY.before / STORY.after), camp.html shows
// the journal (STORY.journalHTML) and replays scenes from it.
window.STORY = (() => {
const SL = window.SL;
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// ---------- who's who in this save ----------
// The words in curly brackets in the scripts: {name}, {Suit}, {court}, {own}, and {served}: who served beside you
// ({own}, or for a Spades hero Vesper’s father: Vesper was a child then; Adam, 23 December 2026).
function ctx(s){
  const suit = SL.SUITS[s.hero.suit] ? s.hero.suit : 'H', Suit = SL.SUITS[suit].n;
  const own = SL.recruitAt(s, 3);   // your own suit's companion, who always joins last (at the Pale Deuce)
  return {s, name:SL.heroName(s), Suit, court:`the Court of ${Suit}`, own, ownName:SL.COMPANIONS[own].n, served:own === 'vesper' ? 'Vesper’s father' : SL.COMPANIONS[own].n,
    first:SL.recruitAt(s, 0), has:id => s.recruits.includes(id)};
}
const fill = (t, c) => esc(t).replace(/\{name\}/g, esc(c.name)).replace(/\{Suit\}/g, c.Suit).replace(/\{court\}/g, c.court).replace(/\{own\}/g, c.ownName).replace(/\{served\}/g, c.served);

// A speaker: a companion id, 'hero', 'ask' (the hero, with the name box: the Suitless ending), 'first' (the first companion to join), 'own' (your own suit's companion),
// an enemy id from data.js ENEMIES, 'pilgrim', or '' for narration.
const NPC = {pilgrim:{n:'Masked pilgrim', img:'art/sprites/shuffler.webp'},
  sibling:{n:'Your sibling', img:'art/portraits/sibling.webp', por:1}, joker:{n:'The Joker', img:'art/portraits/joker.webp', por:1}};   // por: a portrait, not a battle figure
function speaker(w, c){
  if(w === 'first') w = c.first; else if(w === 'own') w = c.own;
  if(!w) return null;
  if(w === 'hero' || w === 'ask') return {id:'hero', n:'You', img:SL.portraitOf(c.s, 'hero')};   // the hero has no name in scenes
  if(SL.COMPANIONS[w]) return {id:w, n:SL.COMPANIONS[w].n, img:SL.portraitOf(c.s, w)};
  const e = SL.ENEMIES[w] || NPC[w];
  return e ? {id:w, n:e.n, img:e.img || SL.standIn(e, e.boss || e.elite), sprite:!e.por, kind:w === 'sibling' || w === 'joker'} : null;
}

// ---------- the scripts ----------
// Each line is [speaker, text]. Text can also be {maren:'…', ash:'…', …}: the line for whichever companion is speaking.
// [{pick:[ids]}, {id:'…'}] makes the first of those companions who has joined say their line.
// at: the stage (1-20) the scene belongs to, for its backdrop and its place in the journal.
const JOIN = {
  maren:[
    ['maren', 'You’re bleeding. Sit. No, sit. I’ve seen that look before and it ends with you falling over.'],
    ['maren', 'The Tide Court turned me out for healing the wrong people. Everyone bleeds the same.'],
    ['', 'She stops, studying your face.'],
    ['maren', 'Have we met? There’s a tapestry in the Tide Court… no. Never mind. Hold still.']],
  ash:[
    ['ash', 'Don’t move. Don’t. Just… write your name. Here.'],
    ['', 'You write it. The ink smokes, curls, and is gone.'],
    ['ash', 'Fire doesn’t do that. I would know. I’ve chased burned holes my whole life: ledgers, letters, whole libraries. I know every shape a burn can leave.'],
    ['ash', 'I don’t know that one. That one’s new.'],
    ['ash', 'I’m coming with you. Not for you. I need to understand.']],
  brannoc:[
    ['', 'Brannoc watches you clean your blade. He says nothing for a long time.'],
    ['brannoc', 'Where’d you learn that guard?'],
    ['', 'You don’t know.'],
    ['brannoc', 'Hm. I left the Clubs. Deserted, they’d say. Going your way, if you’ll have an old man.'],
    ['', 'He doesn’t answer the question you didn’t ask.']],
  vesper:[
    ['vesper', 'Bad news: the cult is paying very well for you. Good news: I’ve decided not to sell.'],
    ['vesper', 'Yet. Don’t make that face, it’s a compliment. Nobody pays that much for a nobody.'],
    ['vesper', 'So I’d like to know what you’re worth. I’ll tag along until I find out.']],
};
// Where each companion joins: a line to set the place before their scene.
const PLACE = {5:'Someone else was fighting on this road. When the dust settles, they’re still standing.',
  10:'In the Warden’s shadow, someone else has been waiting for the fight to end.',
  15:'At the ridge’s end, the ally you came for lowers their guard.'};
const SCENES = {
  opening:{at:1, n:'Waking', lines:[
    ['', 'Rain. Mud. A sword in your hand that you don’t remember picking up.'],
    ['', 'In your other hand, a card. Its face is blank.'],
    ['', 'A storm crow watches from a fence post, head tilted.'],
    ['bandit', 'Another one the courts threw out. Look at it, trying to stand.'],
    ['', 'You stand.'],
    ['bandit', 'Got a name, ditch-thing?'],
    ['', 'You open your mouth. Nothing comes.']]},
  'warden-before':{at:10, n:'The toll', lines:[
    ['warden', 'Toll’s due. In the Joker’s coin.'],
    ['warden', 'Don’t have any? No. You wouldn’t. Not anymore.']]},
  'warden-after':{at:10, n:'The scratched coin', lines:[
    ['', 'The Warden falls. A coin rolls from his purse and spins to a stop at your feet.'],
    ['', 'On its face, a profile, scratched out with a knife. Deliberately. Thoroughly.'],
    ['first', {maren:'Who scratches a face off a coin? That isn’t robbery. That’s hatred.',
      ash:'Someone took a knife to this. Carefully. That isn’t wear, that’s work.',
      brannoc:'Coin with no face. Hm. Seen that before. Never meant anything good.',
      vesper:'Defaced money. Worthless, technically. Which makes me want it more.'}],
    ['', 'You turn the coin over. You know the shape of that jaw. You’ve felt it in the rain.']]},
  cultroad:{at:16, n:'Soon', lines:[
    ['', 'Masked pilgrims walk the road toward the courts, hundreds of them, silent.'],
    ['', 'They part around you like water around a stone.'],
    ['', 'One of them, smaller than the rest, stops. Looks at you for too long.'],
    ['pilgrim', 'Soon.'],
    ['', 'Then the crowd closes, and they’re gone.'],
    [{pick:['vesper','maren','brannoc','ash']}, {vesper:'Friend of yours? No? That seemed personal.', maren:'That one knew you. I’d swear to it.',
      brannoc:'Small. Young, maybe. Walked like they’d had training.', ash:'Did anyone else feel that? Like a struck match.'}]]},
  'deuce-before':{at:20, n:'The herald', lines:[
    ['', 'The Pale Deuce bows, low and slow, the way a servant bows to a master.'],
    ['deuce', 'The Discard was meant to keep you. I intend to put you back where you belong.'],
    ['deuce', 'The Joker sends his regards. He remembers you fondly. He remembers everything.']]},
  'deuce-after':{at:20, n:'Ace', lines:[
    ['', 'The Deuce kneels in the ash and looks up at you, almost tender.'],
    ['deuce', '…Ace.'],
    ['', 'It crumbles.'],
    ['', 'Footsteps. Someone running toward the fight, blade drawn, and stopping dead.'],
    ['own', 'I came to finish whatever killed the Deuce. I didn’t expect…'],
    ['own', {maren:'I served beside you. In {court}. You were our Ace.', ash:'I served beside you. In {court}. You were our Ace.', brannoc:'I served beside you. In {court}. You were our Ace.',
      vesper:'My father served beside you. In {court}. You were his Ace. I was the child who kept getting under your feet.'}],
    ['own', {maren:'Ten winters you’ve been gone. Ten winters, and you haven’t aged a day.', ash:'Ten winters you’ve been gone. Ten winters, and you haven’t aged a day.', brannoc:'Ten winters you’ve been gone. Ten winters, and you haven’t aged a day.',
      vesper:'Ten winters, and you haven’t aged a day. When you went, they put out everyone who’d stood with you. Him too. So us too.'}],
    ['own', 'I can’t remember your name. None of us can. That isn’t natural.'],
    ['first', {maren:'An Ace. Of course. You never once let me finish patching you up.',
      ash:'An Ace whose name burns off paper. I have so many questions.',
      brannoc:'Knew that was a guard only taught in the courts.',
      vesper:'An Ace. I should charge the cult double.'}],
    ['', 'Behind them, a masked figure steps out of the fleeing cultists, lifts the Deuce’s card from the ashes, and is gone.']]},
  closing:{at:20, n:'The Gate', lines:[
    ['', 'The Gate of the Courts stands open.'],
    ['', 'Beyond it, four courts that threw you away, and the only people who remember why.']]},
};
for(const id in JOIN) SCENES['join-'+id] = {n:`${SL.COMPANIONS[id].n} joins`, lines:JOIN[id], join:id};

// The courts' scenes (story-courts.js). Their ids: 'S-arrive', 'S-join'…, with '-own' or '-guest' when there are two versions; 'reveal-1' to 'reveal-4'.
const CS = window.COURTSTORY || {COURTS:{}, REVEALS:[], JOURNAL:[]}, WHEN = {arrive:[1], jack:[7], queenBefore:[14], kingBefore:[20], join:[10, 1], queenAfter:[14, 1], thread:[17, 1]};   // [stage, 1 if after the fight]
for(const c in CS.COURTS) for(const k in CS.COURTS[c]){ const x = CS.COURTS[c][k], at = SL.courtAt(c) + WHEN[k][0];
  if(x.lines) SCENES[`${c}-${k}`] = {at, n:x.n, lines:x.lines}; else for(const v of ['own', 'guest']) SCENES[`${c}-${k}-${v}`] = {at, n:x.n, lines:x[v]}; }
// The dungeons' scenes: 'dun-S1-before' ahead of the boss, 'dun-S1-after' at the first win.
for(const d in CS.DUNS || {}) for(const k of ['before', 'after']) SCENES[`dun-${d}-${k}`] = {at:SL.dunAt(d) + 7, ...CS.DUNS[d][k]};
// The finale has three more, around its other fights, and an ending for each choice (ending.html).
if(CS.DUNS && CS.DUNS.J1) for(const [k, n] of [['enter', 1], ['sibBefore', 6], ['sibAfter', 6]]) SCENES['dun-J1-' + k] = {at:SL.dunAt('J1') + n, ...CS.DUNS.J1[k]};
for(const k in CS.ENDS || {}) SCENES['end-' + k] = {at:SL.dunAt('J1') + 7, n:CS.ENDS[k].n, lines:CS.ENDS[k].lines};
CS.REVEALS.forEach((x, i) => SCENES['reveal-' + (i + 1)] = {n:x.n, lines:x.lines});
// Which court scenes belong to stage i in this save. after: the ones that follow the win.
function courtScenes(i, s, after){
  const d = SL.dunOf(i), p = SL.posOf(i);
  if(d === SL.FINALE && p < 6) return p < 5 ? after ? [] : ['dun-J1-enter'] : [after ? 'dun-J1-sibAfter' : 'dun-J1-sibBefore'];
  if(d) return i === SL.dunAt(d) + 6 ? [`dun-${d}-${after ? 'after' : 'before'}`] : [];
  const c = SL.courtOf(i), n = SL.stageNo(i), out = []; if(!c || !CS.COURTS[c]) return out;
  for(const k in WHEN) if(WHEN[k][0] === n && !!WHEN[k][1] === after) out.push(CS.COURTS[c][k].lines ? `${c}-${k}` : `${c}-${k}-${c === s.hero.suit ? 'own' : 'guest'}`);
  if(after && n === 20) out.push('reveal-' + (SL.stepOf(s, c) + 1));
  return out;
}
// ---------- when scenes play ----------
// By stage index (0 = stage 1). Each scene plays once per save; the journal can replay it.
const BEFORE = {0:['opening'], 9:['warden-before'], 15:['cultroad'], 19:['deuce-before']};
const AFTER = {4:['join:0'], 9:['warden-after', 'join:1'], 14:['join:2'], 19:['deuce-after', 'closing']};
// 'join:k' is the k-th companion to join in this save, with the place line in front.
const ids = (list, s, i) => list.map(x => { if(!x.startsWith('join:')) return {id:x}; const who = SL.recruitAt(s, +x.slice(5));
  return {id:'join-'+who, place:PLACE[i+1]}; }).filter(x => SCENES[x.id]);
// seen: the scenes this save has watched. Saves from before the story count the stages they've already cleared as seen,
// so their journal fills in (and they can watch those scenes from it) instead of being ambushed on a replay.
function seen(s){
  if(!s.seen){ s.seen = []; for(let i = 0; i < s.cleared; i++) for(const x of [...ids(BEFORE[i] || [], s, i), ...ids(AFTER[i] || [], s, i)]) s.seen.push(x.id); }
  return s.seen;
}
const resolve = (list, s, i) => ids(list, s, i).filter(x => !seen(s).includes(x.id));
const before = (i, s) => s ? resolve(BEFORE[i] || courtScenes(i, s, false), s, i) : [];
const after = (i, s) => s ? resolve(AFTER[i] || courtScenes(i, s, true), s, i) : [];

// ---------- the scene player ----------
// A box in the middle of the screen with the speaker's portrait, name and line. Tap (or Enter / Space) for the next line;
// Skip ends the scene. The battlefield stays visible above it. bg: a backdrop picture (for replays from the journal).
const CSS = `
.scn{position:fixed;inset:0;z-index:90;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:60px 12px calc(16px + env(safe-area-inset-bottom));cursor:pointer;
  background:radial-gradient(ellipse at center,rgba(5,8,6,.85),rgba(5,8,6,.5) 70%);animation:scnin .3s ease-out}
.scn.bgd{background-size:cover;background-position:center 35%}
@keyframes scnin{from{opacity:0}}
.scn-skip{position:absolute;top:10px;right:10px;min-width:44px;min-height:44px;padding:0 14px;border-radius:10px;border:1px solid #2e4035;background:rgba(15,21,18,.85);color:#ece4d2;font:15px system-ui,sans-serif;cursor:pointer}
.scn-box{width:min(620px,100%);display:flex;gap:12px;align-items:flex-start;background:#16211b;border:1px solid #d8b25a;border-radius:14px;padding:14px;box-shadow:0 10px 30px rgba(0,0,0,.7);animation:scnl .25s ease-out}
.scn-box.nar{justify-content:center;text-align:center;border-color:#2e4035;background:rgba(15,21,18,.92)}
@keyframes scnl{from{opacity:0;transform:translateY(6px)}}
.scn-por{flex:none;width:76px;height:76px;border-radius:10px;object-fit:cover;object-position:50% 12%;border:1px solid #d8b25a;background:#0b100d}
.scn-por.spr{object-fit:cover;object-position:50% 4%;filter:brightness(.95)}
.scn-box.foe{border-color:#c2453b}.scn-box.foe .scn-por{border-color:#c2453b}.scn-box.foe b{color:#ff9a8f}
.scn-box b{display:block;font:700 16px Cinzel,Georgia,serif;color:#d8b25a;margin-bottom:4px}
.scn-box p{margin:0;font:17px/1.5 "Crimson Text",Georgia,serif;color:#ece4d2}
.scn-box.nar p{font-style:italic;color:#d6cfbe}
.scn-ask{display:flex;gap:8px;margin-top:2px}.scn-ask input{flex:1;min-width:0;min-height:44px;padding:0 12px;border-radius:10px;border:1px solid #d8b25a;background:#0b100d;color:#ece4d2;font:18px "Crimson Text",Georgia,serif}
.scn-ask button{min-height:44px;padding:0 14px;border-radius:10px;border:1px solid #fff3c4;background:linear-gradient(#f6d77e,#c99a38);color:#1b160c;font:700 15px Cinzel,Georgia,serif;cursor:pointer}.scn-ask button:disabled{opacity:.45;cursor:default}
.scn-tap{margin-top:8px;font:13px system-ui,sans-serif;color:#a29f91}
@media(prefers-reduced-motion:reduce){.scn,.scn-box{animation:none}}`;
const BG = at => at > 20 ? SL.stageBg(at - 1) : `art/backgrounds/bg-${at === 20 ? 'deuce' : ['ditchwater','mirefen','cinderwood','jokerstoll'][Math.floor(((at||1)-1)/5)]}.webp`;
let busy = false;
// list: scenes from before()/after(), or [{id}] to replay one. done runs when the last one ends or is skipped.
function play(list, s, done, opt = {}){
  if(!list.length || busy || localStorage.getItem('suitless.skipScenes') === '1'){ done && done(); return; }
  busy = true;
  if(window.SND && list.some(x => x.id.startsWith('reveal-'))) SND.play('sting-reveal');   // the four big reveals get a sting
  if(!document.getElementById('scncss')) document.head.insertAdjacentHTML('beforeend', `<style id="scncss">${CSS}</style>`);
  const c = ctx(s), lines = [];
  for(const x of list){ const sc = SCENES[x.id]; if(x.place) lines.push(['', x.place]); lines.push(...sc.lines); }
  const el = document.createElement('div');el.className = 'scn' + (opt.bg ? ' bgd' : '');el.setAttribute('role', 'dialog');el.setAttribute('aria-label', 'Story');
  if(opt.bg) el.style.backgroundImage = `radial-gradient(ellipse at center,rgba(5,8,6,.8),rgba(5,8,6,.35) 70%),url(${opt.bg})`;
  document.body.appendChild(el);
  let k = 0;
  const finish = () => {
    el.remove(); document.removeEventListener('keydown', key, true); busy = false;
    if(!opt.replay){ for(const x of list) if(!seen(s).includes(x.id)) seen(s).push(x.id); SL.store(s); }
    done && done();
  };
  const show = () => {
    // skip lines meant for a companion who isn't here
    while(k < lines.length){ const [w, t] = lines[k]; let who = w;
      if(w && w.pick){ who = w.pick.find(c.has); if(!who){ k++; continue; } }
      const sp = speaker(who, c), text = typeof t === 'string' ? t : t[sp && sp.id];
      if(who && (!sp || !text)){ k++; continue; }
      // ['ask', 'name']: the only time the game asks for a name (the Suitless ending). It waits for one; a journal replay
      // of a named hero just says it. The name goes in the save and fills {name} from here on (heroName in data.js).
      if(w === 'ask' && !(opt.replay && s.nameless && s.hero.name)){
        el.innerHTML = `<button class="scn-skip" type="button">Skip ›</button><div class="scn-box"><img class="scn-por" src="${sp.img}" alt=""><div style="flex:1"><b>You</b><form class="scn-ask"><input id="scnName" maxlength="16" autocomplete="off" aria-label="Your name" placeholder="Your name" value="${esc(s.nameless && s.hero.name || '')}"><button type="submit" disabled>That’s me</button></form></div></div><div class="scn-tap">Choose a name</div>`;
        const inp = el.querySelector('#scnName'), ok = el.querySelector('.scn-ask button'), go = () => ok.disabled = !inp.value.trim();
        go(); inp.addEventListener('input', go); setTimeout(() => inp.focus(), 50);
        el.querySelector('.scn-ask').addEventListener('submit', e => { e.preventDefault(); const n = inp.value.trim().replace(/\s+/g, ' ');
          if(!n) return; s.nameless = 1; s.hero.name = n; c.name = n; SL.store(s); lines[k] = ['hero', '{name}.']; show(); });
        return; }
      const foe = sp && sp.sprite && !sp.kind;
      el.innerHTML = `<button class="scn-skip" type="button">Skip ›</button><div class="scn-box${sp ? (foe ? ' foe' : '') : ' nar'}" aria-live="polite">${sp ? `<img class="scn-por${sp.sprite ? ' spr' : ''}" src="${sp.img}" alt=""><div><b>${esc(sp.n)}</b>` : '<div>'}<p>${fill(text, c)}</p></div></div><div class="scn-tap">Tap to continue</div>`;
      return; }
    finish();
  };
  const next = () => { k++; window.SND && SND.play('page'); show(); };
  el.addEventListener('click', e => { e.stopPropagation(); if(e.target.closest('.scn-skip')) finish(); else if(!e.target.closest('.scn-ask')) { if(!el.querySelector('.scn-ask')) next(); } });
  const key = e => { if(e.target.closest && e.target.closest('.scn-ask')) return;   // typing a name
    if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); e.stopPropagation(); next(); } else if(e.key === 'Escape'){ e.stopPropagation(); finish(); } };
  document.addEventListener('keydown', key, true);
  show();
}
const replay = (id, s, done) => play([{id}], s, done, {replay:true, bg:id.startsWith('reveal-') ? SL.stageBg(SL.courtAt(s.kings[id.slice(7) - 1] || s.hero.suit) + 19) : BG(SCENES[id].at || (SCENES[id].join ? [5,10,15][s.recruits.indexOf(SCENES[id].join)] : 1))});

// ---------- the journal ----------
// Entries unlock as you play. sec: which part of the journal. when(s, has): true once unlocked
// (has(id) = that scene has been seen). text can use the same {name}/{court}/{own} words as the scripts.
const has = s => id => seen(s).includes(id);
const JOURNAL = [
  // What we know of you: the mystery, one line at a time.
  {id:'you-ditch', sc:['opening'], sec:'you', when:(s,h) => h('opening'), text:'You woke in a ditch in the Discard with a sword and a blank card. No one can say your name, and you can’t remember it.'},
  {id:'you-guard', sec:'you', when:(s,h) => h('join-brannoc'), text:'Your sword guard was taught, not learned on the road. Brannoc thinks he knows where from and won’t say.'},
  {id:'you-ink', sec:'you', when:(s,h) => h('join-ash'), text:'Your name won’t stay written. The ink burns off the page, and leaves a hole in a shape Ash has never seen.'},
  {id:'you-tapestry', sec:'you', when:(s,h) => h('join-maren'), text:'Maren thinks she has seen your face in a tapestry in the Courts.'},
  {id:'you-price', sec:'you', when:(s,h) => h('join-vesper'), text:'The cult is paying a fortune to find you. Nobody pays that much for a nobody.'},
  {id:'you-coin', sc:['warden-after'], sec:'you', when:(s,h) => h('warden-after'), text:'Your face is on the Joker’s coin, scratched out on purpose. The Warden seemed to know you’d have none of it.'},
  {id:'you-soon', sc:['cultroad'], sec:'you', when:(s,h) => h('cultroad'), text:'The cult’s pilgrims know you. One of them said: “Soon.”'},
  {id:'you-ace', sc:['deuce-after'], sec:'you', when:(s,h) => h('deuce-after'), text:'You were an Ace: the champion of {court}. {served} served beside you. No one can remember your name, and that isn’t natural.'},
  // Companions, as they join.
  {id:'c-maren', sc:['join-maren'], sec:'comp', n:'Maren', when:s => s.recruits.includes('maren'), text:'A cleric of Hearts, turned out of the Tide Court for healing the wrong people. Gentle until pushed. Thinks she knows your face.'},
  {id:'c-ash', sc:['join-ash'], sec:'comp', n:'Ash', when:s => s.recruits.includes('ash'), text:'A sorcerer of Diamonds who has chased burned holes for a lifetime, and has never seen one shaped like yours. Travels with you for the mystery, or so Ash says.'},
  {id:'c-brannoc', sc:['join-brannoc'], sec:'comp', n:'Brannoc', when:s => s.recruits.includes('brannoc'), text:'An old soldier who left the Clubs. Says little, misses nothing, and recognised your guard.'},
  {id:'c-vesper', sc:['join-vesper'], sec:'comp', n:'Vesper', when:s => s.recruits.includes('vesper'), text:'A Spades thief the cult paid to find you, who decided not to sell. Yet.'},
  // The road, one entry per leg of the Discard as you reach it.
  {id:'r-ditch', at:[1,5], sec:'road', n:'Ditchwater Road', when:s => s.cleared >= 0, text:'Where the courts dump what they don’t want. Bandits work the crossroads, and the crows are worse.'},
  {id:'r-mire', at:[6,10], sec:'road', n:'Mirefen', when:s => s.cleared >= 5, text:'A drowned country. The only ford is guarded by creatures that hide in the water, and the cult has been defacing the old shrines.'},
  {id:'r-cinder', at:[11,15], sec:'road', n:'Cinderwood', when:s => s.cleared >= 10, text:'The forest burned and kept burning. Imps feed the kilns; a cult preacher holds sermons for the ash.'},
  {id:'r-toll', at:[16,20], sec:'road', n:'The Joker’s Toll', when:s => s.cleared >= 15, text:'The last road to the courts, walked by masked pilgrims. The courts’ banners lie trampled in the mud.'},
  // Found things.
  {id:'f-card', sec:'found', n:'A blank card', when:(s,h) => h('opening'), text:'You woke holding it. Every card in the realm has a suit. This one has nothing at all.'},
  {id:'f-coin', sec:'found', n:'The scratched coin', when:(s,h) => h('warden-after'), text:'The Joker’s coin, from the Warden’s purse. The face on it was cut away with a knife. It’s yours.'},
  {id:'f-mask', sec:'found', n:'A small mask', when:(s,h) => h('cultroad'), text:'The pilgrim who said “Soon” wore a plain white mask, smaller than the rest.'},
  {id:'f-mask2', sec:'found', n:'The Deuce’s card', when:(s,h) => h('deuce-after'), text:'When the Pale Deuce fell, a masked figure took its card from the ashes. The same small white mask as on Cult Road.'},
];
// The courts' entries (story-courts.js): each unlocks with its scene, or only with your own court's version of it, or only with a visitor's.
// sc: the scene ids that unlock an entry; its replay buttons sit under it.
for(const j of CS.JOURNAL){ const ids = [].concat(j.on).flatMap(on => SCENES[on] || /^([SHDC]|reveal|dun|end)-/.test(on) ? [on] : 'SHDC'.split('').map(c => `${c}-${on}`));
  const sc = ids.flatMap(x => j.own ? [x + '-own'] : j.guest ? [x + '-guest'] : [x, x + '-own', x + '-guest']);
  JOURNAL.push({...j, sc, when:s => sc.some(y => seen(s).includes(y))}); }
// Companions grow (CS.GROW): an entry after the second King they've been around for, and one after any ending.
for(const [k, g] of (CS.GROW || []).entries()) JOURNAL.push({id:`g-${g.who}-${k}`, sec:'comp', n:SL.COMPANIONS[g.who].n + (g.end ? ', after' : ', on the road'),
  when:s => s.recruits.includes(g.who) && (g.end ? (s.ends || []).length > 0 : s.kings.length >= g.kings), text:g.text});
// Who you've fought (CS.FOES): unlocks the first time you win a fight with that enemy in it (a dungeon: once it's been won).
function beaten(s){
  const out = new Set();
  SL.STAGES.forEach((st, i) => { if(st.dun ? (s.dun && s.dun.done[st.dun]) : SL.isDone(s, i)) st.foes.forEach(f => out.add(f)); });
  return out;
}
let beatenFor = null, beatenSet = null;   // worked out once per journal, not once per entry
const met = (s, id) => { if(beatenFor !== s){ beatenFor = s; beatenSet = beaten(s); } return beatenSet.has(id); };
for(const id in CS.FOES || {}) if(SL.ENEMIES[id]) JOURNAL.push({id:'e-' + id, sec:'foes', n:SL.ENEMIES[id].n, when:s => met(s, id), text:CS.FOES[id]});
const SECS = [['you','What we know of you'],['realm','The realm'],['comp','Companions'],['road','The road'],['foes','Who you’ve fought'],['found','Found things']];
const open = s => JOURNAL.filter(j => j.when(s, has(s)));
const unread = s => open(s).filter(j => !(s.jread ||= []).includes(j.id));
// Where each watched scene's replay button goes: under the entry it unlocked; a "before" scene with its "after";
// anything else under its place on the road (a Discard leg, a court, the Joker's Stage). Map: entry -> scene ids, null for leftovers.
function homes(s, list){
  const out = new Map(), put = (j, id) => { out.has(j) || out.set(j, []); out.get(j).push(id); }, home = {};
  const watched = Object.keys(SCENES).filter(id => seen(s).includes(id));
  for(const id of watched){ const j = list.find(j => (j.sc || []).includes(id)); if(j) home[id] = j; }
  const road = id => { const at = SCENES[id].at, d = id.startsWith('dun-') && id.split('-')[1];
    if(d === 'J1' || id.startsWith('end-')) return list.find(j => j.id === 'cr-J');
    const c = d ? d[0] : at > 20 ? SL.courtOf(at - 1) : null;
    if(c) return list.find(j => j.id === 'cr-' + c);
    const n = at || (SCENES[id].join ? [5, 10, 15][s.recruits.indexOf(SCENES[id].join)] : 1);
    return list.find(j => j.at && n >= j.at[0] && n <= j.at[1]); };
  for(const id of watched){
    let j = home[id];
    if(!j && /before|Before/.test(id)) j = home[id.replace('-before', '-after').replace('Before', 'After')];
    if(!j) j = road(id);
    put(j || null, id); }
  return out;
}
// The journal as HTML for camp. Entries new since the last visit get a gold dot; opening the journal marks them read.
// The journal folds into its sections (Adam, 22 December 2026: one long list was too much on a phone). Unread entries also show in a New list at the top,
// which stays for the rest of this visit even though opening the journal marks them read. Which sections are open is kept for the visit too.
const newNow = new Set(), openNow = new Set();
// Your record (Adam, 23 December 2026): lifetime numbers for this character, folded at the top of the Journal.
// Fights come from this device's play log (SL.myFights), the rest from the save.
function recordHTML(s){
  const F = SL.myFights ? SL.myFights(s) : [], won = F.filter(f => f.r === 'win'), lost = F.length - won.length;
  const count = (list, key) => { const m = {}; list.forEach(x => { const k = key(x); if(k) [].concat(k).forEach(q => m[q] = (m[q] || 0) + 1); }); return Object.entries(m).sort((a, b) => b[1] - a[1])[0]; };
  const cards = {}; F.forEach(f => Object.values(f.used || {}).forEach(u => Object.entries(u).forEach(([k, n]) => { if(SL.CARDS[k]) cards[k] = (cards[k] || 0) + n; })));
  const fav = Object.entries(cards).sort((a, b) => b[1] - a[1])[0], pal = count(F, f => f.party), foe = count(F.filter(f => f.r === 'loss'), f => f.by);
  const sec = F.reduce((a, f) => a + (f.sec || 0), 0), time = sec >= 3600 ? `${Math.floor(sec / 3600)} hr ${Math.round(sec % 3600 / 60)} min` : `${Math.round(sec / 60)} min`, times = n => n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`;
  const stages = Math.min(20, s.cleared || 0) + Object.values(s.courts || {}).reduce((a, n) => a + n, 0);
  const sGrades = Object.values(s.best || {}).filter(g => g === 'S').length, duns = Object.keys((s.dun || {}).done || {}).filter(id => id !== SL.FINALE).length;
  const tile = (n, label) => `<div class="rtile"><b>${n}</b><span>${label}</span></div>`;
  const tiles = [tile(won.length, won.length === 1 ? 'fight won' : 'fights won'), tile(lost, lost === 1 ? 'fight lost' : 'fights lost'), tile(stages, 'stages cleared'), tile(sGrades, 'stages at S'),
    tile(`${(s.kings || []).length}/4`, 'Kings beaten'), tile(`${duns}/8`, 'dungeons won'), tile(Math.max(0, ...F.map(f => f.chain || 0)), 'longest chain'), tile(F.reduce((a, f) => a + (f.dmg || 0), 0).toLocaleString(), 'damage dealt'),
    tile(time, 'time in fights'), tile(Math.max((s.daily || {}).top || 0, (s.daily || {}).streak || 0), 'best daily streak'), tile(Object.keys(s.owned || {}).filter(k => s.owned[k] > 0).length, 'different cards'), tile(`${(s.ends || []).length}/3`, 'endings seen')];
  const name = id => id === 'hero' ? 'You' : (SL.COMPANIONS[id] || {}).n || id;
  const lines = [fav && `<li>Most played card: <b>${esc(SL.CARDS[fav[0]].n)}</b> (${times(fav[1])})</li>`, pal && `<li>Most often at your side: <b>${esc(name(pal[0]))}</b> (${pal[1]} ${pal[1] === 1 ? 'fight' : 'fights'})</li>`, foe && `<li>Beat you most: <b>${esc(foe[0])}</b> (${times(foe[1])})</li>`].filter(Boolean).join('');
  return `<details class="jsec jfold jrec" data-jsec="record" ${openNow.has('record') ? 'open' : ''}><summary><span>Your record</span><small>${won.length} won</small></summary><div class="jbody"><div class="rgrid">${tiles.join('')}</div>${lines ? `<ul class="rlist">${lines}</ul>` : ''}<p class="rnote">Fights count from this device only.</p></div></details>`;
}
function journalHTML(s){
  const c = ctx(s), list = open(s);
  unread(s).forEach(j => newNow.add(j.id));
  s.jread = [...new Set([...(s.jread || []), ...list.map(j => j.id)])]; SL.store(s);
  const isNew = j => newNow.has(j.id), dot = j => isNew(j) ? '<i class="jnew" aria-label="New"></i>' : '';
  const where = homes(s, list), btns = j => (where.get(j) || []).length ? `<div class="jscn">${where.get(j).map(id => `<button type="button" class="jplay" data-scene="${id}">▶ ${esc(SCENES[id].n)}</button>`).join('')}</div>` : '';
  const ent = (j, tag) => `<div class="jent">${tag ? `<small class="jtag">${tag}</small>` : dot(j)}${j.n ? `<b>${esc(j.n)}</b>` : ''}<p>${fill(j.text, c)}</p>${btns(j)}</div>`;
  const fresh = list.filter(isNew), title = Object.fromEntries(SECS);
  const top = fresh.length ? `<section class="jsec jfresh"><h3><i class="jnew" aria-hidden="true"></i>New since last time <small>${fresh.length}</small></h3>${fresh.map(j => ent(j, title[j.sec])).join('')}</section>` : '';
  const secs = SECS.map(([k, t]) => { const es = list.filter(j => j.sec === k); if(!es.length) return ''; const n = es.filter(isNew).length;
    return `<details class="jsec jfold" data-jsec="${k}" ${openNow.has(k) ? 'open' : ''}><summary><span>${t}</span><small>${n ? `<i class="jnew" aria-hidden="true"></i>${n} new · ` : ''}${es.length} ${es.length === 1 ? 'entry' : 'entries'}</small></summary><div class="jbody">${k === 'you'
      ? `<ul class="jyou">${es.map(j => `<li>${dot(j)}${fill(j.text, c)}${btns(j)}</li>`).join('')}</ul>`
      : es.map(j => ent(j)).join('')}</div></details>`; }).join('');
  const rest = where.get(null) || [];   // anything with no entry to sit under
  const scenes = rest.length ? `<details class="jsec jfold" data-jsec="other" ${openNow.has('other') ? 'open' : ''}><summary><span>Other scenes</span><small>${rest.length}</small></summary><div class="jbody">${btns(null)}</div></details>` : '';
  return recordHTML(s) + (top + secs || '<p class="jempty">Nothing yet. Start on the road.</p>') + scenes;
}
if(typeof document !== 'undefined') document.addEventListener('toggle', e => { const d = e.target; if(d && d.dataset && d.dataset.jsec) d.open ? openNow.add(d.dataset.jsec) : openNow.delete(d.dataset.jsec); }, true);
const JCSS = `.jsec{margin:0 0 14px}.jsec h3{margin:0 0 6px;font:700 15px Cinzel,Georgia,serif;color:#d8b25a}
.jyou{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;font:16px/1.45 "Crimson Text",Georgia,serif}
.jent{background:#16211b;border:1px solid #2e4035;border-radius:10px;padding:8px 10px;margin-bottom:6px}.jent b{font-size:15px}.jent p{margin:4px 0 0;font:15px/1.45 "Crimson Text",Georgia,serif;color:#d6cfbe}
.jnew{display:inline-block;width:8px;height:8px;border-radius:50%;background:#d8b25a;margin-right:6px;vertical-align:middle;box-shadow:0 0 6px rgba(216,178,90,.8)}
.jscn{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.jplay{min-height:44px;padding:0 12px;border-radius:9px;border:1px solid #2e4035;background:#1d2b23;color:#ece4d2;font:14px system-ui,sans-serif;cursor:pointer}
.jfold{background:#16211b;border:1px solid #2e4035;border-radius:12px;margin:0 0 8px}.jfold>summary{list-style:none;display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:48px;padding:0 12px;cursor:pointer}
.jfold>summary::-webkit-details-marker{display:none}.jfold>summary span{font:700 15px Cinzel,Georgia,serif;color:#d8b25a}.jfold>summary small{font-size:12px;color:#a29f91;white-space:nowrap}
.jfold>summary small::after{content:' ▾'}.jfold[open]>summary small::after{content:' ▴'}.jfold .jbody{padding:0 10px 10px}.jfold .jent{background:#1b2821}
.jfold>summary:focus-visible{outline:2px solid #d8b25a;outline-offset:2px;border-radius:12px}
.jfresh h3{display:flex;align-items:center;gap:2px}.jfresh h3 small{font:13px system-ui,sans-serif;color:#a29f91;margin-left:4px}.jfresh .jent{border-color:#6b5a2e}
.jtag{display:block;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#a29f91;margin-bottom:2px}
.jempty{color:#a29f91}
.rgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.rtile{background:#1b2821;border:1px solid #2e4035;border-radius:10px;padding:8px 6px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px}
.rtile b{font:700 19px Cinzel,Georgia,serif;color:#ece4d2}.rtile span{font-size:12px;color:#bdb6a4;line-height:1.2}
.rlist{margin:10px 0 0;padding-left:18px;display:flex;flex-direction:column;gap:4px;font:15px/1.4 "Crimson Text",Georgia,serif}.rnote{margin:8px 0 0;font-size:12px;color:#a29f91}.tab .jnew{margin:0 0 0 6px}`;
if(typeof document !== 'undefined' && document.head) document.head.insertAdjacentHTML('beforeend', `<style>${JCSS}</style>`);

return {ENDS:CS.ENDS || {}, SCENES, JOURNAL, ctx, before, after, play, replay, journalHTML, unread:s => unread(s).length};
})();
