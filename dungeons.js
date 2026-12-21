// Suitless: the dungeons (v0.9). Two in each court. Their bosses, the fights on the way down, the boons and how hard they are.
// Every page loads this file after courts.js and before data.js, which joins it to the rest of the game.
//
// How a dungeon works: a run of three fights. Fights 1 and 2 are drawn from `fights` (never the same one twice in a run), fight 3 is
// always the boss. Health carries over between fights, and after fights 1 and 2 the player picks one of two boons.
// The first dungeon of a court opens after stage 10, the second after the Queen (stage 14).
window.DUNGEONS = (() => {
// Inside the game every dungeon fight has a number after the courts' stages: 7 per dungeon, in this order. Never change the order.
const LIST = ['S1', 'S2', 'H1', 'H2', 'D1', 'D2', 'C1', 'C2', 'J1'];   // J1: the finale, the Joker's Stage

// ---------- bosses' rules ----------
// The same idea as SKILLS in courts.js: battle.html does the work (look for fk( there); these are the words the player reads.
const SKILLS = {
  yoke:   o => `Deals ${o.n} more damage, but ${o.per} less for each status on it.`,
  chorus: o => `At the start of each round, heals ${o.n}, unless your chain reached ×${o.at} in the round before.`,
  twice:  () => 'The first attack card it plays each turn strikes again for half the damage.',
  cleave: () => 'Every attack it makes hits your whole party.',
  queue:  o => `At the start of every other round, the Clerk calls the next number, and a bailiff takes a fallen one’s place${o.heal ? `; the enemies heal ${o.heal}` : ''}.`,
  fever:  o => `Deals ${o.n} more damage with each round that passes. Becoming Soaked cools it right down.`,
  burnhand:o => `At the start of each round, it burns the dearest card in someone’s hand. That card is gone for the rest of the fight${o.heal ? `, and Quittance heals ${o.heal}` : ''}.`,
  relief: o => `Starts with a shield of ${o.n}, and gets it back at the start of every third round.`,
  // The finale.
  reshuffle:o => `At the start of every ${o.every === 2 ? 'other' : 'third'} round, your party’s hands are shuffled together and dealt out again. Anyone can play what they’re dealt.`,
  unname: () => 'Once, at the start of a round when he’s below half health, everything is forgotten: the chain, the ultimate meter and every status on both sides.',
  falter: () => 'Once, at the start of a round when they’re below half health, they remember something, and lose their next turn.',
};

// ---------- bosses ----------
// end: what the battle says when they're beaten, if it isn't "falls". The fight ends with them.
const ENEMIES = {
 wardkeeper:{img:'art/sprites/wardkeeper.webp',n:'The Wardkeeper',suit:'S',hp:50,spd:2,boss:1,deck:{crush:1,arcstrike:3,jolt:3,evileye:1,galepeck:3,graveward:1},sk:[['yoke','A Firm Hand',{n:5,per:2}]]},
 clerk:{img:'art/sprites/clerk.webp',n:'The Clerk of Mercies',tag:'The Clerk',suit:'S',hp:44,spd:1,boss:1,deck:{hexbolt:3,exposednerve:3,blight:1,badomen:1,arcstrike:3,graveward:1},sk:[['queue','Take a Number',{}]]},
 bailiff:{img:'art/sprites/duskguard.webp',n:'Bailiff',suit:'S',hp:13,spd:2,deck:{hexbolt:3,jolt:3,arcstrike:3,pike:2}},   // borrows the Dusk Guard picture
 petitioner:{img:'art/sprites/petitioner.webp',n:'Petitioner',suit:'S',hp:13,spd:2,deck:{hexbolt:3,jolt:3,arcstrike:3,pike:2}},
 choirmaster:{img:'art/sprites/choirmaster.webp',n:'The Choirmaster',suit:'H',hp:48,spd:2,boss:1,deck:{dirge:3,breaker:3,crashwave:2,undertow:3,counterpoint:1},sk:[['chorus','Once More, With Feeling',{n:8,at:5}]]},
 fever:{img:'art/sprites/fever.webp',n:'The Fever',suit:'H',hp:52,spd:3,boss:1,end:'lies still at last',deck:{flarecut:3,breaker:3,undertow:2,pike:3,ember:2},sk:[['fever','Burning Up',{n:2}]]},
 debtcollector:{img:'art/sprites/debtcollector.webp',n:'The Debt Collector',tag:'Collector',suit:'D',hp:48,spd:2,boss:1,deck:{toll:1,pike:1,flarecut:3,sparkslash:4,boobytrap:2},sk:[['twice','Paid Twice Over',{}]]},
 quittance:{img:'art/sprites/quittance.webp',n:'Quittance',suit:'D',hp:54,spd:2,boss:1,end:'burns itself out',deck:{flarecut:3,ember:3,blaze:2,firebolt:2,pyre:1,backdraft:1},sk:[['burnhand','Nothing Owed, Nothing Kept',{}]]},
 axemaster:{img:'art/sprites/axemaster.webp',n:'The Master of Axes',tag:'Axe Master',suit:'C',hp:52,spd:1,boss:1,deck:{coil:3,stonebreaker:3,thornlash:2,shieldbash:3,shieldwall:1},sk:[['cleave','Clear the Ground',{}]]},
 // The finale. Their ids aren't 'joker' and 'sibling' because the story uses those for the portraits.
 thesibling:{img:'art/sprites/sibling.webp',n:'Your Sibling',tag:'Sibling',suit:'X',hp:46,spd:3,elite:1,end:'lowers their guard',deck:{quickstrike:3,pike:3,arcstrike:2,sparkslash:2,breaker:2,feint:1,riposte:1},sk:[['evade','You Taught Them That',{n:4}],['falter','Something Familiar',{}]]},
 thejoker:{img:'art/sprites/joker.webp',n:'The Joker',suit:'X',hp:60,spd:2,boss:1,end:'puts down the cards',deck:{wilddeal:3,gambit:2,cutdeck:2,arcstrike:2,flarecut:2,breaker:2,stonebreaker:2},sk:[['reshuffle','The Reshuffle',{every:2}],['unname','The Unnaming',{}]]},
 ladonwatch:{img:'art/sprites/ladonwatch.webp',n:'The Lad on Watch',tag:'The Lad',suit:'C',hp:46,spd:1,boss:1,end:'stands down',deck:{pike:4,shieldbash:3,rootsnare:2,briarwall:1,turnblade:1,crush:1},sk:[['relief','Nobody’s Relieved Me',{n:14}]]},
};

// ---------- the dungeons ----------
// n: its name. opens: how many of the court's stages must be cleared. who: the companion it's about, who gets `card` the first time you win.
// d: one line for the map. boss: fight 3. fights: what fights 1 and 2 are drawn from (n name, foes, d one line).
const D = {
 S1:{court:'S', n:'The Cursed Wing', opens:10, who:'morrow', card:'cookscurse', d:'Where the Night Court kept Morrow, and the keeper who wrote the list of who to curse.',
  boss:{n:'The Wardkeeper',foes:['wardkeeper','whisperer'],d:'Still keeps the list. The cook is on it. Defeat the Wardkeeper and the run is won.'},
  fights:[
   {n:'The Long Corridor',foes:['nightblade','whisperer'],d:'Forty doors. Every one of them locks from the outside.'},
   {n:'The Feeding Hatch',foes:['courtthief','duskguard'],d:'Somebody still brings meals down here. Somebody still eats them.'},
   {n:'Chalk Circles',foes:['whisperer','whisperer'],d:'Practice marks. Some of them are very small.'},
   {n:'The Key Room',foes:['duskguard','nightblade'],d:'A hook for every door, and one hook empty.'},
   {n:'Birds in the Walls',foes:['raven','raven','nightblade'],d:'They learned to say the prisoners’ names.'},
   {n:'Doses',foes:['whisperer','courtthief'],d:'A trolley of small cups, each with a number on it.'}]},
 S2:{court:'S', n:'The Pardon Door', opens:14, who:'vesper', card:'ninedays', d:'As a child, Vesper waited here nine days to beg a pardon. The queue hasn’t moved since.',
  boss:{n:'The Clerk of Mercies',foes:['clerk','bailiff','bailiff'],d:'He has never refused a petition. He files them. Defeat the Clerk and the run is won.'},
  fights:[
   {n:'Take a Number',foes:['duskguard','whisperer'],d:'The next number to be called is four. Yours has five digits.'},
   {n:'The Cold Bench',foes:['nightblade','courtthief'],d:'Worn smooth. There are names scratched underneath.'},
   {n:'Lost Petitions',foes:['raven','whisperer','courtthief'],d:'Letters to the King, knee deep. The seals aren’t broken.'},
   {n:'The Clerk’s Window',foes:['whisperer','duskguard'],d:'“Back soon.” The ink has faded to brown.'},
   {n:'Night Queue',foes:['nightblade','raven'],d:'They sleep standing, so as not to lose their place.'},
   {n:'The Wrong Form',foes:['shuffler','nightblade'],d:'A man in a white mask offers to move you up the line.'}]},
 H1:{court:'H', n:'The Practice Rooms', opens:10, who:'lark', card:'newsong', d:'Where Lark was taught the welcome song, and who made sure it was sung that winter.',
  boss:{n:'The Choirmaster',foes:['choirmaster','singer'],d:'Beats time on the music stand, and never looks at the gate. Defeat the Choirmaster and the run is won.'},
  fights:[
   {n:'Scales',foes:['singer','heartguard'],d:'The same eight notes, for as long as anyone can remember.'},
   {n:'The Second Row',foes:['singer','tide'],d:'They only let you stop when you can’t hear yourself any more.'},
   {n:'Breathing Exercises',foes:['penitent','tide'],d:'Under water. It builds character, apparently.'},
   {n:'The Robing Room',foes:['almoner','singer'],d:'White robes in every size. The smallest are the most worn.'},
   {n:'A Wrong Note',foes:['heartguard','penitent'],d:'Somebody went flat. Somebody is being corrected.'},
   {n:'The Understudies',foes:['singer','almoner','penitent'],d:'All of them know every word. None of them know what it’s for.'}]},
 H2:{court:'H', n:'The Night Ward', opens:14, who:'maren', card:'vigil', d:'The bed Maren was turned away from. The patient in it never got the last dose.',
  boss:{n:'The Fever',foes:['fever','almoner'],d:'Seventeen when Maren last saw her, and burning up ever since. Defeat the Fever and the run is won.'},
  fights:[
   {n:'Visiting Hours',foes:['heartguard','almoner'],d:'There aren’t any. There’s a sign that says so, very politely.'},
   {n:'The Linen Store',foes:['tide','penitent'],d:'Clean sheets to the ceiling. The beds next door have none.'},
   {n:'The Dispensary',foes:['almoner','tide','singer'],d:'Every bottle is labelled with who mustn’t have it.'},
   {n:'Last Beds',foes:['penitent','penitent'],d:'The ward at the end, where the lamps aren’t lit.'},
   {n:'A Quiet Song',foes:['singer','almoner'],d:'They sing to the patients so nobody hears the coughing.'},
   {n:'The Wet Stair',foes:['heartguard','tide'],d:'The tide comes up this far, some nights.'}]},
 D1:{court:'D', n:'The Arrears Office', opens:10, who:'tamsin', card:'contraption', d:'Ten winters of bills for a gate Tamsin built at fourteen. Every one is stamped PAST DUE.',
  boss:{n:'The Debt Collector',foes:['debtcollector','assessor'],d:'Has come to collect. Will come again in a moment. Defeat the Debt Collector and the run is won.'},
  fights:[
   {n:'First Reminder',foes:['assessor','furnaceimp'],d:'A polite letter, nailed to the door with a knife.'},
   {n:'Second Reminder',foes:['gilded','trapwright'],d:'The same letter. A bigger knife.'},
   {n:'The Repossessed',foes:['forgehand','furnaceimp'],d:'Chairs, tools, a cradle. All of them tagged.'},
   {n:'Compound Interest',foes:['assessor','gilded'],d:'A room where the numbers are kept, so they can grow.'},
   {n:'The Waiting List',foes:['trapwright','furnaceimp','furnaceimp'],d:'Everyone Tamsin ever worked for, in order of what they’re owed.'},
   {n:'Final Notice',foes:['forgehand','gilded'],d:'Nobody has ever sent a second one of these.'}]},
 D2:{court:'D', n:'The Book Cellar', opens:14, who:'ash', card:'burnbooks', d:'Something under the Counting House has been eating the records. Ash would like a word with it.',
  boss:{n:'Quittance',foes:['quittance','furnaceimp'],d:'A fire demon that wipes out what people are owed by burning the proof. Defeat Quittance and the run is won.'},
  fights:[
   {n:'Warm Shelves',foes:['forgehand','assessor'],d:'The books at the back are too hot to touch.'},
   {n:'The Index',foes:['assessor','trapwright'],d:'Every name in the realm, with a page number. The pages are gone.'},
   {n:'Smoke Drawer',foes:['furnaceimp','furnaceimp','forgehand'],d:'Somebody files the ash. Alphabetically.'},
   {n:'The Binder’s Bench',foes:['gilded','forgehand'],d:'Half a book, still being sewn. The other half is already soot.'},
   {n:'Cold Cases',foes:['trapwright','gilded'],d:'Debts too old to collect. Somebody has been adding to them.'},
   {n:'White Masks Below',foes:['shuffler','furnaceimp'],d:'The cult brings it things to eat. It’s very grateful.'}]},
 C1:{court:'C', n:'The Felling Camp', opens:10, who:'rowan', card:'oldoak', d:'The old forest goes in at one end and comes out as gates. Rowan has come about the trees.',
  boss:{n:'The Master of Axes',foes:['axemaster','siegehand'],d:'Doesn’t look where the axe lands, so stand well back. Defeat the Master of Axes and the run is won.'},
  fights:[
   {n:'The Saw Line',foes:['siegehand','conscript'],d:'Two to a saw, a tree to an hour.'},
   {n:'Stump Field',foes:['hound','hound'],d:'It goes on past the hill. Rowan counts under their breath, and stops.'},
   {n:'The Bark Pile',foes:['speaker','conscript'],d:'Stripped and stacked. Some of it is still growing.'},
   {n:'Log Run',foes:['siegehand','hound'],d:'Keep out of the chute. They don’t shout before they let go.'},
   {n:'The Overseer’s Hut',foes:['briarknight','conscript'],d:'A map of the forest with most of it crossed out.'},
   {n:'The Last Stand',foes:['speaker','hound','conscript'],d:'Nine trees. They’ve been told it’s their turn on Thursday.'}]},
 C2:{court:'C', n:'The Bricked-Up Door', opens:14, who:'brannoc', card:'watchholds', d:'Nobody has opened it in ten winters. There’s a light under the bricks, and somebody is marching up and down.',
  boss:{n:'The Lad on Watch',foes:['ladonwatch','conscript'],d:'Nineteen years old, and on duty for ten winters. Defeat the Lad and the run is won.'},
  fights:[
   {n:'The Old Guardroom',foes:['conscript','briarknight'],d:'A card game, left halfway through. The dust has dealt itself in.'},
   {n:'Boot Store',foes:['conscript','conscript'],d:'Every pair the court took back. All of them polished.'},
   {n:'Under the Wall',foes:['speaker','siegehand'],d:'The roots are coming through. Nobody dares tell the Queen.'},
   {n:'The Dog Door',foes:['hound','briarknight'],d:'The hounds come as far as this, and sit, and wait for him.'},
   {n:'Standing Orders',foes:['siegehand','conscript'],d:'Painted on the wall in letters a foot high: THE GATE STAYS SHUT.'},
   {n:'Changing of the Guard',foes:['speaker','conscript','hound'],d:'They go round this stretch of wall. They won’t say why.'}]},
 // The finale. It opens with the fourth King, from the tent on the world map. Fight 1 is one of the first five, fight 2 is always the sixth.
 // No card: what you win is the choice of ending (ending.html).
 J1:{court:'J', n:'The Joker’s Stage', opens:0, who:null, card:null, d:'A patched tent in the middle of the realm. The lamps are lit, and everyone he ever took in is inside.',
  boss:{n:'The Joker',foes:['thejoker','shuffler','shuffler'],d:'One shuffle, and nobody has a suit, or a list, or a name. Defeat the Joker and it ends here.'},
  fights:[
   {n:'The Front Row',foes:['shuffler','shuffler','petitioner'],d:'They gave you the best seats. They’re standing in front of them.'},
   {n:'Turned Coats',foes:['briarknight','shuffler'],d:'A knight of the Briar Court, with the badge cut off. He opened a gate once too.'},
   {n:'The Tumblers',foes:['courtthief','nightblade','shuffler'],d:'They learned to fall in the Night Court. He taught them to land.'},
   {n:'The Fire Eaters',foes:['furnaceimp','forgehand','shuffler'],d:'The Gilded Court let them go when their hands got too burned to count.'},
   {n:'The Back of the Choir',foes:['singer','almoner','shuffler'],d:'The ones who couldn’t keep smiling. They sing better here.'},
   {n:'The Smallest Mask',foes:['thesibling','shuffler'],d:'They asked you not to follow.'}]},
};

// ---------- boons ----------
// After fights 1 and 2 the player is offered two of these, drawn at random, and keeps one. Boons last until the run ends, except `now`
// ones, which work at once. What each one does is in data.js (takeBoon: the now ones) and battle.html (look for boon( there).
const BOONS = {
  breath:  {n:'Catch Your Breath', now:1, x:'Everyone heals 10.'},
  dressing:{n:'Field Dressing',    now:1, x:'Whoever is hurt worst heals to full.'},
  warmup:  {n:'Warmed Up',         x:'Each fight starts with the ultimate meter at 3 of 5.'},
  thrift:  {n:'Light Purse',       x:'The party’s first card each round costs 1 less.'},
  edge:    {n:'Whetstone',         x:'Your party’s attacks deal 2 more damage.'},
  cover:   {n:'Borrowed Shields',  x:'Everyone starts each fight with a shield of 5.'},
  stores:  {n:'Raided Stores',     x:'Your party has 2 more energy in the first round of each fight.'},
  charm:   {n:'Lucky Charm',       x:'Once, a hit that would defeat the Suitless leaves them at 1 HP, then heals 10.'},
  rumour:  {n:'Word Gets Round',   x:'The enemies lose heart: they start with 20% less health.'},
  bark:    {n:'Oak Salve',         x:'Everyone starts each fight with Barkskin.'},
};

// ---------- rewards ----------
// Every win pays `shards`, and from the second win on a card from the court's own set. extra: after the first win, how often (%) a
// second dungeon also gives another copy of a Legendary of that court the player already has.
// finale: for beating the Joker the first time, finaleAgain: after that.
const PAY = {shards:25, extra:12, finale:200, finaleAgain:50};

// ---------- how hard it is ----------
// hp and bite (extra damage on every enemy hit, shown as Fierce): the six fights in the order above, then the boss.
// On top of that, a dungeon grows with the Kings already beaten exactly as its court does (step and fierce in courts.js).
// `node tools/playtest.mjs --only dungeontune` measures these and rewrites them.
const TUNE = {
 S1:{hp:[0.85,0.9,1.6,0.8,0.95,1.3,1.3], bite:[0,0,0,0,0,0,0]},
 S2:{hp:[1.2,0.75,0.9,1.25,1.15,1.1,1.85], bite:[0,0,0,0,0,0,0]},
 H1:{hp:[1.45,2,1.4,1.95,1.15,1.2,2.15], bite:[0,1,1,2,0,1,1]},
 H2:{hp:[2,1.55,1.4,1.2,1.95,1.5,2.5], bite:[1,1,2,1,2,1,2]},
 D1:{hp:[0.75,1.45,1.25,0.65,1.05,1.1,1.05], bite:[0,0,0,0,0,0,0]},
 D2:{hp:[0.6,0.85,0.9,1.15,1.55,2.4,1.6], bite:[0,0,0,0,0,0,0]},
 C1:{hp:[1.45,1.45,1.75,1.45,1.45,1.3,2.25], bite:[1,1,2,1,1,1,0]},
 C2:{hp:[1.35,1.75,2.1,1.35,1.4,1.3,1.85], bite:[1,1,1,1,1,1,1]},
 J1:{hp:[1.95,3.1,1.1,1.95,3.35,1.75,5.2], bite:[2,2,0,0,2,2,3]},   // raised by hand 21 December 2026 (Adam: too easy for a planned endgame party): crowds ×1.15, sibling and Joker ×1.25, the Joker's bite +1 (bots 25 / 9 a run). A dungeontune run recomputes these, so raise them again afterwards. A dungeontune run recomputes these.
};
return {LIST, SKILLS, ENEMIES, D, BOONS, PAY, TUNE};
})();
