// Suitless: the four courts (v0.9). Their enemies, the enemies' skills, the 20 stages of each court and how hard they are.
// Every page loads this file just before data.js, which joins it to the Discard's stages. To change a fight, change it here.
//
// How a court is laid out: stages 1-20. The Jack is stage 7, the court's companion joins after stage 10, the Queen is stage 14
// and the King is stage 20. Your own court always comes first; after that the player picks the order, and every court gets
// tougher with each King already beaten (`step` and `fierce` in TUNE below).
window.COURTS = (() => {
// Inside the game, stages are numbered straight through: 1-20 the Discard, then 20 for each court in this order.
// Saves remember stages by these numbers, so never change the order.
const ORDER = ['S', 'H', 'D', 'C'];

// ---------- enemy skills ----------
// Always-on effects. battle.html does the work (look for fk( there); the words the player reads are made here, so they always match
// the numbers. An enemy's `sk` list holds [key, the name players see, numbers].
const ST = {burning:'Burning', soaked:'Soaked', rooted:'Rooted', shocked:'Shocked', marked:'Marked', hushed:'Hushed', hexed:'Hexed', rigged:'Rigged'};
const nth = n => ['', 'every', 'every other', 'every third', 'every fourth'][n];
const SKILLS = {
  // when it attacks
  vs:     o => `Deals ${o.n} more damage to ${ST[o.st]} targets.`,
  grim:   o => `Deals ${o.n} more damage for each status on the target.`,
  early:  o => `Deals ${o.n} more damage to anyone who hasn’t acted yet this round.`,
  rage:   o => `Below half health, deals ${o.n} more damage.`,
  rally:  o => `While this enemy stands, the others deal ${o.n} more damage.`,
  thief:  () => 'Its first hit each turn steals 1 energy, even if blocked.',
  // when it's attacked
  evade:  o => `The first hit on it each round deals ${o.n} less.`,
  plate:  o => `Every hit on it deals ${o.n} less.`,
  guard:  o => `While this enemy stands, hits on the others deal ${o.n} less.`,
  spikes: o => `The first hit on it each turn costs the attacker ${o.n} HP.`,
  // at the start of its turn
  regen:  o => `Heals ${o.n} at the start of its turn.`,
  choir:  o => `At the start of its turn, every enemy heals ${o.n}.`,
  shed:   () => 'At the start of its turn, it shakes off one status.',
  bark:   o => `Gains Barkskin ${nth(o.every)} turn.`,
  // at the start of a round
  hoard:  o => `While this enemy stands, the enemies have ${o.n} more energy each round.`,
  tax:    o => `While this enemy stands, your party has ${o.n} less energy each round.`,
  decree: o => `At the start of ${nth(o.every)} round, your whole party becomes ${ST[o.st]}${o.heal ? `, and the enemies heal ${o.heal}` : ''}.`,
  gag:    o => `At the start of ${nth(o.every)} round, whoever played the chain’s last card is Silenced. The chain holds.`,
  // when the fight starts, and when it falls
  shield: o => `Starts the fight with a shield of ${o.n}.`,
  burst:  o => `When it falls, your whole party becomes ${ST[o.st]}.`,
  avenge: o => `When it falls, the others deal ${o.n} more damage for the rest of the fight.`,
  bequest:o => `When it falls, the others heal ${o.n}.`,
};

// ---------- enemies ----------
// deck: the same cards the players use, at the same numbers. img: null = no art yet (a drawn figure); some borrow a Discard picture for now.
// elite/boss: the fight ends when they fall.
const art = id => `art/sprites/${id}.webp`;
const ENEMIES = {
 // Spades: the Night Court. Quiet, quick and well informed: energy theft, curses and whoever acts too late.
 nightblade:{img:'art/sprites/nightblade.webp',n:'Night Blade',suit:'S',hp:18,spd:3,deck:{jolt:3,arcstrike:3,hamstring:2,unmask:2,toll:1},sk:[['early','Ambush',{n:2}]]},
 whisperer:{img:'art/sprites/whisperer.webp',n:'Whisperer',suit:'S',hp:18,spd:2,deck:{hexbolt:4,evileye:1,exposednerve:3,arcstrike:3,graveward:1},sk:[['grim','Tell-Tale',{n:1}]]},
 courtthief:{img:art('courtthief'),n:'Cutpurse',suit:'S',hp:16,spd:3,deck:{siphon:3,unmask:2,quickstrike:3,lightfingers:1,arcstrike:2},sk:[['thief','Quick Fingers',{}]]},
 duskguard:{img:'art/sprites/duskguard.webp',n:'Dusk Guard',suit:'S',hp:25,spd:1,deck:{pike:3,crush:2,shieldwall:2,jolt:3},sk:[['guard','Closed Ranks',{n:2}]]},
 raven:{img:art('crow'),n:'Court Raven',suit:'S',hp:14,spd:3,deck:{galepeck:4,arcstrike:3,chainlight:1},sk:[['evade','Hard to Hit',{n:3}]]},
 jackS:{img:'art/sprites/jackS.webp',n:'The Jack of Spades',suit:'S',hp:44,spd:3,elite:1,deck:{coupdegrace:1,hamstring:2,knife:3,siphon:2,veil:1,jolt:2},sk:[['early','First Blood',{n:2}],['thief','Light-Fingered',{}]]},
 queenS:{img:'art/sprites/queenS.webp',n:'The Queen of Spades',suit:'S',hp:54,spd:2,boss:1,deck:{queensverdict:2,evileye:2,exposednerve:3,contagion:2,graveward:1,hexbolt:2},sk:[['grim','Open Secrets',{n:1}],['shed','Nothing Sticks',{}]]},
 kingS:{img:'art/sprites/kingS.webp',n:'The King of Spades',suit:'S',hp:66,spd:1,boss:1,deck:{nightfall:2,badomen:2,crush:2,chainlight:2,arcstrike:3,veil:1},sk:[['gag','The King’s Silence',{every:3}],['evade','Out of Reach',{n:4}]]},

 // Hearts: the Tide Court. Songs, smiles and healing: they outlast you unless the right one falls first.
 tide:{img:art('tide'),n:'Tidecaller',suit:'H',hp:18,spd:2,deck:{brine:3,undertow:4,tidemend:2,mirror:1,crashwave:1},sk:[['choir','Tidesong',{n:2}]]},
 heartguard:{img:art('guard'),n:'Heartguard',suit:'H',hp:25,spd:1,deck:{pike:4,crush:3,shieldwall:1,tidecut:2},sk:[['guard','Sworn Shield',{n:2}]]},
 singer:{img:'art/sprites/singer.webp',n:'Court Singer',suit:'H',hp:16,spd:3,deck:{dirge:3,breaker:5,verse:1,counterpoint:1},sk:[['rally','Battle Hymn',{n:1}]]},
 penitent:{img:'art/sprites/penitent.webp',n:'Drowned Penitent',suit:'H',hp:22,spd:1,deck:{tidecut:3,breaker:4,crashwave:2},sk:[['vs','Pulled Under',{st:'soaked',n:2}]]},
 almoner:{img:'art/sprites/almoner.webp',n:'Almoner',suit:'H',hp:16,spd:2,deck:{tidemend:2,harmony:1,brine:3,undertow:4},sk:[['bequest','Last Alms',{n:6}]]},
 jackH:{img:'art/sprites/jackH.webp',n:'The Jack of Hearts',suit:'H',hp:46,spd:3,elite:1,deck:{stolenheart:1,undercurrent:3,dirge:3,breaker:2,mirror:1},sk:[['vs','Heartbreaker',{st:'soaked',n:2}],['shield','Charmed Life',{n:8}]]},
 queenH:{img:'art/sprites/queenH.webp',n:'The Queen of Hearts',suit:'H',hp:54,spd:2,boss:1,deck:{queenswaltz:2,crashwave:2,harmony:1,dirge:2,breakwater:1,breaker:3},sk:[['choir','Adored',{n:3}],['rally','Her Favour',{n:1}]]},
 kingH:{img:'art/sprites/kingH.webp',n:'The King of Hearts',suit:'H',hp:66,spd:1,boss:1,deck:{secondheart:1,redtide:2,crashwave:2,undertow:3,crush:2,breakwater:1},sk:[['decree','High Tide',{every:3,st:'soaked',heal:6}],['regen','Beloved',{n:3}]]},

 // Diamonds: the Gilded Court. Everything has a price: traps, fire and an empty purse.
 furnaceimp:{img:art('imp'),n:'Furnace Imp',suit:'D',hp:14,spd:3,deck:{ember:4,flarecut:3,firebolt:2},sk:[['burst','Goes Up in Flames',{st:'burning'}]]},
 gilded:{img:'art/sprites/gilded.webp',n:'Gilded Guard',suit:'D',hp:24,spd:1,deck:{pike:4,crush:2,shieldwall:2,sparkslash:3},sk:[['plate','Gold Plate',{n:1}]]},
 assessor:{img:'art/sprites/assessor.webp',n:'Assessor',suit:'D',hp:16,spd:2,deck:{toll:4,siphon:2,snarekit:2,sparkslash:2},sk:[['hoard','Compound Interest',{n:1}]]},
 trapwright:{img:'art/sprites/trapwright.webp',n:'Trapwright',suit:'D',hp:18,spd:2,deck:{tripwire:3,springblade:4,boobytrap:2,snarekit:1},sk:[['vs','Fine Print',{st:'rigged',n:2}]]},
 forgehand:{img:'art/sprites/forgehand.webp',n:'Forgehand',suit:'D',hp:22,spd:1,deck:{ember:3,flarecut:4,blaze:1},sk:[['vs','Bellows',{st:'burning',n:2}]]},
 jackD:{img:'art/sprites/jackD.webp',n:'The Jack of Diamonds',suit:'D',hp:45,spd:3,elite:1,deck:{heist:1,springblade:3,snarekit:2,siphon:2,flarecut:2,boobytrap:1},sk:[['thief','Sticky Fingers',{}],['spikes','Hidden Blades',{n:2}]]},
 queenD:{img:'art/sprites/queenD.webp',n:'The Queen of Diamonds',suit:'D',hp:54,spd:2,boss:1,deck:{queensransom:2,caltrops:2,tripwire:2,flarecut:3,torch:1,boobytrap:1},sk:[['hoard','Her Cut',{n:1}],['vs','Interest Due',{st:'burning',n:2}]]},
 kingD:{img:'art/sprites/kingD.webp',n:'The King of Diamonds',suit:'D',hp:66,spd:1,boss:1,deck:{toll:2,pyre:2,blaze:2,crush:2,flarecut:3,backdraft:1},sk:[['tax','Everything Has a Price',{n:1}],['decree','Furnace Day',{every:3,st:'burning'}]]},

 // Clubs: the Briar Court. Soldiers and old trees: they hold the line, and they remember who fell.
 conscript:{img:'art/sprites/conscript.webp',n:'Conscript',suit:'C',hp:19,spd:2,deck:{pike:4,shieldbash:3,shieldwall:2,miregrab:2},sk:[['avenge','For the Fallen',{n:1}]]},
 briarknight:{img:'art/sprites/briarknight.webp',n:'Briar Knight',suit:'C',hp:26,spd:1,deck:{stonebreaker:4,rootsnare:3,briarwall:2,crush:1},sk:[['guard','Shield Brothers',{n:2}]]},
 speaker:{img:'art/sprites/speaker.webp',n:'Grove Speaker',suit:'C',hp:17,spd:2,deck:{thornlash:3,barkhide:2,thornfield:3,brambleguard:2},sk:[['choir','Old Growth',{n:2}]]},
 hound:{img:'art/sprites/hound.webp',n:'Root Hound',suit:'C',hp:15,spd:3,deck:{miregrab:4,coil:4,stonebreaker:1},sk:[['vs','Pack Hunter',{st:'rooted',n:2}]]},
 siegehand:{img:art('siegehand'),n:'Siege Hand',tag:'Siege',suit:'C',hp:23,spd:1,deck:{earthsplit:2,coil:3,stonebreaker:3,shieldwall:1},sk:[['rage','Old Grudge',{n:3}]]},
 jackC:{img:'art/sprites/jackC.webp',n:'The Jack of Clubs',suit:'C',hp:48,spd:2,elite:1,deck:{timber:1,rootsnare:3,stonebreaker:3,turnblade:1,coil:2},sk:[['vs','Felling Cut',{st:'rooted',n:2}],['rage','Never Yields',{n:2}]]},
 queenC:{img:'art/sprites/queenC.webp',n:'The Queen of Clubs',suit:'C',hp:56,spd:1,boss:1,deck:{queensgarrison:2,ironwood:1,shieldslam:2,thornfield:2,briarwall:2,stonebreaker:2},sk:[['bark','Walls Within Walls',{every:2}],['guard','Her Garrison',{n:2}]]},
 kingC:{img:'art/sprites/kingC.webp',n:'The King of Clubs',suit:'C',hp:68,spd:1,boss:1,deck:{kingspeace:1,faultline:2,grudge:3,crush:2,rootsnare:2,bedrock:1},sk:[['decree','Hold Your Ground',{every:3,st:'rooted'}],['regen','Unmoved',{n:3}]]},
};

// ---------- the courts ----------
// name: what people call the court. legs: five stages each. recruit: who joins after stage 10; asks: who asks you to come here.
// sky/wall/lamp: colours for the drawn stand-in map and battle backdrops, until the art is made.
// Stages: n name, foes, rw the card for the first clear (null: extra shards instead), d one line for the map.
const COURTS = {
 S:{name:'The Night Court', say:'“I know a door into the Night Court. Several, actually. Shall we?”', home:'“Home. Keep your eyes and ears open, your name must be somewhere.”', recruit:'morrow', asks:'vesper', sky:['#0d0b1a','#2a2148'], wall:'#171329', lamp:'#a68af0',
  hook:'Where every secret in the realm is kept, and sold.',
  legs:['The Lampless Quarter','The Listening Halls','The Archive','The Quiet Throne'],
  stages:[
   {n:'The Lampless Gate',foes:['nightblade','raven'],rw:'exposednerve',d:'No torches, no guards. That is how you know you’re being watched.'},
   {n:'Rooftop Run',foes:['courtthief','raven'],rw:null,d:'The fastest way through the quarter is over it. The thieves know that too.'},
   {n:'Whisper Alley',foes:['whisperer','nightblade'],rw:'quickhands',d:'Somebody here says your name. It comes out as a cough.'},
   {n:'The Fence’s Den',foes:['courtthief','courtthief'],rw:null,d:'A shop that buys anything, including what you’re carrying.'},
   {n:'Changing of the Guard',foes:['duskguard','nightblade'],rw:'badomen',d:'Four minutes with nobody on the wall. Someone sold them the same four minutes.'},
   {n:'Raven Loft',foes:['raven','raven','whisperer'],rw:null,d:'Every letter in the realm passes through this loft. Most are opened.'},
   {n:'The Jack of Spades',foes:['jackS','courtthief'],rw:'coupdegrace',kind:'elite',d:'The court’s best knife, guarding the only door. Defeat the Jack and the fight ends.'},
   {n:'The Listening Hall',foes:['whisperer','whisperer','raven'],rw:null,d:'Speak softly. The walls were built to carry sound upstairs.'},
   {n:'Servants’ Stair',foes:['duskguard','courtthief'],rw:'hamstring',d:'Nobody looks at servants. Everybody here is paid to.'},
   {n:'The Cursed Ward',foes:['whisperer','nightblade','raven'],rw:null,recruit:'morrow',d:'A locked wing, and one prisoner they’re afraid to let out.'},
   {n:'Burned Shelves',foes:['shuffler','nightblade','courtthief'],rw:null,d:'The Archive’s last winter is ash. The cult got here first.'},
   {n:'Ink and Ash',foes:['whisperer','shuffler','nightblade'],rw:'contagion',d:'The clerks fight with what they know. They know a great deal.'},
   {n:'The Sealed Room',foes:['duskguard','duskguard','whisperer'],rw:'darkbargain',d:'Three locks, two guards and one drawer with no label.'},
   {n:'The Queen of Spades',foes:['queenS','whisperer'],rw:'queensverdict',kind:'boss',d:'She keeps everyone’s secrets, yours included. Defeat the Queen and the fight ends.'},
   {n:'A Quiet Corridor',foes:['nightblade','nightblade'],rw:'lightfingers',d:'It’s too quiet. It’s always too quiet here.'},
   {n:'The Night Watch',foes:['duskguard','duskguard','raven'],rw:null,d:'The King’s own guard. They haven’t spoken in years.'},
   {n:'The Pardon Room',foes:['shuffler','whisperer','courtthief'],rw:'darkharvest',d:'Petitioners wait here for mercy. The dust is thick.'},
   {n:'Blade Gallery',foes:['nightblade','courtthief','raven'],rw:'nightfall',d:'A hall of knives, one for each name the court has cut.'},
   {n:'The Last Door',foes:['duskguard','nightblade','whisperer'],rw:null,d:'Behind it, a King who hasn’t answered a question in ten winters.'},
   {n:'The King of Spades',foes:['kingS','duskguard'],rw:'kingssilence',kind:'boss',d:'He judges without a word. Defeat the King and the fight ends.'}]},
 H:{name:'The Tide Court', say:'“There are people in the Tide Court’s infirmary I never got to say goodbye to.”', home:'“The tide’s in. We can walk home from here, if you’re ready.”', recruit:'lark', asks:'maren', sky:['#0a1822','#1f5266'], wall:'#122a36', lamp:'#7cc4dc',
  hook:'The court that loves everyone, until they stop deserving it.',
  legs:['The Tidewalk','The Singing Rooms','The Infirmary','The Drowned Throne'],
  stages:[
   {n:'The Tidewalk',foes:['tide','heartguard'],rw:'breakwater',d:'The road in floods twice a day. Guards smile at you from the dry side.'},
   {n:'Blessing Queue',foes:['almoner','penitent'],rw:null,d:'People wait here for days to be told they’re loved.'},
   {n:'The Lovely Bridge',foes:['heartguard','singer'],rw:'undercurrent',d:'Flowers on the railings. Spears behind the flowers.'},
   {n:'Pilgrims’ Steps',foes:['penitent','penitent'],rw:null,d:'They climb on their knees. They’re told it helps.'},
   {n:'Low Water',foes:['tide','tide','heartguard'],rw:'overflow',d:'When the sea goes out you can see what the court throws in.'},
   {n:'The Guest Gate',foes:['heartguard','tide','almoner'],rw:null,d:'Everyone is welcome. Please leave your weapons and your questions.'},
   {n:'The Jack of Hearts',foes:['jackH','singer'],rw:'stolenheart',kind:'elite',d:'Charming, adored and very good with a blade. Defeat the Jack and the fight ends.'},
   {n:'The Singing Rooms',foes:['singer','tide','almoner'],rw:null,d:'The music never stops. It isn’t allowed to.'},
   {n:'Velvet Corridor',foes:['heartguard','penitent'],rw:'moonpull',d:'Soft carpet, so nobody hears who’s being led away.'},
   {n:'The Silent Stage',foes:['singer','singer','heartguard'],rw:null,recruit:'lark',d:'A singer who won’t sing is being taught a lesson.'},
   {n:'The Infirmary',foes:['almoner','tide','heartguard'],rw:null,d:'Rows of clean beds. A list on the door of who may have one.'},
   {n:'The Other Ward',foes:['penitent','penitent','almoner'],rw:'heldnote',d:'Not on any map. These beds aren’t clean.'},
   {n:'The Tapestry Hall',foes:['shuffler','singer','penitent'],rw:'redtide',d:'The champions of all four courts, in thread. One face is unpicked.'},
   {n:'The Queen of Hearts',foes:['queenH','tide'],rw:'queenswaltz',kind:'boss',d:'She weeps at every banishment. She also holds the door. Defeat the Queen and the fight ends.'},
   {n:'After the Music',foes:['singer','penitent'],rw:'secondheart',d:'The songs have stopped. Somebody will be punished for it.'},
   {n:'Salt Cellars',foes:['shuffler','shuffler','tide'],rw:null,d:'The cult has been tunnelling under the court for years.'},
   {n:'The Weeping Stair',foes:['heartguard','heartguard','singer'],rw:'wellspring',d:'The steps are wet. It isn’t the sea.'},
   {n:'Hall of Thanks',foes:['almoner','singer','heartguard'],rw:null,d:'Letters of gratitude, floor to ceiling. All in the same hand.'},
   {n:'High Water Mark',foes:['penitent','tide','singer'],rw:'encore',d:'The tide is coming in, and nobody is closing the doors.'},
   {n:'The King of Hearts',foes:['kingH','heartguard'],rw:'kingsblessing',kind:'boss',d:'He says he forgives you. He won’t say what for. Defeat the King and the fight ends.'}]},
 D:{name:'The Gilded Court', say:'“The ledger they burned your name out of is in the Gilded Court. I want to see it.”', home:'“Our court. They’ll have kept the ledger. They keep everything.”', recruit:'tamsin', asks:'ash', sky:['#1c0f08','#7a3b18'], wall:'#2c180d', lamp:'#f0b24a',
  hook:'Everything has a price here. Yours is written down somewhere.',
  legs:['The Coin Road','The Works','The Counting House','The Golden Throne'],
  stages:[
   {n:'The Coin Road',foes:['gilded','furnaceimp'],rw:'flashpoint',d:'Paved with money, and patrolled by people paid in promises.'},
   {n:'Toll Number One',foes:['assessor','furnaceimp'],rw:null,d:'The first of eleven. Receipts are extra.'},
   {n:'Auction Yard',foes:['assessor','gilded'],rw:'backdraft',d:'Going once: everything last winter’s debtors owned.'},
   {n:'Pawnbroker’s Row',foes:['trapwright','furnaceimp'],rw:null,d:'Careful what you touch. Half of it is wired.'},
   {n:'The Scale',foes:['gilded','gilded'],rw:'shortfuse',d:'They weigh you at the gate. Nobody explains why.'},
   {n:'The Glass Arcade',foes:['trapwright','assessor','furnaceimp'],rw:null,d:'Shop windows full of things people couldn’t afford to keep.'},
   {n:'The Jack of Diamonds',foes:['jackD','trapwright'],rw:'heist',kind:'elite',d:'A thief with a licence. Defeat the Jack and the fight ends.'},
   {n:'The Works',foes:['forgehand','furnaceimp','furnaceimp'],rw:null,d:'Where the court’s gold is made. It’s hotter than it needs to be.'},
   {n:'Smelter’s Walk',foes:['forgehand','gilded'],rw:'stoke',d:'A gangway over the fire, and somebody at the other end.'},
   {n:'The Debtors’ Bench',foes:['trapwright','trapwright','gilded'],rw:null,recruit:'tamsin',d:'The court’s cleverest inventor, chained to a workbench to pay off a debt.'},
   {n:'Powder Room',foes:['trapwright','forgehand','furnaceimp'],rw:null,d:'No open flames. Someone has put up a sign.'},
   {n:'The Counting House',foes:['assessor','assessor','trapwright'],rw:'pressureplate',d:'Ten thousand ledgers, and no page for who was cold.'},
   {n:'The Burned Ledger',foes:['shuffler','forgehand','assessor'],rw:'pyre',d:'One book still smokes. The hole in it is the shape of a name.'},
   {n:'The Queen of Diamonds',foes:['queenD','assessor'],rw:'queensransom',kind:'boss',d:'She knows to the penny what you cost. Defeat the Queen and the fight ends.'},
   {n:'Foreclosure',foes:['gilded','trapwright'],rw:'torch',d:'They’re taking the doors off behind you.'},
   {n:'The Private Mint',foes:['forgehand','forgehand','assessor'],rw:null,d:'New coins, still warm. The face on them wears a mask.'},
   {n:'The Cult’s Account',foes:['shuffler','shuffler','gilded'],rw:'masterpiece',d:'The Joker has been a customer here for years.'},
   {n:'Vault Seven',foes:['trapwright','gilded','furnaceimp'],rw:'heathaze',d:'Six vaults of gold. The seventh is full of coats.'},
   {n:'The Last Payment',foes:['forgehand','gilded','assessor'],rw:null,d:'The stair is gold. It bends a little under your weight.'},
   {n:'The King of Diamonds',foes:['kingD','gilded'],rw:'kingstreasury',kind:'boss',d:'He did the sums, and you came out as a loss. Defeat the King and the fight ends.'}]},
 C:{name:'The Briar Court', say:'“Briar Court. Been putting it off. Long enough, I think.”', home:'“Home’s up that road. So’s the gate I should have opened.”', recruit:'rowan', asks:'brannoc', sky:['#0c140c','#3a4f26'], wall:'#1a2415', lamp:'#b6c96a',
  hook:'Soldiers, and the forest that fed them. They never leave a post. They do leave people.',
  legs:['The Picket Line','The Old Forest','The Barracks','The Iron Throne'],
  stages:[
   {n:'The Picket Line',foes:['conscript','hound'],rw:'sappingvine',d:'The first trench. The soldiers in it look about sixteen.'},
   {n:'Dog Run',foes:['hound','hound'],rw:null,d:'They were trained to bring people back. Nobody trained them to stop.'},
   {n:'The Briar Wall',foes:['briarknight','conscript'],rw:'briarwall',d:'It grows back overnight. So do the guards.'},
   {n:'Quartermaster’s Post',foes:['conscript','siegehand'],rw:null,d:'Bread for soldiers only. The queue behind the wire is long.'},
   {n:'The Deserters’ Tree',foes:['briarknight','hound'],rw:'ironwood',d:'Boots hang from the branches, dozens of pairs. Nobody here looks up.'},
   {n:'The Gatehouse',foes:['conscript','conscript','siegehand'],rw:null,d:'Three lines of defence and no way round.'},
   {n:'The Jack of Clubs',foes:['jackC','conscript'],rw:'timber',kind:'elite',d:'Has never once left a post. Defeat the Jack and the fight ends.'},
   {n:'The Old Forest',foes:['speaker','hound','hound'],rw:null,d:'The trees were here before the court. They haven’t forgiven it.'},
   {n:'Axe Line',foes:['siegehand','siegehand'],rw:'shieldslam',d:'They’re felling the old wood for gates.'},
   {n:'The Burning Grove',foes:['siegehand','briarknight','hound'],rw:null,recruit:'rowan',d:'One keeper stands between the axes and the last old tree.'},
   {n:'Root Cellars',foes:['speaker','shuffler','conscript'],rw:null,d:'Full of grain. It was full that winter too.'},
   {n:'The Barracks',foes:['conscript','briarknight','speaker'],rw:'grudge',d:'Two hundred beds, made so tight a coin would bounce.'},
   {n:'The Muster Roll',foes:['speaker','siegehand','hound'],rw:'briarskin',d:'Every soldier who ever served. One line is scraped down to the wood.'},
   {n:'The Queen of Clubs',foes:['queenC','conscript'],rw:'queensgarrison',kind:'boss',d:'She gave the order to hold the gate. Defeat the Queen and the fight ends.'},
   {n:'Forced March',foes:['hound','conscript','conscript'],rw:'challenge',d:'The reserves are coming up the road, and they’re tired.'},
   {n:'The Memorial',foes:['briarknight','briarknight','conscript'],rw:'turnblade',d:'Names of the fallen. Only the ones in uniform.'},
   {n:'The Cult’s Recruits',foes:['shuffler','siegehand','hound'],rw:'bedrock',d:'Deserters in white masks. Some of them salute you.'},
   {n:'The Living Wall',foes:['speaker','briarknight','hound'],rw:'wildwood',d:'The last wall breathes.'},
   {n:'Honour Guard',foes:['briarknight','siegehand','conscript'],rw:'faultline',d:'They would rather not. They will anyway.'},
   {n:'The King of Clubs',foes:['kingC','briarknight'],rw:'kingspeace',kind:'boss',d:'He called it duty. Defeat the King and the fight ends.'}]},
};

// ---------- how hard it is ----------
// hp: how sturdy the enemies are on each stage when this is your own court, so your first (1 = the HP listed above).
// bite: extra damage on every enemy hit at that stage (players see it as Fierce).
// The 3rd and 4th steps were raised 12% by hand (Adam, 20 December 2026): planned parties with chosen skills outgrow the tuner's
// random ones. `--only tune` recomputes step, so raise its 3rd and 4th numbers by 12% again after a retune.
// step: what the health is multiplied by when you come here 1st, 2nd, 3rd or 4th. fierce: extra damage on every enemy hit, the same way.
// rounds/dmg: how strict the grade is, per stage (see GRADING in data.js).
// `node tools/playtest.mjs --only tune` measures all of these and rewrites them; changing a number by hand is fine too.
const TUNE = {
 S:{hp:[2.4,2.85,2.45,2.6,2.1,2.35,1.3,2.95,2.5,2.2,2.05,2.35,1.75,2.5,2.25,2,3.25,2.45,2.2,2.05], bite:[0,0,0,0,0,1,0,0,0,0,0,0,1,0,0,1,0,0,0,1], step:[1,1.05,1.12,1.23], fierce:[0,0,1,1], rounds:[3,3,3,3,3,4,3,4,4,3,3,4,3,4,3,4,4,3,3,5], dmg:[3.5,3,2,2.5,3.5,4.5,2.5,3,2.5,3,3,2.5,3,3.5,2.5,3,2.5,4,2.5,4.5]},
 H:{hp:[2.85,3.3,3.2,3.1,2.6,2.85,2.65,2.6,3.15,2.75,2.4,3.1,2.5,2.4,3.45,3.3,2.05,2.85,2.65,1.75], bite:[2,2,0,0,1,2,0,3,0,0,3,1,2,2,2,3,1,3,3,1], step:[1,1.2,1.29,1.4], fierce:[0,0,1,1], rounds:[3,3,3,3,5,4,4,3,4,4,4,4,4,4,4,5,4,4,4,4], dmg:[3,4,2.5,4.5,4.5,3.5,3.5,3.5,3.5,3,3.5,4.5,3.5,5.5,3.5,4,3.5,4.5,4.5,5.5]},
 D:{hp:[3.05,2.1,1.9,3.5,2.35,1.85,1.7,2.25,2.55,2.3,2.5,1.3,1.75,1.25,2.75,1.35,2.7,2.95,1.65,1.65], bite:[0,0,0,1,1,0,0,0,0,1,0,0,0,0,2,0,1,0,0,0], step:[1,1.2,1.29,1.51], fierce:[0,0,1,1], rounds:[3,2,3,3,3,3,3,3,3,3,3,3,3,3,3,2,4,4,3,4], dmg:[3.5,2,3,2.5,3,3,3.5,3,3,3.5,3.5,1.5,3,3,3.5,3,3,4,3,4]},
 C:{hp:[3.4,3.75,3.3,3,3.4,3,2.3,3,3.2,2.45,3,2.3,2.75,2.55,2.7,2.4,2.95,2.85,2.15,1.45], bite:[1,1,1,2,1,0,0,1,2,1,2,2,2,1,2,1,2,2,2,0], step:[1,1.1,1.18,1.29], fierce:[0,0,1,1], rounds:[3,3,4,4,4,4,4,3,4,4,4,4,4,5,3,4,4,4,4,4], dmg:[2.5,2.5,3,2.5,3,3.5,2.5,3,2.5,3,3.5,4,3.5,5,3.5,4,3,5,3,5]},
};
return {ORDER, SKILLS, ENEMIES, COURTS, TUNE};
})();
