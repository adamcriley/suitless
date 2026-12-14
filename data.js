// Suitless shared game data (v0.8). Edit numbers here; index.html and camp.html both read it.
// Card fields: n name, s suit (H/D/C/S/X), t type, c cost, r rarity, x rules text,
// img art path (null = no art yet, the game draws the card), enemy = enemy-only card, grp = group for the plan doc.
window.SL = (() => {
const A = id => `art/cards/${id}.webp`;
const CARDS = {
 // Existing beta cards (art done)
 strike:{n:'Strike',s:'X',t:'Attack',c:1,r:'Common',x:'Deal 4 physical.',img:A('strike')},
 expose:{n:'Expose',s:'X',t:'Attack',c:1,r:'Common',x:'Deal 2 physical. Apply Marked.',img:A('expose')},
 heavy:{n:'Heavy Blow',s:'X',t:'Attack',c:3,r:'Rare',x:'Deal 8 physical. If the target falls, gain 3 energy.',img:A('heavy')},
 storm:{n:'Storm Edge',s:'S',t:'Attack',c:2,r:'Rare',x:'Deal 3 lightning twice.',img:A('storm')},
 grasp:{n:'Grasping Earth',s:'C',t:'Attack',c:2,r:'Rare',x:'Deal 1 earth to every enemy. Apply Rooted.',img:A('grasp')},
 parry:{n:'Parry',s:'X',t:'Reaction',c:1,r:'Common',x:'When attacked: block 5, deal 2 back.',img:A('parry')},
 ration:{n:'Field Ration',s:'X',t:'Item',c:1,r:'Common',x:'Heal an ally 6.',img:A('ration')},
 riptide:{n:'Riptide',s:'H',t:'Attack',c:1,r:'Common',x:'Deal 1 water to every enemy. Apply Soaked.',img:A('riptide')},
 mend:{n:'Mending Tide',s:'H',t:'Item',c:2,r:'Common',x:'Heal every ally 5.',img:A('mend')},
 tshield:{n:'Tidal Shield',s:'H',t:'Reaction',c:1,r:'Rare',x:'If enemy attacks: block 5, then heal that ally 3.',img:A('tshield')},
 cleanse:{n:'Cleanse',s:'H',t:'Item',c:1,r:'Common',x:'Remove an ally’s statuses. Heal 3.',img:A('cleanse')},
 phoenix:{n:'Phoenix Draught',s:'H',t:'Item',c:2,r:'Epic',x:'Revive a fallen ally at half HP.',img:A('phoenix')},
 ember:{n:'Ember Lash',s:'D',t:'Attack',c:1,r:'Common',x:'Deal 4 fire. Apply Burning. Lose 2 HP.',img:A('ember')},
 firebolt:{n:'Firebolt',s:'D',t:'Attack',c:2,r:'Common',x:'Deal 7 fire. Can’t be blocked.',img:A('firebolt')},
 cinder:{n:'Cinder Burst',s:'D',t:'Attack',c:3,r:'Rare',x:'Deal 8 fire. If Burning, other enemies take 8 too.',img:A('cinder')},
 flameward:{n:'Flame Ward',s:'D',t:'Reaction',c:2,r:'Rare',x:'If enemy attacks: block 4, all enemies gain Burning.',img:A('flameward')},
 tonic:{n:'Ember Tonic',s:'D',t:'Item',c:0,r:'Common',x:'Gain 1 energy.',img:A('tonic')},
 brine:{n:'Brine Lash',s:'H',t:'Attack',c:1,r:'Common',x:'Deal 3 water. Apply Soaked.',img:A('brine'),enemy:1},
 undertow:{n:'Undertow',s:'H',t:'Attack',c:2,r:'Common',x:'Deal 6 water.',img:A('undertow'),enemy:1},
 tidemend:{n:'Brine Salve',s:'H',t:'Item',c:2,r:'Common',x:'Heal an ally 6.',img:A('tidemend'),enemy:1},
 mirror:{n:'Mirror Pool',s:'H',t:'Reaction',c:1,r:'Common',x:'If enemy attacks: block 3, deal 3 back.',img:A('mirror')},
 pike:{n:'Pike Thrust',s:'X',t:'Attack',c:1,r:'Common',x:'Deal 5 physical.',img:A('pike'),enemy:1},
 crush:{n:'Crushing Swing',s:'X',t:'Attack',c:3,r:'Rare',x:'Destroy the target’s set card, then deal 9 physical.',img:A('crush')},
 shieldwall:{n:'Shield Wall',s:'X',t:'Reaction',c:1,r:'Common',x:'If enemy attacks: block 5.',img:A('shieldwall')},
 siphon:{n:'Siphon Cut',s:'S',t:'Attack',c:1,r:'Common',x:'Deal 2 lightning. Steal 1 energy.',img:A('siphon')},
 unmask:{n:'Unmask',s:'S',t:'Attack',c:1,r:'Common',x:'Destroy the target’s set reaction, then deal 2.',img:A('unmask')},
 knife:{n:'Static Knife',s:'S',t:'Attack',c:2,r:'Rare',x:'Deal 5 lightning, +1 for each chain link, up to 5.',img:A('knife')},
 veil:{n:'Smoke Veil',s:'S',t:'Reaction',c:2,r:'Rare',x:'When attacked: negate the hit.',img:A('veil')},
 // New: the hero's suit cards (starter decks)
 tidecut:{n:'Tide Cut',s:'H',t:'Attack',c:1,r:'Common',x:'Deal 2 water. Apply Soaked.',grp:'Hero suit card',hero:1},
 breaker:{n:'Breaker',s:'H',t:'Attack',c:2,r:'Common',x:'Deal 5 water, +4 if Soaked.',grp:'Hero suit card',hero:1},
 stillwater:{n:'Still Water',s:'H',t:'Reaction',c:1,r:'Common',x:'When attacked: block 4, heal 2.',grp:'Hero suit card',hero:1},
 sparkslash:{n:'Spark Slash',s:'D',t:'Attack',c:1,r:'Common',x:'Deal 2 fire. Apply Burning.',grp:'Hero suit card',hero:1},
 flarecut:{n:'Flare Cut',s:'D',t:'Attack',c:2,r:'Common',x:'Deal 5 fire, +4 if Burning.',grp:'Hero suit card',hero:1},
 emberguard:{n:'Ember Guard',s:'D',t:'Reaction',c:1,r:'Common',x:'When attacked: block 3, attacker gains Burning.',grp:'Hero suit card',hero:1},
 rootsnare:{n:'Vine Trap',s:'C',t:'Attack',c:1,r:'Common',x:'Deal 2 earth. Apply Rooted.',grp:'Hero suit card',hero:1},
 stonebreaker:{n:'Stonebreaker',s:'C',t:'Attack',c:2,r:'Common',x:'Deal 5 earth, +4 if Rooted.',grp:'Hero suit card',hero:1},
 stoneskin:{n:'Stone Skin',s:'C',t:'Reaction',c:1,r:'Common',x:'When attacked: block 6.',grp:'Hero suit card',hero:1},
 jolt:{n:'Jolt',s:'S',t:'Attack',c:1,r:'Common',x:'Deal 2 lightning. Apply Shocked.',grp:'Hero suit card',hero:1},
 arcstrike:{n:'Arc Strike',s:'S',t:'Attack',c:2,r:'Common',x:'Deal 5 lightning, +4 if Shocked.',grp:'Hero suit card',hero:1},
 staticstep:{n:'Static Step',s:'S',t:'Reaction',c:1,r:'Common',x:'When attacked: block 3, attacker gains Shocked.',grp:'Hero suit card',hero:1},
 // New: starter-zone drops anyone can use
 bandage:{n:'Bandage',s:'X',t:'Item',c:0,r:'Common',x:'Heal an ally 3.',grp:'Starter-zone drop'},
 feint:{n:'Feint',s:'X',t:'Reaction',c:1,r:'Common',x:'When attacked: block 3, attacker gains Marked.',grp:'Starter-zone drop'},
 sweep:{n:'Sweeping Blow',s:'X',t:'Attack',c:2,r:'Rare',x:'Deal 3 physical to every enemy. Apply Marked.',grp:'Starter-zone drop'},
 wildcard:{n:'Wildcard Strike',s:'X',t:'Attack',c:4,r:'Legendary',x:'Deal 7 to every enemy. Apply your suit’s status.',grp:'Starter-zone drop (boss)'},
 // New: companion cards
 shieldbash:{n:'Shield Bash',s:'C',t:'Attack',c:1,r:'Common',x:'Deal 3 earth. Apply Rooted if you have a card set.',grp:'Brannoc (Fighter)'},
 earthsplit:{n:'Rockfall',s:'C',t:'Attack',c:3,r:'Rare',x:'Deal 8 earth, +3 for each card your party has set.',grp:'Brannoc (Fighter)'},
 secondwind:{n:'Second Wind',s:'C',t:'Item',c:1,r:'Common',x:'Heal yourself 4, or 8 if below half HP.',grp:'Brannoc (Fighter)'},
 quickstrike:{n:'Quickstrike',s:'S',t:'Attack',c:1,r:'Common',x:'Deal 3 lightning. Free at chain ×3 or more.',grp:'Vesper (Rogue)'},
 backstab:{n:'Backstab',s:'S',t:'Attack',c:2,r:'Rare',x:'Deal 6 physical, +4 if you act before the target.',grp:'Vesper (Rogue)'},
 // New: drop-pool cards (random drops and the shop)
 crashwave:{n:'Crashing Wave',s:'H',t:'Attack',c:3,r:'Rare',x:'Deal 5 water to every enemy, +3 if Soaked.',grp:'Drop pool'},
 blaze:{n:'Blaze',s:'D',t:'Attack',c:3,r:'Rare',x:'Deal 10 fire. Every enemy gains Burning.',grp:'Drop pool'},
 bramblewall:{n:'Bramble Wall',s:'C',t:'Reaction',c:2,r:'Rare',x:'If enemy attacks: block 4. Works 3 times.',grp:'Drop pool'},
 chainlight:{n:'Chain Lightning',s:'S',t:'Attack',c:3,r:'Rare',x:'Deal 3 lightning to every enemy, twice if Soaked.',grp:'Drop pool'},
 rally:{n:'Rally',s:'X',t:'Item',c:0,r:'Rare',x:'At chain ×4 or more, gain 2 energy.',grp:'Drop pool'},
 riposte:{n:'Riposte',s:'X',t:'Reaction',c:2,r:'Rare',x:'When attacked: deal 8 first. If they fall, no damage.',grp:'Drop pool'},
 lastlight:{n:'Last Light',s:'X',t:'Item',c:4,r:'Epic',x:'Heal every ally 8 and clear their statuses.',grp:'Drop pool'},
 execute:{n:'Executioner’s Cut',s:'X',t:'Attack',c:3,r:'Epic',x:'Deal 10 physical. Double if the target is below half HP.',grp:'Drop pool'},
 // v0.9 court companions. own = the class card belongs to that companion alone (canUse); the hero of that suit can still use it.
 // Lark (Hearts Bard), Court of Hearts. No art yet: the game draws these cards.
 shanty:{n:'Sea Shanty',s:'H',t:'Attack',c:1,r:'Common',x:'Deal 2 water. The next ally to act becomes Inspired.',grp:'Lark (Bard)',own:'lark',img:null},
 verse:{n:'Rallying Verse',s:'H',t:'Item',c:2,r:'Common',x:'Every ally becomes Inspired.',grp:'Lark (Bard)',own:'lark',img:null},
 counterpoint:{n:'Counterpoint',s:'H',t:'Reaction',c:1,r:'Common',x:'If enemy attacks: block 3, and that ally becomes Inspired.',grp:'Lark (Bard)',own:'lark',img:null},
 dirge:{n:'Dirge',s:'H',t:'Attack',c:1,r:'Common',x:'Deal 1 water. Apply Soaked and Hushed.',grp:'Lark (Bard)',own:'lark',img:null},
 harmony:{n:'Harmony',s:'H',t:'Item',c:2,r:'Common',x:'Heal every ally 3, or 6 if they’re Inspired.',grp:'Lark (Bard)',own:'lark',img:null},
 chord:{n:'Resounding Chord',s:'H',t:'Attack',c:3,r:'Rare',x:'Deal 4 water to every enemy, +2 for each Inspired ally.',grp:'Lark (Bard)',own:'lark',img:null},
 // New: starter-zone enemy cards
 clubswing:{n:'Club Swing',s:'X',t:'Attack',c:1,r:'Common',x:'Deal 3 physical.',grp:'Enemy',enemy:1},
 dirtytrick:{n:'Dirty Trick',s:'X',t:'Attack',c:1,r:'Common',x:'Deal 2 physical. Apply Marked.',grp:'Enemy',enemy:1},
 galepeck:{n:'Gale Peck',s:'S',t:'Attack',c:1,r:'Common',x:'Deal 2 lightning. Apply Shocked.',grp:'Enemy',enemy:1},
 miregrab:{n:'Mire Grab',s:'C',t:'Attack',c:1,r:'Common',x:'Deal 2 earth. Apply Rooted.',grp:'Enemy',enemy:1},
 coil:{n:'Crushing Coil',s:'C',t:'Attack',c:2,r:'Common',x:'Deal 5 earth.',grp:'Enemy',enemy:1},
 leech:{n:'Leech',s:'H',t:'Attack',c:2,r:'Common',x:'Deal 4 water. Heal self 2.',grp:'Enemy',enemy:1},
 wilddeal:{n:'Wild Deal',s:'X',t:'Attack',c:2,r:'Common',x:'Deal 4 of a random element and apply its status.',grp:'Enemy',enemy:1},
 cutdeck:{n:'Cut the Deck',s:'X',t:'Reaction',c:1,r:'Common',x:'When attacked: block 4, cut the chain by 1.',grp:'Enemy',enemy:1},
 toll:{n:'Toll',s:'X',t:'Attack',c:2,r:'Rare',x:'Deal 3 physical. Steal 2 energy.',grp:'Enemy (elite)',enemy:1},
 gambit:{n:'Deuce’s Bluff',s:'X',t:'Attack',c:3,r:'Epic',x:'Deal 3 physical to the party. Cut the chain by 2.',grp:'Enemy (boss)',enemy:1},
 reshuffle:{n:'Reshuffle',s:'X',t:'Item',c:2,r:'Rare',x:'Clear an ally’s statuses. Heal 6.',grp:'Enemy (boss)',enemy:1}
};
const SUITS = {
 H:{tags:['Heal','Tanky','Combo setup'],card:'#5e9ea6',n:'Hearts',el:'Water',st:'Soaked',col:'#3aa0c8',g:'♥︎',open:'tidecut',pay:'breaker',rx:'stillwater',blurb:'Sturdy. Soak foes so lightning allies hit harder.'},
 D:{tags:['Big hits','Burn over time'],card:'#b97a45',n:'Diamonds',el:'Fire',st:'Burning',col:'#e0703a',g:'♦︎',open:'sparkslash',pay:'flarecut',rx:'emberguard',blurb:'Burn foes down over time.'},
 C:{tags:['Control','Defense'],card:'#6f8f4e',n:'Clubs',el:'Earth',st:'Rooted',col:'#7fae58',g:'♣︎',open:'rootsnare',pay:'stonebreaker',rx:'stoneskin',blurb:'Root foes in place and hold the line.'},
 S:{tags:['Lots of hits','Energy drain','Fast'],card:'#7c6daa',n:'Spades',el:'Lightning',st:'Shocked',col:'#a68af0',g:'♠︎',open:'jolt',pay:'arcstrike',rx:'staticstep',blurb:'Fast strikes. Shock taxes enemy energy.'},
 X:{card:'#b5ab95',n:'Suitless',el:'Physical',st:'Marked',col:'#b8ad98',g:'○'}
};
const PARTNER = {H:'S',S:'H',D:'C',C:'D'};
const COMPANIONS = {
 maren:{n:'Maren',suit:'H',cls:'Cleric',hp:26,spd:1,img:'art/sprites/maren.webp',deck:{riptide:3,mend:3,tshield:3,cleanse:2,phoenix:1}},
 ash:{n:'Ash',suit:'D',cls:'Sorcerer',hp:26,spd:3,img:'art/sprites/ash.webp',deck:{ember:3,firebolt:2,cinder:3,flameward:2,tonic:2}},
 brannoc:{n:'Brannoc',suit:'C',cls:'Fighter',hp:32,spd:1,img:'art/sprites/brannoc.webp',deck:{shieldbash:3,earthsplit:2,shieldwall:3,crush:2,secondwind:2}},
 vesper:{n:'Vesper',suit:'S',cls:'Rogue',hp:24,spd:3,img:'art/sprites/vesper.webp',deck:{quickstrike:3,backstab:2,knife:2,siphon:2,unmask:1,veil:2}},
 // v0.9 court companions (court: joins in a court, not the Discard). img null = no art yet: placeholders are drawn.
 lark:{n:'Lark',suit:'H',cls:'Bard',hp:24,spd:2,img:null,court:'H',deck:{shanty:3,verse:2,counterpoint:1,dirge:2,harmony:2,chord:2}}
};
// Class cards: each companion's own-suit starter cards belong to them alone (Adam, 14 December 2026). Court companions'
// cards carry own:'id' in CARDS already; the Discard companions' starter cards are marked here.
for(const [id, m] of Object.entries(COMPANIONS)) for(const k in m.deck) if(CARDS[k].s === m.suit) CARDS[k].own ??= id;
// Testing on this computer (localhost, Live Server, a file): shows test-only buttons, like recruiting a court companion early.
const DEV = typeof location !== 'undefined' && (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:');
// A drawn stand-in for a character with no art yet: a hooded figure in the suit colour.
const placeholderArt = id => { const m = COMPANIONS[id], col = SUITS[m.suit].col;
  return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 100"><rect width="60" height="100" fill="#141a15"/><path fill="${col}" d="M30 10c-10 0-16 8-16 18 0 6 2 10 5 13-8 5-13 14-13 26v33h48V67c0-12-5-21-13-26 3-3 5-7 5-13 0-10-6-18-16-18z"/><text x="30" y="76" text-anchor="middle" font-family="Georgia,serif" font-size="20" font-weight="700" fill="#141a15">${m.n[0]}</text></svg>`); };
// Test only: a court companion joins this save now, with their starter deck (camp shows the button on localhost only).
function recruitTest(s, id){ if(s.recruits.includes(id)) return; const m = COMPANIONS[id]; s.recruits.push(id); addCards(s, m.deck); s.decks[id] = {...m.deck}; store(s); }
const BYSUIT = {H:'maren',D:'ash',C:'brannoc',S:'vesper'};
function recruitOrder(suit){
  const first = PARTNER[suit];
  const mid = (suit==='D' ? ['S','H','C'] : ['H','D','C','S']).filter(s => s !== suit && s !== first);
  return [first, ...mid, suit].map(s => BYSUIT[s]);
}
// Who joins at recruit number k (0-3) in this save: those already met keep their place, the rest follow in order.
const recruitAt = (s, k) => { const met = s.recruits.filter(id => !COMPANIONS[id].court);   // court companions don't take a Discard place
  return [...met, ...recruitOrder(s.hero.suit).filter(id => !met.includes(id))][k]; };
function heroDeck(suit){
  const S = SUITS[suit];
  return {[S.open]:2, [S.pay]:2, [S.rx]:1, strike:2, expose:2, parry:2, ration:1};
}
// `deck` is what an enemy plays. `late` replaces it from stage WILY on: those decks shock, root, steal energy, break set cards
// and cut chains, so later fights attack the player's plan and not just their HP. battle.html also makes them aim smarter from there.
const WILY = 6;
const ENEMIES = {
 bandit:{img:'art/sprites/bandit.webp',n:'Road Bandit',suit:'X',hp:12,spd:2,deck:{clubswing:4,dirtytrick:3,parry:2},late:{clubswing:3,dirtytrick:2,toll:2,unmask:2,parry:1}},
 crow:{img:'art/sprites/crow.webp',n:'Storm Crow',suit:'S',hp:10,spd:3,deck:{galepeck:5,siphon:2},late:{galepeck:4,siphon:3,arcstrike:2}},
 lurker:{img:'art/sprites/lurker.webp',n:'Bog Lurker',suit:'C',hp:18,spd:1,deck:{miregrab:4,coil:3},late:{miregrab:3,coil:2,grasp:2,stonebreaker:2}},
 leech:{img:'art/sprites/leech.webp',n:'Tide Leech',suit:'H',hp:14,spd:2,deck:{brine:3,leech:3,siphon:2,mirror:2}},
 imp:{img:'art/sprites/imp.webp',n:'Cinder Imp',suit:'D',hp:12,spd:3,deck:{ember:4,firebolt:2,flarecut:2,unmask:1}},
 shuffler:{img:'art/sprites/shuffler.webp',n:'Shuffler',suit:'X',hp:16,spd:2,deck:{wilddeal:4,cutdeck:3,unmask:1,toll:1}},
 warden:{img:'art/sprites/warden.webp',n:'Crossroads Warden',suit:'X',hp:40,spd:1,elite:1,deck:{pike:3,crush:2,shieldwall:2,toll:3}},
 deuce:{img:'art/sprites/deuce.webp',n:'The Pale Deuce',suit:'X',hp:50,spd:2,boss:1,deck:{wilddeal:3,gambit:3,reshuffle:2,cutdeck:2}}
};
// Stage rewards: a card id, or 'open' / 'pay' / 'rx' for the chosen suit's card.
const LEGS = ['Ditchwater Road','Mirefen','Cinderwood','The Joker’s Toll'];
const STAGES = [
 {n:'Waking Ditch',foes:['bandit'],rw:'strike',d:'You wake in a ditch with a sword and no name anyone will say.'},
 {n:'Crossroads Robbery',foes:['bandit','crow'],rw:'bandage',d:'A bandit and his trained crow work the crossroads.'},
 {n:'Crow-Field',foes:['crow','crow'],rw:'open',d:'Storm crows nest in the dead wheat. They don’t like visitors.'},
 {n:'Ditch Toll',foes:['bandit','bandit'],rw:'feint',d:'Two bandits charge for the road. They think you’re easy.'},
 {n:'The First Ally',foes:['bandit','lurker'],rw:'heavy',recruit:0,d:'Someone else is fighting on this road. Help them.'},
 {n:'Leech Ford',foes:['leech','leech'],rw:'ration',d:'The only ford across the Mirefen. Something drinks there.'},
 {n:'Sinking Path',foes:['lurker','leech'],rw:'pay',d:'The path sinks a little more with every step.'},
 {n:'Bog Hollow',foes:['lurker','lurker','leech'],rw:'expose',d:'A hollow full of things that wait under the water.'},
 {n:'Drowned Shrine',foes:['shuffler','leech'],rw:'sweep',d:'Joker cultists have defaced an old shrine.'},
 {n:'The Crossroads Warden',foes:['warden','bandit'],rw:'parry',recruit:1,kind:'elite',d:'A hulking toll-keeper who answers to the Joker’s coin.'},
 {n:'Burnt Mill',foes:['imp','imp'],rw:'rx',d:'Cinderwood begins. The mill still smoulders.'},
 {n:'Ember Kiln',foes:['imp','crow'],rw:'bandage',d:'Imps feed the kiln. Crows ride its heat.'},
 {n:'Charred Chapel',foes:['shuffler','imp'],rw:'feint',d:'A cultist preaches the reshuffle to a congregation of ash.'},
 {n:'Ash Ridge',foes:['imp','crow','bandit'],rw:'sweep',d:'The ridge road, and everything that hunts it.'},
 {n:'A Third Banner',foes:['lurker','imp','shuffler'],rw:null,recruit:2,d:'An ally is cornered at the ridge’s end.'},
 {n:'Cult Road',foes:['shuffler','shuffler'],rw:'heavy',d:'Masked pilgrims walk toward the courts.'},
 {n:'Mask Market',foes:['shuffler','crow','leech'],rw:'pay',d:'The cult trades in faces here.'},
 {n:'Torn Banners',foes:['lurker','imp','shuffler'],rw:'expose',d:'The courts’ banners, cut down and trampled.'},
 {n:'Gate of the Courts',foes:['bandit','shuffler','crow'],rw:'ration',d:'The last gate before the four courts.'},
 {n:'The Pale Deuce',foes:['deuce','shuffler','shuffler'],rw:'wildcard',recruit:3,kind:'boss',d:'The Joker’s herald. Defeat the Deuce and the fight ends.'}
];
// How much sturdier enemies are on each stage (1 = the HP listed in ENEMIES). Raise a number to make that stage harder.
const TOUGH = [1, 1, 1, 1, 1.5, 1.3, 1.4, 0.9, 1.65, 1.1, 2.3, 1.7, 2.4, 1.3, 1.6, 2.1, 1.1, 1.2, 1.1, 1.5];
// Extra damage on every enemy attack, per stage.
// Steady hand (v0.9): after STEADY_AFTER losses in a row on a stage not yet cleared, the defeat screen offers a retry
// with enemies at STEADY_HP of their health and the grade capped at B. Strong players still get the challenge; nobody stays stuck.
const STEADY_HP = 0.75, STEADY_AFTER = 2;
// Losses in a row on a stage the player hasn't cleared yet (s.lost, by stage index). A win clears it.
function noteLoss(s, i){ if(i < s.cleared) return 0; s.lost[i] = (s.lost[i]||0) + 1; store(s); return s.lost[i]; }
const FIERCE = [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2];
// Enemy skills on a stage: always-on effects, shown by name in the hit sums (red chips), the enemy pop-up in battle
// and the stage info on the map. For now the Discard has one, Fierce, from FIERCE above, on every enemy of the stage.
// The courts will give each enemy its own skills; the party's skill trees will show the same way (green chips).
// Each skill: k (key), n (name), lv (how much), x (what it does).
const foeSkills = i => FIERCE[i] ? [{k:'fierce', n:'Fierce', lv:FIERCE[i], x:`Their attacks deal ${FIERCE[i]} more damage on every hit.`}] : [];
// How strict the grade is, per stage. Grades start at 100: −25 per fallen ally, −6 for each round after `rounds`,
// and −1 for every `dmg` damage the party takes. Smaller numbers make an S harder to earn.
const GRADING = {
  rounds:[4, 4, 4, 4, 4, 4, 4, 4, 4, 3, 3, 3, 3, 3, 3, 4, 3, 3, 3, 6],
  dmg:   [6, 6, 6, 6, 5, 4, 4, 3.5, 3.5, 3, 3, 3, 3, 2.5, 2.5, 2.5, 2.5, 2.5, 2.5, 4]
};
const rewardId = (rw, suit) => rw==='open'?SUITS[suit].open:rw==='pay'?SUITS[suit].pay:rw==='rx'?SUITS[suit].rx:rw;
// Who may put a card in their deck: the hero takes Suitless + their suit; companions take their suit + Suitless.
function canUse(charId, cardId, save){
  const c = CARDS[cardId]; if(!c || c.enemy) return false;
  if(charId==='hero') return (c.s==='X' || c.s===save.hero.suit) && !(c.hero && c.s!==save.hero.suit);
  const m = COMPANIONS[charId]; return !c.hero && (c.s===m.suit || c.s==='X') && (!c.own || c.own===charId);   // class cards: their owner only
}
// Save format, versioned. localStorage can be missing in some viewers, so every access is wrapped.
const KEY = 'suitless.save', VER = 1;
let mem = null;
function fix(s){ if(s){ s.run ??= 'first';   // run: marks one playthrough in the play stats (saves from before the stats are all 'first')
  s.shards ??= 0; s.pity ??= 0; s.shop ??= null; s.fresh ??= {}; s.presets ??= {}; s.at ??= null; s.lit ??= s.cleared; s.lost ??= {};   // at: where the party stands on the map; lit: how far the road is lit
  if(!s.best){ s.best = {}; const L = peek(LOG, null);   // best: the best grade per stage (by index). Older saves fill it in from this playthrough's fights in the play log.
    for(const f of (L && L.fights) || []) if(f.run===s.run && f.r==='win' && f.g) noteBest(s, f.stage-1, f.g); }
  if(!s.found){ s.found = {}; for(const d of [s.owned, ...Object.values(s.decks)]) for(const k in d) s.found[k] = 1; } } return s; }
function load(){ try{ const s = JSON.parse(localStorage.getItem(KEY)); if(s && s.ver===VER) return fix(s); }catch(e){} return fix(mem); }
function store(s){ mem = s; try{ localStorage.setItem(KEY, JSON.stringify(s)); }catch(e){} }
function wipe(){ mem = null; try{ localStorage.removeItem(KEY); }catch(e){} }
function newGame(gender, name, suit){
  const deck = heroDeck(suit);
  const s = {ver:VER, run:Date.now().toString(36), hero:{gender, name:name||'Wanderer', suit}, cleared:0, recruits:[], party:[], owned:{...deck}, decks:{hero:{...deck}}, best:{}, shards:0, pity:0, shop:null, fresh:{}, presets:{}, found:Object.fromEntries(Object.keys(deck).map(k=>[k,1]))};
  store(s); return s;
}
function addCards(s, deck, isNew){ s.found ??= {}; s.fresh ??= {}; for(const [k,v] of Object.entries(deck)){ s.owned[k]=(s.owned[k]||0)+v; s.found[k]=1; if(isNew) s.fresh[k]=1; } }
// ---------- play stats ----------
// Every Discard fight is noted on this device so Adam can balance with real games. It holds no names, and it survives
// "Delete save", so several playthroughs add up. Finished fights are sent to Adam's Google Sheet (tools/sheet/) unless the
// player turns that off in the map menu. The Share button is still there as a backup.
const LOG = 'suitless.log', NOW = 'suitless.fight', LOGMAX = 600;
const peek = (k, none) => { try{ return JSON.parse(localStorage.getItem(k)) ?? none; }catch(e){ return none; } };
function keep(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ return false; } }
// A short code for the current balance. It changes by itself when enemies, difficulty, grading or cards change, so old and new results aren't mixed up.
function balance(){ let h = 7; for(const ch of JSON.stringify([ENEMIES, STAGES.map(s=>s.foes), TOUGH, FIERCE, GRADING, Object.values(CARDS).map(c=>[c.c, c.x])])) h = (h*31 + ch.charCodeAt(0)) | 0; return (h>>>0).toString(36); }
// The log, with a made-up code for this device so files from the same player can be matched up.
// Each fight gets a number (n) so the sheet can tell which ones it already has; `sent` is the last number it confirmed.
function getLog(){ let L = peek(LOG, null); if(!L){ L = {player:Date.now().toString(36), fights:[], next:0, sent:0}; keep(LOG, L); }
  if(L.next == null){ L.next = 0; L.sent = 0; for(const f of L.fights) f.n = ++L.next; keep(LOG, L); }   // logs from before sending existed
  return L; }
function addLog(f){ const L = getLog(); f.n = ++L.next; L.fights.push(f); if(L.fights.length>LOGMAX) L.fights.splice(0, L.fights.length-LOGMAX);
  while(!keep(LOG, L) && L.fights.length>20) L.fights.splice(0, 20);   // storage full: drop the oldest
  sendFights(); }
// A fight that was started and played but never finished (closed the game, went back to the map) is filed as 'left'.
function fileLeft(){ const f = peek(NOW, null); try{ localStorage.removeItem(NOW); }catch(e){} if(f && Object.keys(f.used).length) addLog({...f, r:'left'}); }
function fightStart(s, stage, guest, decks){
  fileLeft(); store(s);
  const f = {run:s.run, v:balance(), at:new Date().toISOString().slice(0,16), t0:Date.now(), suit:s.hero.suit, stage:stage+1, replay:stage<s.cleared, party:[...s.party], guest, decks, used:{}, chain:0, breaks:0};
  return f;
}
const fightSave = f => keep(NOW, f);
function fightEnd(f){ f.sec = Math.round((Date.now()-f.t0)/1000); delete f.t0; try{ localStorage.removeItem(NOW); }catch(e){} addLog(f); }
const logSkip = (s, stage) => addLog({run:s.run, v:balance(), at:new Date().toISOString().slice(0,16), suit:s.hero.suit, stage:stage+1, party:[...s.party], used:{}, r:'skip'});
// ---------- sending fights ----------
// The address of Adam's Google Sheet web app (see tools/sheet/fights-sheet.gs). Empty: nothing is sent.
const SEND_URL = 'https://script.google.com/macros/s/AKfycbwXqQhurdxAEPB3FbsQZ7wUpDBBZgUfyYBJdqjsGy21bf1yKYp3LV8HubJzL9ZSIm7usw/exec';
const SENDKEY = 'suitless.send';   // 'off' when the player has turned sending off
const sendOn = () => { try{ return localStorage.getItem(SENDKEY) !== 'off'; }catch(e){ return false; } };
function setSend(on){ try{ on ? localStorage.removeItem(SENDKEY) : localStorage.setItem(SENDKEY, 'off'); }catch(e){} if(on) sendFights(); }
let sending = false;
// Sends fights the sheet hasn't confirmed yet, 25 at a time. Offline or failed: they wait for the next fight or the next visit to the map.
// Testing on this computer (localhost, 127.0.0.1, Live Server) never sends, so test fights don't land in the sheet.
async function sendFights(){
  if(!SEND_URL || sending || !sendOn() || typeof fetch !== 'function' || typeof location === 'undefined' || /^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname) || location.protocol === 'file:') return;
  const L = getLog(), todo = L.fights.filter(f => f.n > (L.sent||0)).slice(0, 25);
  if(!todo.length) return;
  sending = true; let done = false;
  try{
    const body = JSON.stringify({game:'suitless', version:1, player:L.player, fights:todo}), opts = {method:'POST', body, headers:{'Content-Type':'text/plain'}, keepalive:body.length < 60000};
    // Only a clear answer from the sheet counts: 'ok', or 'bad' (it refused them, so sending again won't help).
    // Anything else (no answer, an error page) and the fights stay on the phone for next time; the sheet ignores repeats.
    const r = await fetch(SEND_URL, opts), t = (await r.text()).trim();
    done = r.ok && (t==='ok' || t==='bad');
    if(done){ const M = getLog(); M.sent = Math.max(M.sent||0, todo.at(-1).n); keep(LOG, M); }
  }catch(e){}
  sending = false;
  if(done && getLog().fights.some(f => f.n > getLog().sent)) sendFights();
}
// The file to share: every noted fight, plus where the current save stands (decks and cards, not the name).
function playStats(){
  const L = getLog(), s = load();
  return {game:'suitless', version:1, ...L, now:s && {run:s.run, suit:s.hero.suit, cleared:s.cleared, recruits:s.recruits, party:s.party, decks:s.decks, owned:s.owned, shards:s.shards}};
}
// Clearing a stage: grant its reward and any recruit. Used by the map's playtest button now, and by battles later.
function clearStage(s, i){
  if(i!==s.cleared) return null;
  const st = STAGES[i], got = [];
  const rid = rewardId(st.rw, s.hero.suit);
  if(rid){ addCards(s,{[rid]:1},true); got.push(CARDS[rid].n); }
  if(st.recruit!=null){
    const id = recruitAt(s, st.recruit), m = COMPANIONS[id];
    s.recruits.push(id); addCards(s, m.deck); s.decks[id] = {...m.deck};
    if(s.party.length<2) s.party.push(id);
    got.unshift(`${m.n} joins`);
  }
  s.cleared++; store(s); return got;
}
// ---------- Rewards (v0.8): first-clear card, a random drop every win, Card Shards, the shop ----------
const RAR = ['Common','Rare','Epic','Legendary'];
const ODDS = {S:[55,33,10,2], A:[65,28,6,1], B:[75,21,4,0], C:[85,14,1,0], D:[95,5,0,0]};
const WIN_SHARDS = {S:10, A:9, B:8, C:7, D:5};
const DUST = {Common:5, Rare:15, Epic:40, Legendary:100};
const PRICE = {Common:20, Rare:60, Epic:160};
const PACK_PRICE = 50, PITY = 8, STOCK = 8;
const roster = s => ['hero', ...s.recruits];
// Everything a player can earn here: any non-enemy card someone on the roster can use.
const pool = s => Object.keys(CARDS).filter(k => !CARDS[k].enemy && roster(s).some(id => canUse(id, k, s)));
const pick = a => a[Math.floor(Math.random()*a.length)];
function rollRarity(w){ let r = Math.random()*w.reduce((a,b)=>a+b,0); for(let i=0;i<w.length;i++){ if((r-=w[i])<0) return i; } return 0; }
// One card of a rarity index from the pool; falls back a tier (with 5 bonus shards a step) when that tier is empty.
function cardOf(s, ri){
  const P = pool(s); let bonus = 0;
  for(let i=ri;i>=0;i--){ const c = P.filter(k=>CARDS[k].r===RAR[i]); if(c.length) return {id:pick(c), bonus}; bonus += 5; }
  return {id:null, bonus};
}
function grant(s, id){ if(id) addCards(s, {[id]:1}, true); }
function rollDrop(s, grade){
  let ri = rollRarity(ODDS[grade]||ODDS.B);
  if(ri===0 && s.pity>=PITY-1) ri = 1;            // pity: the 8th dry win in a row upgrades to Rare+
  const d = cardOf(s, ri);
  s.pity = CARDS[d.id] && CARDS[d.id].r!=='Common' ? 0 : s.pity+1;
  grant(s, d.id); return d;
}
function openPack(s){
  const out = [rollDrop(s,'B'), rollDrop(s,'B')];
  const d = cardOf(s, 1 + rollRarity([80,17,3])); grant(s, d.id); out.push(d);   // one guaranteed Rare+
  return out;
}
// Called on any win (and by the map's playtest skip). Returns what was earned for the victory screen.
// ---------- grades ----------
// Best first. A stage's best grade shows on its seal on the map; S seals turn gold.
const GRADES = 'SABCD';
function noteBest(s, i, g){ s.best ??= {}; const was = s.best[i]; if(GRADES.includes(g) && (!was || GRADES.indexOf(g) < GRADES.indexOf(was))) s.best[i] = g; return was || null; }
// What an S asks for on stage i: win by this round with nobody fallen, taking at most this much damage.
// Matches the score in battle.html (S is 90+: each round past the free ones costs 6, each GRADING.dmg damage costs 1).
const sNeeds = i => ({rounds:GRADING.rounds[i], dmg:Math.ceil(11*GRADING.dmg[i])-1});
function winRewards(s, i, grade){
  const st = STAGES[i], first = i===s.cleared, R = {first:[], firstId:null, drop:null, shards:0, pack:null};
  delete s.lost[i];
  R.was = noteBest(s, i, grade); R.best = s.best[i];   // was: the best grade before this fight (null on the first win)
  if(first){ R.firstId = rewardId(st.rw, s.hero.suit) || null; R.first = clearStage(s, i) || []; }
  R.drop = rollDrop(s, grade);
  R.shards = (WIN_SHARDS[grade]||8) * (st.kind==='boss'?3:st.kind==='elite'?2:1) + R.drop.bonus;
  if(first && st.kind){ R.pack = openPack(s); R.shards += R.pack.reduce((a,d)=>a+d.bonus,0); }
  s.shards += R.shards; store(s); return R;
}
// Copies of a card not in any deck.
const free = (s, k) => (s.owned[k]||0) - roster(s).reduce((a,id)=>a+((s.decks[id]||{})[k]||0),0);
function dust(s, k, n=1){ n = Math.min(n, free(s,k)); if(n<=0) return 0; s.owned[k]-=n; if(!s.owned[k]) delete s.owned[k]; const g = DUST[CARDS[k].r]*n; s.shards += g; store(s); return g; }
// Extras = free copies beyond 3 owned (no deck can hold more than 3).
const extras = s => Object.keys(s.owned).map(k=>[k, Math.min(free(s,k), s.owned[k]-3)]).filter(([,n])=>n>0);
// Eight cards: one in the suit of each companion who has joined, and the rest for the hero (Suitless or their own suit).
function stock(s){
  if(!s.shop || s.shop.at!==s.cleared || s.shop.v!==2){
    const P = pool(s).filter(k=>CARDS[k].r!=='Legendary'), out = [];
    const add = f => { const c = P.filter(k => !out.includes(k) && f(k)); if(c.length) out.push(pick(c)); return c.length; };
    for(const id of s.recruits) add(k => CARDS[k].s===COMPANIONS[id].suit && canUse(id, k, s));
    while(out.length<STOCK && add(k => canUse('hero', k, s)));
    s.shop = {at:s.cleared, stock:out, v:2}; store(s);
  }
  return s.shop.stock;
}
function buy(s, k){ const p = PRICE[CARDS[k].r]; if(!p || s.shards<p || !s.shop.stock.includes(k)) return false; s.shards-=p; grant(s,k); s.shop.stock = s.shop.stock.filter(x=>x!==k); store(s); return true; }
function buyPack(s){ if(s.shards<PACK_PRICE) return null; s.shards-=PACK_PRICE; const r = openPack(s); s.shards += r.reduce((a,d)=>a+d.bonus,0); store(s); return r; }
// Where a card comes from, for the collection's unfound cards.
function source(s, k){
  const c = CARDS[k], out = [];
  if(c.hero && c.s!==s.hero.suit) return `Only for a ${SUITS[c.s].n} hero`;
  if(heroDeck(s.hero.suit)[k]) out.push('Your starting deck');
  for(const [id,m] of Object.entries(COMPANIONS)) if(m.deck[k]) out.push(`Comes with ${m.n}`);
  STAGES.forEach((st,i)=>{ if(rewardId(st.rw, s.hero.suit)===k) out.push(`First clear of stage ${i+1}, ${st.n}`); });
  const usable = roster(s).some(id=>canUse(id,k,s));
  if(usable) out.push(c.r==='Legendary' ? 'Rare drops and packs' : 'Random drops, packs and the market');
  else { const m = Object.values(COMPANIONS).find(m=>m.suit===c.s); out.push(m ? `Drops once ${m.n} joins` : 'Drops later'); }
  return out.join(' · ');
}
// A Discard stage's battle backdrop: one per leg, the Deuce's arena for stage 20 (index 19).
const stageBg = i => `art/backgrounds/bg-${i===19 ? 'deuce' : ['ditchwater','mirefen','cinderwood','jokerstoll'][Math.floor(i/5)]}.webp`;
// Every picture a fight at stage i will show for this save: backdrop, figures, portraits and the party's small card art.
// The map starts loading these when a seal is tapped, so the battle opens already painted.
function stageArt(s, i){
  const st = STAGES[i], ids = ['hero', ...s.party]; if(st.recruit!=null){ const g = recruitAt(s, st.recruit); if(!ids.includes(g)) ids.push(g); }
  const cards = ids.flatMap(id => [...Object.keys(s.decks[id] || (COMPANIONS[id] && COMPANIONS[id].deck) || {}), 'ult-'+id])
    .map(k => CARDS[k] && CARDS[k].img ? CARDS[k].img : k.startsWith('ult-') ? `art/cards/${k}.webp` : null).filter(Boolean)
    .map(p => p.replace(/^art\/cards\//, 'art/cards/small/'));
  return [stageBg(i), ...st.foes.map(f => ENEMIES[f].img), ...ids.map(id => id==='hero' ? heroImg(s) : COMPANIONS[id].img), ...ids.map(id => portraitOf(s, id)), ...cards].filter(Boolean);
}
const heroImg = s => s.hero.gender==='girl' ? 'art/sprites/hero-girl.webp' : 'art/sprites/hero.webp';
// Head-and-shoulders portraits for avatars. id: 'hero' or a companion id.
const portraitOf = (s, id) => id==='hero' ? (s.hero.gender==='girl' ? 'art/portraits/hero-girl.webp' : 'art/portraits/hero.webp') : COMPANIONS[id] && !COMPANIONS[id].img ? placeholderArt(id) : `art/portraits/${id}.webp`;
// A card face: the art when it exists, otherwise a drawn card with the text printed (the "Option 2" layout).
const esc = t => String(t).replace(/[&<>"]/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const TICON = {
 Attack:'<svg viewBox="0 0 24 24"><path d="M4 3l6.5 6.5-1.4 1.4L3 4.8V3h1zm16 0h1v1.8l-9.5 9.5 1.6 1.6-1.4 1.4-1.6-1.6-2.8 2.8 1 1-1.4 1.4-1-1-1.6 1.6L3 20.1l1.6-1.6-1-1L5 16.1l1 1 2.8-2.8-1.6-1.6 1.4-1.4 1.6 1.6L19.2 3H20zm-5.1 10.6l1.4-1.4 2.6 2.6 1-1 1.4 1.4-1 1 1.7 1.7L20.6 21l-1.7-1.7-1 1-1.4-1.4 1-1z"/></svg>',
 Reaction:'<svg viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5zm1 4l-5 7h3.5l-1 5 5-7H12z"/></svg>',
 Item:'<svg viewBox="0 0 24 24"><path d="M9 3h6l-1.5 3.2c3.5 1.3 6.5 5 6.5 9.3 0 3-2.4 5.5-8 5.5s-8-2.5-8-5.5c0-4.3 3-8 6.5-9.3z"/></svg>',
 Ultimate:'<svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.2l7.1-.6z"/></svg>'
};
// A card face from parts: framed art plus printed cost, type icon, name and rules text.
// Ultimates (battle.html) fill the cost spot with their meter instead: o.ch is what to show there, o.ca how to read it aloud.
// A no-break space keeps "block" and its number on the same line ("block 5" never splits).
// Cards on screen use the small copy of their picture (art/cards/small/, made by tools/thumbs.mjs); pass 'full' in cls
// for the big zoomed card. If a small copy is missing, the picture falls back to the full one.
const small = img => img.replace(/^art\/cards\//, 'art/cards/small/');
function faceHTML(o, cls=''){
  const full = /\bfull\b/.test(cls), pic = full ? o.img : small(o.img);
  return `<span class="cf ${cls}" role="img" aria-label="${esc(o.n)}, ${o.ca || o.c + ' energy'} ${o.t}: ${esc(o.x)}"><img src="${pic}" alt=""${full ? '' : ' loading="lazy"'} draggable="false"${pic !== o.img ? ` onerror="this.onerror=null;this.src='${o.img}'"` : ''}><i class="cf-c">${o.ch ?? o.c}</i><i class="cf-t">${TICON[o.t]||''}</i><b class="cf-n${o.n.length>15?' long':''}">${esc(o.n)}</b><span class="cf-x${o.x.length>58?' long':''}">${esc(o.x).replace(/block (\d)/g,'block\u00a0$1')}</span></span>`;
}
function cardFace(id, cls=''){
  const c = CARDS[id], S = SUITS[c.s];
  if(c.img) return faceHTML(c, cls);
  return `<span class="drawn r-${c.r.toLowerCase()} ${cls}" style="--sc:${S.card}" role="img" aria-label="${esc(c.n)}, ${c.c} energy: ${esc(c.x)}"><i class="da" style="color:${S.col}">${S.g}</i><i class="dc">${c.c}</i><b class="dn">${esc(c.n)}</b><span class="dx">${esc(c.x)}</span><i class="dt">${c.t} · ${c.r}</i></span>`;
}

// ---------- Keywords: tap a gold word in a zoomed card's text to see what it means ----------
// One list for every page, so camp, rewards and battle never disagree. Each entry: [name, pattern, meaning].
// Keep these in step with the battle rules (battle.html applyStatus, attack, findReaction) and its Rules panel.
const KEYWORDS = [
  ['When attacked', /When attacked/, 'A reaction. Set it face-down in this character’s slot. It is revealed and used up the next time an enemy attacks this character. Until then, they can’t set another.'],
  ['If enemy attacks', /If (?:an )?enemy attacks/, 'A reaction that guards the whole party. It is revealed and used up the next time an enemy attacks any of your characters, unless that character has a reaction of their own set. A card that works several times stays set until its last use. Until then, its owner can’t set another.'],
  ['Set reaction', /set reaction/, 'A face-down reaction waiting in a character’s slot. Enemy reactions show as a card back.'],
  ['Fierce', /\bFierce\b/, 'An enemy skill: every hit of their attack cards deals more damage, +1 from stage 6 and +2 from stage 16. It shows as a red chip in the sums on the card panel.'],
  ['Statuses', /\bstatus(?:es)?\b/, 'Burning, Soaked, Shocked, Rooted and Marked. Each suit applies one: Hearts Soaked, Diamonds Burning, Clubs Rooted, Spades Shocked, Suitless Marked.'],
  ['Burning', /\bBurning\b/, 'The bearer takes 2 damage at the end of each of its turns, for 2 turns. If it is also Rooted it burns for 4 instead (Wildfire). Soaked puts it out.'],
  ['Soaked', /\bSoak(?:ed)?\b/, 'Lasts 2 turns. Lightning against a Soaked target is Conducted: +50% damage, and the shock jumps to another Soaked foe. Soaked and Burning cancel each other.'],
  ['Shocked', /\bShocked\b/, 'The bearer’s next card costs 1 more energy (ultimates too). Shocked and Rooted cancel each other.'],
  ['Rooted', /\bRoot(?:ed)?\b/, 'The bearer acts last in the next round’s turn order. Lasts 2 turns. If it is also Burning, the fire deals 4 a turn instead of 2 (Wildfire). Rooted and Shocked cancel each other.'],
  ['Inspired', /\bInspired\b/, 'A helpful status. The bearer’s next card costs 1 less energy (ultimates don’t use it up). It doesn’t stack: a second one fizzles. Inspired and Shocked cancel each other.'],
  ['Hushed', /\bHushed\b/, 'The bearer’s next hit deals 2 less, then Hushed is used up.'],
  ['Marked', /\bMark(?:ed)?\b/, 'The next physical hit on the bearer deals +3, then the Mark is used up.'],
  ['Chain', /\bchain\b/, 'Grows by 1 each time a different party member plays a card. It breaks when a party member ends their turn without playing one, and some enemy cards cut it shorter. Each new link also fills the ultimate meter.'],
  ['Block', /\bblock\b/, 'Takes that much off the damage of the hit that set the reaction off.'],
  ['Conducted', /\bConducted\b/, 'Lightning against a Soaked target: +50% damage, and the shock jumps to another Soaked foe.'],
  ['Wildfire', /\bWildfire\b/, 'Burning on a Rooted target deals 4 damage a turn instead of 2.'],
];
const KW_ANY = new RegExp(KEYWORDS.map(k => k[1].source).join('|'), 'g');
// Rules text as HTML with every keyword turned into a tappable gold button.
function kwText(x){
  return esc(x).replace(KW_ANY, m => { const k = KEYWORDS.find(e => e[1].test(m)); return `<button type="button" class="kw" data-kw="${k[0]}" aria-expanded="false">${m}</button>`; });
}
// The definition pop-up: opens under the tapped word (or above it if there's no room), closes on the next tap or Escape.
function kwClose(){
  const p = document.getElementById('kwpop'); if(!p) return false;
  p.remove(); document.querySelectorAll('.kw[aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded','false'));
  return true;
}
function kwOpen(btn){
  const k = KEYWORDS.find(e => e[0] === btn.dataset.kw); if(!k) return;
  const p = document.createElement('div'); p.id = 'kwpop'; p.setAttribute('role','dialog'); p.setAttribute('aria-label', k[0]);
  p.innerHTML = `<b>${k[0]}</b><p>${k[2]}</p><em>Tap anywhere to close</em>`;
  document.body.appendChild(p); btn.setAttribute('aria-expanded','true');
  const r = btn.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight, vw = innerWidth, vh = innerHeight;
  p.style.left = Math.max(8, Math.min(vw - w - 8, r.left + r.width/2 - w/2)) + 'px';
  p.style.top = (r.bottom + 8 + h <= vh - 8 ? r.bottom + 8 : Math.max(8, r.top - 8 - h)) + 'px';
}
// Runs before each page's own click handler (capture phase): while a definition is open, the next tap only closes it.
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('click', e => {
    const btn = e.target.closest && e.target.closest('.kw');
    const wasOpen = document.getElementById('kwpop'), same = btn && btn.getAttribute('aria-expanded') === 'true';
    if (kwClose() || btn) { e.stopImmediatePropagation(); e.preventDefault(); }
    if (btn && !(wasOpen && same)) kwOpen(btn);
  }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && kwClose()) e.stopImmediatePropagation(); }, true);
}
// Styles for drawn cards; pages add this once.
const CARD_CSS = `.cf{position:relative;display:block;width:100%;aspect-ratio:4/7;container-type:inline-size;border-radius:8px;overflow:hidden;text-align:center;font-style:normal;color:#2a2116}
.cf>img{display:block;width:100%;height:100%;object-fit:cover;border-radius:inherit}
.cf i{font-style:normal}
.cf-c{position:absolute;left:11.7%;top:7.1%;width:15%;height:10.6%;display:grid;place-items:center;font:700 13cqi/1 Cinzel,Georgia,serif;color:#2a2116;text-shadow:0 1px 0 rgba(255,255,255,.35)}
.cf-t{position:absolute;left:73.6%;top:7.1%;width:15%;height:10.6%;display:grid;place-items:center}
.cf-t svg{width:86%;height:86%;fill:#2a2116;opacity:.9}
.cf-n{position:absolute;left:12%;right:12%;top:69.2%;height:7.6%;display:grid;place-items:center;font:700 7.6cqi/1.05 Cinzel,Georgia,serif;color:#fbf5e6;text-shadow:0 1px 2px rgba(0,0,0,.85),0 0 6px rgba(0,0,0,.5);letter-spacing:.01em}
.cf-n.long{font-size:6.4cqi}
.cf-x{position:absolute;left:13%;right:13%;top:78.9%;height:12.4%;display:grid;place-items:center;font:600 6.6cqi/1.2 "Crimson Text",Georgia,serif;color:#2a2116}
.cf-x.long{font-size:5.8cqi}
.drawn{position:relative;display:flex;flex-direction:column;aspect-ratio:4/7;width:100%;border-radius:8px;background:var(--sc);padding:5%;box-shadow:0 3px 8px rgba(0,0,0,.6);overflow:hidden;text-align:center;container-type:inline-size;color:#231d14}
.drawn i{font-style:normal}
.drawn .da{flex:1;border-radius:4px;background:radial-gradient(circle at 50% 45%,#3a3a34,#16150f 80%);display:grid;place-items:center;color:var(--sc);font-size:34cqi;line-height:1;box-shadow:inset 0 0 0 2px rgba(0,0,0,.35)}
.drawn .dc{position:absolute;top:4%;left:5%;width:24cqi;height:24cqi;border-radius:22%;background:#e6dcc4;border:2px solid rgba(0,0,0,.35);font:700 15cqi/1 Georgia,serif;display:grid;place-items:center}
.drawn .dn{margin:4% -5% 0;padding:3% 4%;background:rgba(0,0,0,.18);font:700 11.5cqi/1.1 Georgia,"Crimson Text",serif;color:#fbf5e6;text-shadow:0 1px 2px rgba(0,0,0,.7)}
.drawn .dx{margin:4% 0 6%;min-height:27%;padding:5% 4%;border-radius:4px;background:#e6dcc4;font:600 9.5cqi/1.2 Georgia,"Crimson Text",serif;display:grid;place-items:center}
.drawn .dt{position:absolute;left:0;right:0;bottom:1.5%;font-size:7cqi;color:rgba(0,0,0,.55);font-weight:700;letter-spacing:.04em;text-transform:uppercase}
.drawn.r-rare{box-shadow:inset 0 0 0 3px rgba(255,255,255,.35),0 3px 8px rgba(0,0,0,.6)}
.drawn.r-epic{box-shadow:inset 0 0 0 3px #a68af0,0 3px 8px rgba(0,0,0,.6)}
.drawn.r-legendary{box-shadow:inset 0 0 0 4px #d8b25a,inset 0 0 0 6px #6b4f12,0 3px 8px rgba(0,0,0,.6)}
.kw{font:inherit;color:#e9c87a;background:none;border:0;padding:0;margin:0;cursor:help;position:relative;text-decoration:underline dotted #d8b25a 1.5px;text-underline-offset:3px}
.kw::before{content:"";position:absolute;inset:-10px -3px}
.kw[aria-expanded="true"]{color:#fff;text-decoration-style:solid}
.kw:focus-visible{outline:2px solid #d8b25a;outline-offset:2px;border-radius:2px}
#kwpop{position:fixed;z-index:95;width:max-content;max-width:min(300px,calc(100vw - 16px));background:#0b100d;border:1px solid #d8b25a;border-radius:10px;padding:10px 12px;box-shadow:0 10px 30px rgba(0,0,0,.75);text-align:left;font:14px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;color:#ece4d2}
#kwpop b{display:block;font:700 14px Cinzel,Georgia,serif;color:#d8b25a;margin-bottom:4px}
#kwpop p{margin:0}
#kwpop em{display:block;margin-top:6px;font-style:normal;font-size:11px;color:#a29f91}`;
// v0.8 art: every card has a framed illustration; the game prints name, cost, type and text on it.
for (const k of Object.keys(CARDS)) if(CARDS[k].img !== null) CARDS[k].img = `art/cards/${k}.webp`;   // img: null = no art yet (v0.9 court cards): drawn instead
return {DEV,recruitTest,placeholderArt,STEADY_HP,STEADY_AFTER,noteLoss,stageBg,stageArt,foeSkills,faceHTML,kwText,KEYWORDS,portraitOf,source,roster,RAR,ODDS,DUST,PRICE,PACK_PRICE,winRewards,GRADES,sNeeds,rollDrop,openPack,dust,extras,free,stock,buy,buyPack,pool,CARDS,SUITS,PARTNER,COMPANIONS,BYSUIT,recruitOrder,recruitAt,heroDeck,ENEMIES,LEGS,STAGES,TOUGH,FIERCE,WILY,GRADING,fightStart,fightSave,fightEnd,logSkip,playStats,sendFights,sendOn,setSend,rewardId,canUse,load,store,wipe,newGame,clearStage,heroImg,cardFace,CARD_CSS,esc};
})();
