// Suitless shared game data. Edit numbers here; every page reads it.
// Card fields: n name, s suit (H/D/C/S/X), t type, c cost, r rarity, x rules text,
// img art path (null = no art yet, the game draws the card), enemy = enemy-only card, grp = group for the plan doc.
window.SL = (() => {
const A = id => `art/cards/${id}.webp`;
const CARDS = {
 // Existing beta cards (art done)
 strike:{n:'Strike',s:'X',t:'Attack',c:1,r:'Common',x:'Deal 4 physical.',img:A('strike')},
 expose:{n:'Expose',s:'X',t:'Attack',c:1,r:'Common',x:'Deal 2 physical. Apply Marked.',img:A('expose')},
 heavy:{n:'Heavy Blow',s:'X',t:'Attack',c:3,r:'Rare',x:'Deal 15 physical. If the target falls, gain 3 energy.',img:A('heavy')},
 storm:{n:'Storm Edge',s:'S',t:'Attack',c:2,r:'Rare',x:'Deal 3 lightning twice.',img:A('storm')},
 grasp:{n:'Grasping Earth',s:'C',t:'Attack',c:2,r:'Rare',x:'Deal 2 earth to every enemy. Apply Rooted.',img:A('grasp')},
 parry:{n:'Parry',s:'X',t:'Reaction',c:1,r:'Common',x:'When attacked: block 5, deal 2 back.',img:A('parry')},
 ration:{n:'Field Ration',s:'X',t:'Item',c:1,r:'Common',x:'Heal an ally 6.',img:A('ration')},
 riptide:{n:'Riptide',s:'H',t:'Attack',c:1,r:'Common',x:'Deal 1 water to every enemy. Apply Soaked.',img:A('riptide')},
 mend:{n:'Mending Tide',s:'H',t:'Item',c:2,r:'Common',x:'Heal every ally 6.',img:A('mend')},
 tshield:{n:'Tidal Shield',s:'H',t:'Reaction',c:1,r:'Rare',x:'If enemy attacks: block 5, then heal that ally 3.',img:A('tshield')},
 cleanse:{n:'Cleanse',s:'H',t:'Item',c:1,r:'Common',x:'Clear an ally’s harmful statuses. Heal them 3.',img:A('cleanse')},
 phoenix:{n:'Phoenix Draught',s:'H',t:'Item',c:2,r:'Epic',x:'Revive a fallen ally at half HP.',img:A('phoenix')},
 ember:{n:'Ember Lash',s:'D',t:'Attack',c:1,r:'Common',x:'Deal 4 fire. Apply Burning. Lose 2 HP.',img:A('ember')},
 firebolt:{n:'Firebolt',s:'D',t:'Attack',c:2,r:'Common',x:'Deal 9 fire. Can’t be blocked.',img:A('firebolt')},
 cinder:{n:'Cinder Burst',s:'D',t:'Attack',c:3,r:'Rare',x:'Deal 14 fire. If Burning, other enemies take 14 too.',img:A('cinder')},
 flameward:{n:'Flame Ward',s:'D',t:'Reaction',c:2,r:'Rare',x:'If enemy attacks: block 6, apply Burning to every enemy.',img:A('flameward')},
 tonic:{n:'Ember Tonic',s:'D',t:'Item',c:0,r:'Common',x:'Gain 1 energy.',img:A('tonic')},
 brine:{n:'Brine Lash',s:'H',t:'Attack',c:1,r:'Common',x:'Deal 3 water. Apply Soaked.',img:A('brine'),enemy:1},
 undertow:{n:'Undertow',s:'H',t:'Attack',c:2,r:'Common',x:'Deal 6 water.',img:A('undertow'),enemy:1},
 tidemend:{n:'Brine Salve',s:'H',t:'Item',c:2,r:'Common',x:'Heal an ally 6.',img:A('tidemend'),enemy:1},
 mirror:{n:'Mirror Pool',s:'H',t:'Reaction',c:1,r:'Common',x:'If enemy attacks: block 3, deal 3 back.',img:A('mirror')},
 pike:{n:'Pike Thrust',s:'X',t:'Attack',c:1,r:'Common',x:'Deal 5 physical.',img:A('pike'),enemy:1},
 crush:{n:'Crushing Swing',s:'X',t:'Attack',c:3,r:'Rare',x:'Destroy the target’s set card, then deal 15 physical.',img:A('crush')},
 shieldwall:{n:'Shield Wall',s:'X',t:'Reaction',c:1,r:'Common',x:'If enemy attacks: block 5.',img:A('shieldwall')},
 siphon:{n:'Siphon Cut',s:'S',t:'Attack',c:1,r:'Common',x:'Deal 1 lightning. Steal 1 energy.',img:A('siphon')},
 unmask:{n:'Unmask',s:'S',t:'Attack',c:1,r:'Common',x:'Destroy the target’s set card, then deal 2.',img:A('unmask')},
 knife:{n:'Static Knife',s:'S',t:'Attack',c:2,r:'Rare',x:'Deal 6 lightning, +1 for each chain link, up to 5.',img:A('knife')},
 veil:{n:'Smoke Veil',s:'S',t:'Reaction',c:2,r:'Rare',x:'When attacked: negate the hit.',img:A('veil')},
 // New: the hero's suit cards (starter decks)
 tidecut:{n:'Tide Cut',s:'H',t:'Attack',c:1,r:'Common',x:'Deal 2 water. Apply Soaked.',grp:'Hero suit card',hero:1},
 breaker:{n:'Breaker',s:'H',t:'Attack',c:2,r:'Common',x:'Deal 6 water, +4 if Soaked.',grp:'Hero suit card',hero:1},
 stillwater:{n:'Still Water',s:'H',t:'Reaction',c:1,r:'Common',x:'When attacked: block 4, heal 2.',grp:'Hero suit card',hero:1},
 sparkslash:{n:'Spark Slash',s:'D',t:'Attack',c:1,r:'Common',x:'Deal 2 fire. Apply Burning.',grp:'Hero suit card',hero:1},
 flarecut:{n:'Flare Cut',s:'D',t:'Attack',c:2,r:'Common',x:'Deal 6 fire, +4 if Burning.',grp:'Hero suit card',hero:1},
 emberguard:{n:'Ember Guard',s:'D',t:'Reaction',c:1,r:'Common',x:'When attacked: block 3, apply Burning to the attacker.',grp:'Hero suit card',hero:1},
 rootsnare:{n:'Vine Trap',s:'C',t:'Attack',c:1,r:'Common',x:'Deal 2 earth. Apply Rooted.',grp:'Hero suit card',hero:1},
 stonebreaker:{n:'Stonebreaker',s:'C',t:'Attack',c:2,r:'Common',x:'Deal 6 earth, +4 if Rooted.',grp:'Hero suit card',hero:1},
 stoneskin:{n:'Stone Skin',s:'C',t:'Reaction',c:1,r:'Common',x:'When attacked: block 6.',grp:'Hero suit card',hero:1},
 jolt:{n:'Jolt',s:'S',t:'Attack',c:1,r:'Common',x:'Deal 2 lightning. Apply Shocked.',grp:'Hero suit card',hero:1},
 arcstrike:{n:'Arc Strike',s:'S',t:'Attack',c:2,r:'Common',x:'Deal 6 lightning, +4 if Shocked.',grp:'Hero suit card',hero:1},
 staticstep:{n:'Static Step',s:'S',t:'Reaction',c:1,r:'Common',x:'When attacked: block 3, apply Shocked to the attacker.',grp:'Hero suit card',hero:1},
 // New: starter-zone drops anyone can use
 bandage:{n:'Bandage',s:'X',t:'Item',c:0,r:'Common',x:'Heal an ally 3.',grp:'Starter-zone drop'},
 feint:{n:'Feint',s:'X',t:'Reaction',c:1,r:'Common',x:'When attacked: block 3, apply Marked to the attacker.',grp:'Starter-zone drop'},
 sweep:{n:'Sweeping Blow',s:'X',t:'Attack',c:2,r:'Rare',x:'Deal 3 physical to every enemy. Apply Marked.',grp:'Starter-zone drop'},
 wildcard:{n:'Wildcard Strike',s:'X',t:'Attack',c:4,r:'Legendary',x:'Deal 12 to every enemy. Apply your suit’s status.',grp:'Starter-zone drop (boss)'},
 // New: companion cards
 shieldbash:{n:'Shield Bash',s:'C',t:'Attack',c:1,r:'Common',x:'Deal 3 earth. Apply Rooted if you have a card set.',grp:'Brannoc (Fighter)'},
 earthsplit:{n:'Rockfall',s:'C',t:'Attack',c:3,r:'Rare',x:'Deal 14 earth, +3 for each card your party has set.',grp:'Brannoc (Fighter)'},
 secondwind:{n:'Second Wind',s:'C',t:'Item',c:1,r:'Common',x:'Heal an ally 4, or 8 if below half HP.',grp:'Brannoc (Fighter)'},
 quickstrike:{n:'Quickstrike',s:'S',t:'Attack',c:1,r:'Common',x:'Deal 3 lightning. Free at chain ×3 or more.',grp:'Vesper (Rogue)'},
 backstab:{n:'Backstab',s:'S',t:'Attack',c:2,r:'Rare',x:'Deal 6 physical, +4 if you act before the target.',grp:'Vesper (Rogue)'},
 // New: drop-pool cards (random drops and the shop)
 crashwave:{n:'Crashing Wave',s:'H',t:'Attack',c:3,r:'Rare',x:'Deal 7 water to every enemy, +3 if Soaked.',grp:'Drop pool'},
 blaze:{n:'Blaze',s:'D',t:'Attack',c:3,r:'Rare',x:'Deal 15 fire. Apply Burning to every enemy.',grp:'Drop pool'},
 bramblewall:{n:'Bramble Wall',s:'C',t:'Reaction',c:2,r:'Rare',x:'If enemy attacks: block 4. Works 3 times.',grp:'Drop pool'},
 chainlight:{n:'Chain Lightning',s:'S',t:'Attack',c:3,r:'Rare',x:'Deal 5 lightning to every enemy, twice if Soaked.',grp:'Drop pool'},
 rally:{n:'Rally',s:'X',t:'Item',c:0,r:'Rare',x:'At chain ×4 or more, gain 2 energy.',grp:'Drop pool'},
 riposte:{n:'Riposte',s:'X',t:'Reaction',c:2,r:'Rare',x:'When attacked: deal 10 first. If they fall, no damage.',grp:'Drop pool'},
 lastlight:{n:'Last Light',s:'X',t:'Item',c:4,r:'Epic',x:'Heal every ally 14 and clear their harmful statuses.',grp:'Drop pool'},
 execute:{n:'Executioner’s Cut',s:'X',t:'Attack',c:3,r:'Epic',x:'Deal 14 physical. Double if the target is below half HP.',grp:'Drop pool'},
 // v0.9 court companions. own = the class card belongs to that companion alone (canUse); the hero of that suit can still use it.
 // Lark (Hearts Bard), Court of Hearts. No art yet: the game draws these cards.
 shanty:{n:'Sea Shanty',s:'H',t:'Attack',c:1,r:'Common',x:'Deal 2 water. The next ally to act gains Inspired.',grp:'Lark (Bard)',own:'lark'},
 verse:{n:'Rallying Verse',s:'H',t:'Item',c:2,r:'Common',x:'Every ally gains Inspired.',grp:'Lark (Bard)',own:'lark'},
 counterpoint:{n:'Counterpoint',s:'H',t:'Reaction',c:1,r:'Common',x:'If enemy attacks: block 3, and that ally gains Inspired.',grp:'Lark (Bard)',own:'lark'},
 dirge:{n:'Dirge',s:'H',t:'Attack',c:1,r:'Common',x:'Deal 1 water. Apply Soaked and Hushed.',grp:'Lark (Bard)',own:'lark'},
 harmony:{n:'Harmony',s:'H',t:'Item',c:2,r:'Common',x:'Heal every ally 5, or 8 if they’re Inspired.',grp:'Lark (Bard)',own:'lark'},
 chord:{n:'Resounding Chord',s:'H',t:'Attack',c:3,r:'Rare',x:'Deal 7 water to every enemy, +2 for each Inspired ally.',grp:'Lark (Bard)',own:'lark'},
 // Rowan (Clubs Druid), Court of Clubs.
 thornlash:{n:'Thornlash',s:'C',t:'Attack',c:1,r:'Common',x:'Deal 3 earth. You gain Barkskin.',grp:'Rowan (Druid)',own:'rowan'},
 barkhide:{n:'Barkhide',s:'C',t:'Item',c:1,r:'Common',x:'An ally gains Barkskin.',grp:'Rowan (Druid)',own:'rowan'},
 brambleguard:{n:'Bramble Guard',s:'C',t:'Reaction',c:1,r:'Common',x:'If enemy attacks: block 4, and that ally gains Barkskin.',grp:'Rowan (Druid)',own:'rowan'},
 holdfast:{n:'Hold Fast',s:'C',t:'Item',c:0,r:'Common',x:'An ally with Barkskin keeps it 2 more turns.',grp:'Rowan (Druid)',own:'rowan'},
 thornfield:{n:'Thorn Field',s:'C',t:'Attack',c:2,r:'Common',x:'Deal 3 earth to every enemy, +3 to Rooted ones.',grp:'Rowan (Druid)',own:'rowan'},
 splinter:{n:'Splinter Storm',s:'C',t:'Attack',c:3,r:'Rare',x:'Every ally loses Barkskin. Deal 6 earth to every enemy for each one lost.',grp:'Rowan (Druid)',own:'rowan'},
 // Tamsin (Diamonds Artificer), Court of Diamonds.
 tripwire:{n:'Tripwire',s:'D',t:'Attack',c:1,r:'Common',x:'Deal 3 fire. Apply Rigged.',grp:'Tamsin (Artificer)',own:'tamsin'},
 snarekit:{n:'Snare Kit',s:'D',t:'Item',c:1,r:'Common',x:'Apply Rigged and Burning.',grp:'Tamsin (Artificer)',own:'tamsin'},
 boobytrap:{n:'Booby Trap',s:'D',t:'Reaction',c:1,r:'Common',x:'If enemy attacks: block 4, apply Rigged to the attacker.',grp:'Tamsin (Artificer)',own:'tamsin'},
 springblade:{n:'Spring Blade',s:'D',t:'Attack',c:2,r:'Common',x:'Deal 6 fire, +6 if Rigged.',grp:'Tamsin (Artificer)',own:'tamsin'},
 caltrops:{n:'Caltrops',s:'D',t:'Attack',c:2,r:'Common',x:'Deal 3 fire to every enemy. Apply Burning to the Rigged ones.',grp:'Tamsin (Artificer)',own:'tamsin'},
 detonator:{n:'Detonator',s:'D',t:'Attack',c:3,r:'Rare',x:'Every enemy loses Rigged. Deal 10 fire to each one that had it.',grp:'Tamsin (Artificer)',own:'tamsin'},
 // Morrow (Spades Warlock), Court of Spades.
 hexbolt:{n:'Hex Bolt',s:'S',t:'Attack',c:1,r:'Common',x:'Deal 2 lightning. Apply Hexed.',grp:'Morrow (Warlock)',own:'morrow'},
 evileye:{n:'Evil Eye',s:'S',t:'Item',c:1,r:'Common',x:'Apply Hexed, Hushed and Marked.',grp:'Morrow (Warlock)',own:'morrow'},
 graveward:{n:'Grave Ward',s:'S',t:'Reaction',c:1,r:'Common',x:'If enemy attacks: block 3, apply Hexed to the attacker.',grp:'Morrow (Warlock)',own:'morrow'},
 soulleech:{n:'Soul Leech',s:'S',t:'Attack',c:2,r:'Common',x:'Deal 3 lightning for each status on the target. Heal the Suitless that much.',grp:'Morrow (Warlock)',own:'morrow'},
 blight:{n:'Blight',s:'S',t:'Attack',c:2,r:'Common',x:'Deal 2 lightning to every enemy and apply Hexed.',grp:'Morrow (Warlock)',own:'morrow'},
 devour:{n:'Devour',s:'S',t:'Attack',c:3,r:'Rare',x:'Devour the target’s statuses: for each, deal 7 lightning and heal the Suitless 2.',grp:'Morrow (Warlock)',own:'morrow'},
 // v0.9 court sets. court: found only in that court, so never in the Discard (unmet()); boss: who drops this Legendary.
 // Court of Hearts (no art yet).
 breakwater:{n:'Breakwater',s:'H',t:'Reaction',c:1,r:'Rare',x:'If enemy attacks: block 5, apply Soaked to the attacker.',grp:'Court of Hearts',court:'H'},
 undercurrent:{n:'Undercurrent',s:'H',t:'Attack',c:2,r:'Rare',x:'Deal 6 water. If Soaked, gain 1 energy.',grp:'Court of Hearts',court:'H'},
 overflow:{n:'Overflow',s:'H',t:'Item',c:2,r:'Rare',x:'Heal an ally 11. Any left over heals the most hurt ally.',grp:'Court of Hearts',court:'H'},
 redtide:{n:'Red Tide',s:'H',t:'Attack',c:3,r:'Epic',x:'Deal 11 water. Heal the most hurt ally 11.',grp:'Court of Hearts',court:'H'},
 secondheart:{n:'Second Heart',s:'H',t:'Item',c:2,r:'Epic',x:'The next hit that would defeat an ally leaves them at 1 HP, then heals 8.',grp:'Court of Hearts',court:'H'},
 moonpull:{n:'Moonpull',s:'H',t:'Attack',c:2,r:'Rare',x:'Deal 3 water to every enemy. Heal every ally 1 for each Soaked enemy.',grp:'Court of Hearts',court:'H',own:'maren'},
 wellspring:{n:'Wellspring',s:'H',t:'Item',c:3,r:'Epic',x:'Heal an ally to full and clear their harmful statuses.',grp:'Court of Hearts',court:'H',own:'maren'},
 heldnote:{n:'Held Note',s:'H',t:'Attack',c:1,r:'Rare',x:'Deal 2 water. The next pass doesn’t break the chain.',grp:'Court of Hearts',court:'H',own:'lark'},
 encore:{n:'Encore',s:'H',t:'Item',c:2,r:'Epic',x:'The next ally’s next attack card costs 1 less and plays twice.',grp:'Court of Hearts',court:'H',own:'lark'},
 stolenheart:{n:'Stolen Heart',s:'H',t:'Attack',c:4,r:'Legendary',x:'Deal 24 water. If the target falls, heal every ally 8.',grp:'Court of Hearts',court:'H',boss:'Jack'},
 queenswaltz:{n:'Queen’s Waltz',s:'H',t:'Attack',c:3,r:'Legendary',x:'Deal 4 water to every enemy. Apply Soaked. Every ally gains Inspired.',grp:'Court of Hearts',court:'H',boss:'Queen'},
 kingsblessing:{n:'King’s Blessing',s:'X',t:'Item',c:3,r:'Legendary',x:'Fill the ultimate meter.',grp:'Court of Hearts',court:'H',boss:'King'},
 // Court of Diamonds (no art yet).
 flashpoint:{n:'Flashpoint',s:'D',t:'Attack',c:1,r:'Rare',x:'Deal 2 fire, +2 if Burning, +2 if Rigged.',grp:'Court of Diamonds',court:'D'},
 backdraft:{n:'Backdraft',s:'D',t:'Reaction',c:1,r:'Rare',x:'If enemy attacks: block 4. If the attacker is Burning, deal 4 back.',grp:'Court of Diamonds',court:'D'},
 shortfuse:{n:'Short Fuse',s:'D',t:'Item',c:1,r:'Rare',x:'Apply Rigged to every Burning enemy.',grp:'Court of Diamonds',court:'D'},
 torch:{n:'Pass the Torch',s:'D',t:'Attack',c:3,r:'Epic',x:'Deal 14 fire. If it falls, apply Burning and Rigged to the rest.',grp:'Court of Diamonds',court:'D'},
 heathaze:{n:'Heat Haze',s:'D',t:'Reaction',c:2,r:'Epic',x:'If enemy attacks: apply Burning to the attacker, and the hit strikes a Burning enemy instead.',grp:'Court of Diamonds',court:'D'},
 stoke:{n:'Stoke',s:'D',t:'Attack',c:1,r:'Rare',x:'Deal 2 fire. Burning on the target lasts 2 more turns.',grp:'Court of Diamonds',court:'D',own:'ash'},
 pyre:{n:'Pyre',s:'D',t:'Attack',c:2,r:'Epic',x:'Deal 6 fire to every enemy. Lose 4 HP.',grp:'Court of Diamonds',court:'D',own:'ash'},
 pressureplate:{n:'Pressure Plate',s:'D',t:'Reaction',c:1,r:'Rare',x:'If enemy attacks: apply Burning, then Rigged, to the attacker before the hit lands.',grp:'Court of Diamonds',court:'D',own:'tamsin'},
 masterpiece:{n:'Masterpiece',s:'D',t:'Item',c:2,r:'Epic',x:'Apply Burning and Rigged. Its next attack hits only itself.',grp:'Court of Diamonds',court:'D',own:'tamsin'},
 heist:{n:'The Heist',s:'D',t:'Attack',c:3,r:'Legendary',x:'Deal 12 fire. Steal the target’s strongest attack card and play it for free.',grp:'Court of Diamonds',court:'D',boss:'Jack'},
 queensransom:{n:'Queen’s Ransom',s:'D',t:'Attack',c:3,r:'Legendary',x:'Deal 7 fire to every enemy, +5 if Burning, +5 if Rigged.',grp:'Court of Diamonds',court:'D',boss:'Queen'},
 kingstreasury:{n:'King’s Treasury',s:'X',t:'Item',c:1,r:'Legendary',x:'The party gains 1 extra energy every round.',grp:'Court of Diamonds',court:'D',boss:'King'},
 // Court of Clubs (no art yet).
 sappingvine:{n:'Sapping Vine',s:'C',t:'Attack',c:1,r:'Rare',x:'Deal 3 earth. If Rooted, heal the most hurt ally 3.',grp:'Court of Clubs',court:'C'},
 briarwall:{n:'Briar Wall',s:'C',t:'Reaction',c:1,r:'Rare',x:'If enemy attacks: block 5, apply Rooted to the attacker.',grp:'Court of Clubs',court:'C'},
 ironwood:{n:'Ironwood',s:'C',t:'Item',c:2,r:'Rare',x:'Every ally gains Barkskin.',grp:'Court of Clubs',court:'C'},
 faultline:{n:'Faultline',s:'C',t:'Attack',c:3,r:'Epic',x:'Deal 12 earth. Every other Rooted enemy takes 12 too.',grp:'Court of Clubs',court:'C'},
 bedrock:{n:'Bedrock',s:'C',t:'Reaction',c:2,r:'Epic',x:'If enemy attacks: block 6. If nothing gets through, this stays set.',grp:'Court of Clubs',court:'C'},
 shieldslam:{n:'Shield Slam',s:'C',t:'Attack',c:1,r:'Rare',x:'Deal 2 earth, +2 for each card your party has set.',grp:'Court of Clubs',court:'C',own:'brannoc'},
 turnblade:{n:'Turn the Blade',s:'C',t:'Reaction',c:1,r:'Rare',x:'If enemy attacks: block 5, and deal back what you blocked.',grp:'Court of Clubs',court:'C',own:'brannoc'},
 challenge:{n:'Challenge',s:'C',t:'Item',c:2,r:'Epic',x:'You gain Barkskin. Enemies must attack you until your next turn.',grp:'Court of Clubs',court:'C',own:'brannoc'},
 grudge:{n:'Grudge',s:'C',t:'Attack',c:2,r:'Epic',x:'Deal 7 earth, +1 for every 2 HP you’ve lost.',grp:'Court of Clubs',court:'C',own:'brannoc'},
 briarskin:{n:'Briarskin',s:'C',t:'Item',c:2,r:'Rare',x:'An ally gains Barkskin. While it lasts, attackers take 2.',grp:'Court of Clubs',court:'C',own:'rowan'},
 wildwood:{n:'Wildwood',s:'C',t:'Attack',c:2,r:'Epic',x:'You gain Barkskin. Deal 3 earth to every enemy for each ally who has it.',grp:'Court of Clubs',court:'C',own:'rowan'},
 timber:{n:'Timber!',s:'C',t:'Attack',c:3,r:'Legendary',x:'Deal 16 earth. Apply Rooted to every enemy.',grp:'Court of Clubs',court:'C',boss:'Jack'},
 queensgarrison:{n:'Queen’s Garrison',s:'C',t:'Attack',c:3,r:'Legendary',x:'Deal 8 earth to every enemy, +2 for each set card and each ally with Barkskin.',grp:'Court of Clubs',court:'C',boss:'Queen'},
 kingspeace:{n:'King’s Peace',s:'X',t:'Item',c:2,r:'Legendary',x:'The next 2 hits on the party deal no damage.',grp:'Court of Clubs',court:'C',boss:'King'},
 // The dungeons' Legendaries (dungeons.js): one for each companion, for the first win. dun: which dungeon; boss: keeps them out of drops, packs and markets.
 cookscurse:{n:'The Cook’s Curse',s:'S',t:'Attack',c:2,r:'Legendary',x:'Deal 7 lightning. Move every harmful status from the party to the target. Apply Hexed.',grp:'Dungeons',court:'S',own:'morrow',dun:'S1',boss:'dungeon'},
 ninedays:{n:'Nine Days',s:'S',t:'Attack',c:2,r:'Legendary',x:'Deal 12 lightning, +6 for each round this has waited in your hand, up to 30.',grp:'Dungeons',court:'S',own:'vesper',dun:'S2',boss:'dungeon'},
 newsong:{n:'The New Song',s:'H',t:'Item',c:4,r:'Legendary',x:'Every ally gains Inspired. Until your next turn, Inspired isn’t used up.',grp:'Dungeons',court:'H',own:'lark',dun:'H1',boss:'dungeon'},
 vigil:{n:'Vigil',s:'H',t:'Item',c:2,r:'Legendary',x:'At your next turn, every standing ally heals back the damage they took since.',grp:'Dungeons',court:'H',own:'maren',dun:'H2',boss:'dungeon'},
 contraption:{n:'The Contraption',s:'D',t:'Item',c:2,r:'Legendary',x:'Until your next turn, every card anyone plays fires 4 at a random enemy.',grp:'Dungeons',court:'D',own:'tamsin',dun:'D1',boss:'dungeon'},
 burnbooks:{n:'Burn the Books',s:'D',t:'Attack',c:3,r:'Legendary',x:'Discard the rest of your hand and deal 7 fire for each card. Apply Burning.',grp:'Dungeons',court:'D',own:'ash',dun:'D2',boss:'dungeon'},
 oldoak:{n:'The Old Oak',s:'C',t:'Item',c:2,r:'Legendary',x:'Until the fight ends, the enemy who dealt the most damage each round takes 15 earth.',grp:'Dungeons',court:'C',own:'rowan',dun:'C1',boss:'dungeon'},
 watchholds:{n:'The Watch Holds',s:'C',t:'Item',c:2,r:'Legendary',x:'Until your next turn, your party’s set cards stay set when they trigger.',grp:'Dungeons',court:'C',own:'brannoc',dun:'C2',boss:'dungeon'},
 // Court of Spades (no art yet).
 exposednerve:{n:'Exposed Nerve',s:'S',t:'Attack',c:1,r:'Rare',x:'Deal 2 lightning, +1 for each status on the target.',grp:'Court of Spades',court:'S'},
 quickhands:{n:'Quick Hands',s:'S',t:'Reaction',c:1,r:'Rare',x:'If enemy attacks: block 2, +1 for each chain link, up to 5.',grp:'Court of Spades',court:'S'},
 badomen:{n:'Bad Omen',s:'S',t:'Item',c:2,r:'Rare',x:'Apply Shocked and Hushed to every enemy.',grp:'Court of Spades',court:'S'},
 contagion:{n:'Contagion',s:'S',t:'Attack',c:2,r:'Epic',x:'Deal 6 lightning. Copy the target’s statuses onto every other enemy.',grp:'Court of Spades',court:'S'},
 nightfall:{n:'Nightfall',s:'S',t:'Attack',c:3,r:'Epic',x:'Deal 10 lightning. At chain ×5 or more, strike twice.',grp:'Court of Spades',court:'S'},
 hamstring:{n:'Hamstring',s:'S',t:'Attack',c:1,r:'Rare',x:'Deal 3 physical. If the target hasn’t acted this round, it acts last.',grp:'Court of Spades',court:'S',own:'vesper'},
 lightfingers:{n:'Light Fingers',s:'S',t:'Attack',c:1,r:'Epic',x:'Steal the target’s set card and set it as your own, then deal 3 physical.',grp:'Court of Spades',court:'S',own:'vesper'},
 darkbargain:{n:'Dark Bargain',s:'S',t:'Item',c:1,r:'Rare',x:'Lose 5 HP. The party gains 3 energy.',grp:'Court of Spades',court:'S',own:'morrow'},
 darkharvest:{n:'Dark Harvest',s:'S',t:'Item',c:2,r:'Epic',x:'Apply Hexed to every enemy and trigger it now. Heal the Suitless that much.',grp:'Court of Spades',court:'S',own:'morrow'},
 coupdegrace:{n:'Coup de Grâce',s:'S',t:'Attack',c:3,r:'Legendary',x:'Deal 16 lightning. If the target falls, strike the weakest enemy left, and so on.',grp:'Court of Spades',court:'S',boss:'Jack'},
 queensverdict:{n:'Queen’s Verdict',s:'S',t:'Attack',c:3,r:'Legendary',x:'Deal 6 lightning to every enemy, +2 per status on it and +1 per chain link, up to 5. Apply Hexed.',grp:'Court of Spades',court:'S',boss:'Queen'},
 kingssilence:{n:'King’s Silence',s:'X',t:'Item',c:4,r:'Legendary',x:'Every enemy loses its next turn.',grp:'Court of Spades',court:'S',boss:'King'},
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
 reshuffle:{n:'Reshuffle',s:'X',t:'Item',c:2,r:'Rare',x:'Clear an ally’s harmful statuses. Heal them 6.',grp:'Enemy (boss)',enemy:1}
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
 lark:{n:'Lark',suit:'H',cls:'Bard',hp:24,spd:2,img:'art/sprites/lark.webp',court:'H',deck:{shanty:3,verse:2,counterpoint:1,dirge:2,harmony:2,chord:2}},
 morrow:{n:'Morrow',suit:'S',cls:'Warlock',hp:23,spd:2,img:'art/sprites/morrow.webp',court:'S',deck:{hexbolt:3,evileye:2,graveward:1,soulleech:2,blight:2,devour:2}},
 tamsin:{n:'Tamsin',suit:'D',cls:'Artificer',hp:28,spd:2,img:'art/sprites/tamsin.webp',court:'D',deck:{tripwire:3,snarekit:2,boobytrap:1,springblade:2,caltrops:2,detonator:2}},
 rowan:{n:'Rowan',suit:'C',cls:'Druid',hp:32,spd:2,img:'art/sprites/rowan.webp',court:'C',deck:{thornlash:3,barkhide:2,brambleguard:1,holdfast:2,thornfield:2,splinter:2}}
};
// ---------- skill trees (v0.9) ----------
// Three branches of three skills each; a skill needs the one above it. Finishing any branch opens the capstone: a second ultimate that
// replaces the first. Only characters listed here have a working tree; camp shows the plan for the rest. What a skill does is in
// battle.html (search for knows(u,'id')); this list holds what players read. Keep the two in step.
// The Suitless's tree (hero) is different: "pick" skills ask for a choice in camp (a companion's skill to borrow, or a second suit),
// and the capstone offers two ultimates (ults). Each Borrowed row offers one skill of the same row per companion met; x is how it reads for the Suitless.
const SKILLS = {
 hero:{br:[
  {n:'Steel', sk:[
   {id:'opening',     n:'Opening',        x:'Your first attack each turn makes its target Marked before it hits.'},
   {id:'oldwounds',   n:'Old Wounds',     x:'Your hits don’t use up Marked.'},
   {id:'killingedge', n:'Killing Edge',   x:'Marked adds 6 to your physical hits instead of 3.'}]},
  {n:'Affinity', sk:[
   {id:'truecolours', n:'True Colours',   x:'Attack cards of your suit deal 2 more.'},
   {id:'kinship',     n:'Kinship',        x:'Your first attack card of your suit each turn applies its status. Cards of your suit deal 3 more to enemies who have it.'},
   {id:'secondsuit',  n:'Second Suit',    x:'Choose a second suit. You can use its cards, except the ones that belong to a companion, and True Colours and Kinship count it too.', pick:'suit'}]},
  {n:'Borrowed', sk:[
   {id:'borrow0', n:'Borrowed Trick',  x:'Copy one skill from a companion you’ve met. If they’re in the party too, effects on the whole fight don’t add up.', pick:[
    {id:'gentlehands', from:'maren',  x:'Your healing cards heal 3 more.'},
    {id:'whiteheat',   from:'ash',    x:'Burning deals 1 more to enemies.'},
    {id:'heavyhands',  from:'brannoc',x:'Your attacks deal 3 more while you have a card set.'},
    {id:'livewire',    from:'vesper', x:'Your attacks deal 2 more to Shocked enemies.'},
    {id:'upbeat',      from:'lark',   x:'The chain bonus starts at chain 2, with +1.'},
    {id:'woundspring', from:'tamsin', x:'When your set card triggers, your next attack deals 4 more.'},
    {id:'bristling',   from:'rowan',  x:'Enemies who hit an ally with Barkskin take 2.'},
    {id:'dread',       from:'morrow', x:'Hexed enemies deal 1 less with each hit.'}]},
   {id:'borrow1', n:'Borrowed Craft',  x:'Copy one second-row skill from a companion you’ve met.', pick:[
    {id:'seawall',     from:'maren',  x:'Your set cards block 4 more.'},
    {id:'tinder',      from:'ash',    x:'Your attacks deal 5 more to Rooted enemies.'},
    {id:'holdtheline', from:'brannoc',x:'While you have a card set, every hit on the party deals 1 less.'},
    {id:'deeppockets', from:'vesper', x:'Up to 2 energy the party didn’t spend carries over to the next round.'},
    {id:'keepbeat',    from:'lark',   x:'Once per fight, a pass doesn’t break the chain.'},
    {id:'shrapnel',    from:'tamsin', x:'When your set card triggers, every enemy takes 2.'},
    {id:'creeping',    from:'rowan',  x:'Apply Rooted to the first enemy to hit an ally with Barkskin each round.'},
    {id:'festering',   from:'morrow', x:'When Hexed damages an enemy, apply Marked to it too.'}]},
   {id:'borrow2', n:'Borrowed Secret', x:'Copy one third-row skill from a companion you’ve met.', pick:[
    {id:'turningtide', from:'maren',  x:'Damage blocked by your set cards also hits the attacker.'},
    {id:'flareup',     from:'ash',    x:'When you hit a Burning enemy, its fire also burns it at once. This doesn’t use up a turn of Burning.'},
    {id:'oldscars',    from:'brannoc',x:'Your attacks deal 1 more for every 4 HP you’ve lost, up to 6.'},
    {id:'overload',    from:'vesper', x:'Your first attack on a Shocked enemy each turn strikes again.'},
    {id:'highnote',    from:'lark',   x:'The chain bonus keeps growing past chain 5, up to +8.'},
    {id:'twicewound',  from:'tamsin', x:'Your set cards trigger twice before they’re used up.'},
    {id:'strangle',    from:'rowan',  x:'When your turn ends, every Rooted enemy takes 3.'},
    {id:'deepening',   from:'morrow', x:'Hexed deals 3 for each status instead of 2.'}]}]}],
  first:'Joker’s Gambit', firstX:'Deal 8 physical to every enemy. Apply Marked.', ults:[
   {id:'fullhouse', n:'Full House', x:'For each different suit in the party, deal 4 to every enemy and apply that suit’s status.'},
   {id:'newdeal',   n:'New Deal',   x:'Throw away your hand and draw five new cards. The next 2 cards you play this turn cost nothing.'}]},
 maren:{br:[
  {n:'Tides', sk:[
   {id:'swell',       n:'Swell',          x:'Maren’s water attacks deal 3 more to Soaked enemies.'},
   {id:'deepwater',   n:'Deep Water',     x:'Soaked lasts a turn longer when Maren applies it.'},
   {id:'draggedunder',n:'Dragged Under',  x:'When Maren’s turn ends, every Soaked enemy takes 4 damage.'}]},
  {n:'Mending', sk:[
   {id:'gentlehands', n:'Gentle Hands',   x:'Maren’s healing cards heal 3 more.'},
   {id:'brimming',    n:'Brimming',       x:'Maren’s healing past full HP becomes a shield, up to 6.'},
   {id:'strongcurrent',n:'Strong Current',x:'Allies with a shield deal 3 more on their first attack each turn.'}]},
  {n:'Wards', sk:[
   {id:'saltspray',   n:'Salt Spray',     x:'When Maren’s set card triggers, apply Soaked to the attacker.'},
   {id:'seawall',     n:'Sea Wall',       x:'Maren’s set cards block 4 more.'},
   {id:'turningtide', n:'Turning Tide',   x:'Damage blocked by Maren’s set cards also hits the attacker.'}]}],
  first:'High Tide', firstX:'Heal every ally 10 and clear their harmful statuses. Apply Soaked to every enemy.', ult:{id:'reckoning', n:'Reckoning Tide', x:'Deal water damage to every enemy equal to the HP your party is missing, up to 16.'}},
 ash:{br:[
  {n:'Flame', sk:[
   {id:'whiteheat',   n:'White Heat',     x:'Burning deals 1 more to enemies while Ash is standing.'},
   {id:'catchingfire',n:'Catching Fire',  x:'When a Burning enemy falls, apply Burning to every other enemy.'},
   {id:'flareup',     n:'Flare-Up',       x:'When Ash hits a Burning enemy, its fire also burns it at once. This doesn’t use up a turn of Burning.'}]},
  {n:'Wildfire', sk:[
   {id:'scorched',    n:'Scorched Earth', x:'Ash’s first attack card each turn also applies Rooted to Burning enemies.'},
   {id:'tinder',      n:'Tinder',         x:'Ash’s attacks deal 5 more to Rooted enemies.'},
   {id:'firestorm',   n:'Firestorm',      x:'When Wildfire burns an enemy, every other enemy takes 5.'}]},
  {n:'Focus', sk:[
   {id:'fireproof',   n:'Fireproof',      x:'Ash’s own cards no longer cost Ash HP.'},
   {id:'deepbreath',  n:'Deep Breath',    x:'The first card Ash plays each turn with a printed cost of 4 or more costs 1 less.'},
   {id:'overchannel', n:'Overchannel',    x:'Ash’s attacks with a printed cost of 3 or more deal 4 more.'}]}],
  first:'Inferno', firstX:'Deal 6 fire to every enemy, +6 if Burning. Apply Burning.', ult:{id:'supernova', n:'Supernova', x:'Put out every enemy’s fire. Each takes 8 fire damage for each turn its fire had left, up to 24.'}},
 brannoc:{br:[
  {n:'Arms', sk:[
   {id:'heavyhands',  n:'Heavy Hands',    x:'Brannoc’s attacks deal 3 more while Brannoc has a card set.'},
   {id:'groundbreaker',n:'Groundbreaker', x:'Brannoc’s first attack each turn also applies Rooted.'},
   {id:'aftershock',  n:'Aftershock',     x:'Brannoc’s first attack on a Rooted enemy each turn also deals the same damage to every other enemy.'}]},
  {n:'Bulwark', sk:[
   {id:'braced',      n:'Braced',         x:'Brannoc’s set cards block 2 more.'},
   {id:'holdtheline', n:'Hold the Line',  x:'While Brannoc has a card set, every hit on the party deals 1 less.'},
   {id:'unbroken',    n:'Unbroken',       x:'The first of Brannoc’s set cards to trigger each round stays set.'}]},
  {n:'Grit', sk:[
   {id:'thickskin',   n:'Thick Skin',     x:'Brannoc has 8 more HP.'},
   {id:'stepin',      n:'Step In',        x:'Once per fight, when a hit would defeat the Suitless, Brannoc takes it instead.'},
   {id:'oldscars',    n:'Old Scars',      x:'Brannoc’s attacks deal 1 more for every 4 HP Brannoc has lost, up to 6.'}]}],
  first:'Earthshatter', firstX:'Deal 6 earth to every enemy. Apply Rooted.', ult:{id:'laststand', n:'Last Stand', x:'Until Brannoc’s next turn, every hit on the party lands on Brannoc, who can’t fall below 1 HP.'}},
 lark:{br:[
  {n:'Rhythm', sk:[
   {id:'upbeat',      n:'Upbeat',         x:'The chain bonus starts at chain 2, with +1.'},
   {id:'keepbeat',    n:'Keep the Beat',  x:'Once per fight, a pass doesn’t break the chain.'},
   {id:'highnote',    n:'High Note',      x:'The chain bonus keeps growing past chain 5, up to +8.'}]},
  {n:'Ballads', sk:[
   {id:'stirring',    n:'Stirring Words', x:'Inspired allies’ attacks deal 2 more.'},
   {id:'soothing',    n:'Soothing Song',  x:'When an Inspired ally plays a card, they heal 2.'},
   {id:'harmonise',   n:'Harmonise',      x:'Inspired allies’ attacks deal 2 more for each other Inspired ally.'}]},
  {n:'Dirges', sk:[
   {id:'lownotes',    n:'Low Notes',      x:'Hushed takes 4 off the next hit instead of 2.'},
   {id:'funeral',     n:'Funeral March',  x:'Sea Shanty also applies Hushed.'},
   {id:'deepsorrow',  n:'Deep Sorrow',    x:'Soaked enemies deal 2 less with every hit.'}]}],
  first:'Crescendo', firstX:'Every ally gains Inspired. The chain grows by 2.', ult:{id:'lament', n:'Lament', x:'Apply Soaked to every enemy. Until Lark’s next turn, they deal half damage.'}},
 tamsin:{br:[
  {n:'Traps', sk:[
   {id:'barbedwire',  n:'Barbed Wire',    x:'When a trap springs on a Rigged enemy, it takes 4 more.'},
   {id:'partinggift', n:'Parting Gift',   x:'When a Rigged enemy falls, apply Rigged to another enemy.'},
   {id:'snappedshut', n:'Snapped Shut',   x:'When a trap springs on a Rigged enemy, apply Burning to it.'}]},
  {n:'Clockwork', sk:[
   {id:'woundspring', n:'Wound Spring',   x:'When Tamsin’s set card triggers, Tamsin’s next attack deals 4 more.'},
   {id:'shrapnel',    n:'Shrapnel',       x:'When Tamsin’s set card triggers, every enemy takes 2.'},
   {id:'twicewound',  n:'Twice Wound',    x:'Tamsin’s set cards trigger twice before they’re used up.'}]},
  {n:'Demolition', sk:[
   {id:'biggercharge',n:'Bigger Charge',  x:'Tamsin’s attacks deal 5 more to Rigged enemies.'},
   {id:'accelerant',  n:'Accelerant',     x:'Tamsin’s attacks deal 5 more to Burning enemies.'},
   {id:'remote',      n:'Remote Trigger', x:'The first attack Tamsin aims at a Rigged enemy each turn also deals 8 to every other enemy.'}]}],
  first:'Killbox', firstX:'Apply Rigged and Burning to every enemy.', ult:{id:'chainreaction', n:'Chain Reaction', x:'Every Rigged enemy hits itself with the strongest attack card in its hand, then loses Rigged.'}},
 rowan:{br:[
  {n:'Thorns', sk:[
   {id:'bristling',   n:'Bristling',      x:'Enemies who hit an ally with Barkskin take 2.'},
   {id:'creeping',    n:'Creeping Vines', x:'Apply Rooted to the first enemy to hit an ally with Barkskin each round.'},
   {id:'strangle',    n:'Strangle',       x:'When Rowan’s turn ends, every Rooted enemy takes 3.'}]},
  {n:'Growth', sk:[
   {id:'greenshoots', n:'Green Shoots',   x:'When Rowan gives an ally Barkskin, they heal 2.'},
   {id:'deepbark',    n:'Deep Bark',      x:'Barkskin lasts a turn longer when Rowan gives it.'},
   {id:'heartwood',   n:'Heartwood',      x:'Allies with Barkskin heal 3 when their turn starts.'}]},
  {n:'Wild Shape', sk:[
   {id:'claws',       n:'Claws',          x:'Rowan’s attacks deal 2 more while Rowan has Barkskin.'},
   {id:'ripandtear',  n:'Rip and Tear',   x:'Rowan’s attacks deal 2 more to Rooted enemies.'},
   {id:'beastform',   n:'Beast Form',     x:'Rowan’s first attack each turn strikes twice while Rowan has Barkskin.'}]}],
  first:'Overgrowth', firstX:'Every ally gains Barkskin. Apply Rooted to every enemy.', ult:{id:'eldergrove', n:'Elder Grove', x:'Allies who have Barkskin keep it for the rest of the fight.'}},
 morrow:{br:[
  {n:'Curses', sk:[
   {id:'longhex',     n:'Long Hex',       x:'Hexed lasts a turn longer when Morrow applies it.'},
   {id:'festering',   n:'Festering',      x:'When Hexed damages an enemy, apply Marked to it too.'},
   {id:'deepening',   n:'Deepening Hex',  x:'Hexed deals 3 for each status instead of 2.'}]},
  {n:'Drain', sk:[
   {id:'thirst',      n:'Thirst',         x:'When Hexed damages an enemy, the Suitless heals 1.'},
   {id:'sharedblood', n:'Shared Blood',   x:'When Morrow heals the Suitless, other allies heal half as much, rounded up.'},
   {id:'bloodtithe',  n:'Blood Tithe',    x:'When Morrow heals the Suitless past full HP, the rest hits the weakest enemy.'}]},
  {n:'Dread', sk:[
   {id:'dread',       n:'Creeping Dread', x:'Hexed enemies deal 1 less with each hit.'},
   {id:'paralysing',  n:'Paralysing Fear',x:'Hexed enemies can’t steal energy or cut the chain.'},
   {id:'nightmare',   n:'Nightmare',      x:'The first time an enemy has 4 statuses, it loses its next turn. Once per enemy.'}]}],
  first:'Pall of Ruin', firstX:'Apply Hexed, Shocked and Marked to every enemy.', ult:{id:'requiem', n:'Black Requiem', x:'Deal 5 lightning to every enemy for each of its statuses. If any fall, revive a fallen ally at half HP.'}},
 vesper:{br:[
  {n:'Shadows', sk:[
   {id:'slippery',   n:'Slippery',      x:'The first hit on the party each round deals 1 less.'},
   {id:'vanish',     n:'Vanish',        x:'When Vesper sets a card, Vesper becomes Hidden until Vesper’s next turn ends.'},
   {id:'fromdark',   n:'From the Dark', x:'Vesper’s first strike each turn while Hidden deals double damage.'}]},
  {n:'Blades', sk:[
   {id:'livewire',   n:'Live Wire',     x:'Vesper’s attacks deal 2 more to Shocked enemies.'},
   {id:'staticedge', n:'Static Edge',   x:'Vesper’s first attack each turn also applies Shocked.'},
   {id:'overload',   n:'Overload',      x:'Vesper’s first attack on a Shocked enemy each turn strikes again.'}]},
  {n:'Larceny', sk:[
   {id:'lighttouch', n:'Light Touch',   x:'Siphon Cut deals 2 more.'},
   {id:'deeppockets',n:'Deep Pockets',  x:'Up to 2 energy the party didn’t spend carries over to the next round.'},
   {id:'payday',     n:'Payday',        x:'Vesper’s first attack each turn deals 1 more for each energy the party has left after paying, up to 8.'}]}],
  first:'Thousand Cuts', firstX:'Deal 3 lightning to a random enemy, 6 times.', ult:{id:'vault', n:'Empty the Vault', x:'Steal all the enemies’ energy.'}}
};
// Points: the same for everyone, so a companion who joins late starts level. 3 for the Pale Deuce, 1 for each King beaten (s.kings).
const SKILLMAX = 7;
const skillPoints = s => DEV && s.testPts ? SKILLMAX : Math.min(SKILLMAX, (s.cleared >= DISCARD ? 3 : 0) + (s.kings || []).length);
// A character's tree: b = how far down each branch, cap = the capstone is taken. Picks that cost more than the points in hand count for nothing.
const treeCost = t => t.b.reduce((a, n) => a + n, 0) + (t.cap ? 1 : 0);
// The hero's tree also keeps pick (the three borrowed skills) and suit2 (the second suit); cap is which of their two ultimates (1 or 2).
const ultsOf = id => SKILLS[id].ults || [SKILLS[id].ult];
// The ultimate a character uses now: their first one (first, firstX: keep word for word with ULT in battle.html), or the capstone once learned.
// Camp shows it as a card in the Cards tab; its picture is ultArt() below.
const ultNow = (s, id) => { const t = treeOf(s, id), u = t.cap ? ultsOf(id)[t.cap-1] : {n:SKILLS[id].first, x:SKILLS[id].firstX}; return {n:u.n, x:u.x, cap:!!t.cap}; };
// The ultimate as a card face, like the one in the battle hand: ★ for its cost (it costs nothing once the meter is full).
const ultCard = (s, id, cls='') => { const u = ultNow(s, id); return faceHTML({img:`art/cards/${ultArt(s, id)}.webp`, n:u.n, c:0, ch:'★', ca:'free when the meter is full', t:'Ultimate', x:u.x}, cls); };
function treeOf(s, id){
  const t = (s.skills || {})[id], none = {b:[0,0,0], cap:0}; if(id==='hero') Object.assign(none, {pick:[], suit2:null});
  if(!SKILLS[id] || !t) return none;
  const ok = {b:[0,1,2].map(i => Math.max(0, Math.min(3, t.b[i] | 0))), cap:t.b.includes(3) ? Math.max(0, Math.min(ultsOf(id).length, +t.cap || 0)) : 0};
  if(id==='hero') Object.assign(ok, {pick:[...(t.pick || [])], suit2:SUITS[t.suit2] && t.suit2 !== 'X' && t.suit2 !== s.hero.suit ? t.suit2 : null});
  return treeCost(ok) <= skillPoints(s) ? ok : none;
}
const skillsOf = (s, id) => { const t = treeOf(s, id), k = SKILLS[id]; return k ? [...k.br.flatMap((b, i) => b.sk.slice(0, t.b[i])), ...(t.cap ? [ultsOf(id)[t.cap-1]] : [])].map(x => Array.isArray(x.pick) ? borrowed(s, x, t) : x).filter(Boolean) : []; };
// The skill a Borrowed slot copies, as the Suitless has it (null until one is chosen, or if its companion isn't here).
const borrowed = (s, slot, t) => { const o = slot.pick.find(o => t.pick.includes(o.id) && s.recruits.includes(o.from)); return o ? {...o, n:skillName(o)} : null; };
const skillName = o => SKILLS[o.from].br.flatMap(b => b.sk).find(k => k.id===o.id).n;
// The suits the Suitless fights in: their own, and a second one with the Second Suit skill.
const heroSuits = s => { const t = treeOf(s, 'hero'); return [s.hero.suit, ...(t.b[1]===3 && t.suit2 ? [t.suit2] : [])]; };
// A second suit comes with its five starter cards, once per suit in each save.
function giftSuit(s, x){ if(s.gifts[x]) return 0; s.gifts[x] = 1; const S = SUITS[x]; addCards(s, {[S.open]:2, [S.pay]:2, [S.rx]:1}, true); return 5; }
// Class cards: each companion's own-suit starter cards belong to them alone (Adam, 14 December 2026). Court companions'
// cards carry own:'id' in CARDS already; the Discard companions' starter cards are marked here.
for(const [id, m] of Object.entries(COMPANIONS)) for(const k in m.deck) if(CARDS[k].s === m.suit) CARDS[k].own ??= id;
// Testing on this computer (localhost, Live Server, a file): shows test-only buttons, like recruiting a court companion early.
const DEV = typeof location !== 'undefined' && (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:');
// The copy uploaded to itch.io runs from itch's own servers (html-classic.itch.zone). Fights and crash reports from it are marked 'itch', and it has no offline play.
const ITCH = typeof location !== 'undefined' && /(^|\.)itch\.(zone|io)$/.test(location.hostname);
// A drawn stand-in for a character with no art yet: a hooded figure in the suit colour.
const placeholderArt = id => { const m = COMPANIONS[id], col = SUITS[m.suit].col;
  return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 100"><rect width="60" height="100" fill="#141a15"/><path fill="${col}" d="M30 10c-10 0-16 8-16 18 0 6 2 10 5 13-8 5-13 14-13 26v33h48V67c0-12-5-21-13-26 3-3 5-7 5-13 0-10-6-18-16-18z"/><text x="30" y="76" text-anchor="middle" font-family="Georgia,serif" font-size="20" font-weight="700" fill="#141a15">${m.n[0]}</text></svg>`); };
// The same kind of stand-in for an enemy or a story character with no art: m = {n, suit}; a crown for the court's great names.
const standIn = (m, crown) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 100"><rect width="60" height="100" fill="#141a15"/><path fill="${SUITS[m.suit].col}" d="M30 14c-10 0-16 8-16 18 0 6 2 10 5 13-8 5-13 14-13 26v29h48V71c0-12-5-21-13-26 3-3 5-7 5-13 0-10-6-18-16-18z"/>${crown ? `<path fill="#d8b25a" d="M17 17l3-13 6 7 4-9 4 9 6-7 3 13z"/>` : ''}<text x="30" y="80" text-anchor="middle" font-family="Georgia,serif" font-size="20" font-weight="700" fill="#141a15">${m.n.replace(/^The /,'')[0]}</text></svg>`);
// Test only: a court companion joins this save now, with their starter deck (camp shows the button on localhost only).
function recruitTest(s, id){ join(s, id); store(s); }
// Someone joins for good: their starter deck comes with them.
function join(s, id){ if(s.recruits.includes(id)) return; const m = COMPANIONS[id]; s.recruits.push(id); addCards(s, m.deck); s.decks[id] = {...m.deck}; }
// Test only: 2 copies of every card in a court's set, 1 of each Legendary.
const courtSet = c => Object.keys(CARDS).filter(k => CARDS[k].court===c);
function courtTest(s, c){ addCards(s, Object.fromEntries(courtSet(c).map(k => [k, CARDS[k].r==='Legendary' ? 1 : 2])), true); store(s); }
const BYSUIT = {H:'maren',D:'ash',C:'brannoc',S:'vesper'};
function recruitOrder(suit){
  const first = PARTNER[suit];
  const mid = (suit==='D' ? ['S','H','C'] : ['H','D','C','S']).filter(s => s !== suit && s !== first);
  return [first, ...mid, suit].map(s => BYSUIT[s]);
}
// Who joins at recruit number k (0-3) in this save: those already met keep their place, the rest follow in order.
// A court stage names its companion outright (courts.js recruit:'morrow'), so a name comes back as it is.
const recruitAt = (s, k) => { if(typeof k === 'string') return k; const met = s.recruits.filter(id => !COMPANIONS[id].court);   // court companions don't take a Discard place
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
 warden:{img:'art/sprites/warden.webp',n:'Crossroads Warden',tag:'Warden',suit:'X',hp:40,spd:1,elite:1,deck:{pike:3,crush:2,shieldwall:2,toll:3}},
 deuce:{img:'art/sprites/deuce.webp',n:'The Pale Deuce',tag:'The Deuce',suit:'X',hp:50,spd:2,boss:1,deck:{wilddeal:3,gambit:3,reshuffle:2,cutdeck:2}}
};
// Stage rewards: a card id, or 'open' / 'pay' / 'rx' for the chosen suit's card.
const LEGS = ['Ditchwater Road','Mirefen','Cinderwood','The Joker’s Toll'];
const STAGES = [
 {n:'Waking Ditch',foes:['bandit'],rw:'strike',d:'You wake in a ditch with a sword and no name anyone will say.'},
 {n:'Crossroads Robbery',foes:['bandit','crow'],rw:'ration',d:'A bandit and his trained crow work the crossroads.'},
 {n:'Crow-Field',foes:['crow','crow'],rw:'open',d:'Storm crows nest in the dead wheat. They don’t like visitors.'},
 {n:'Ditch Toll',foes:['bandit','bandit'],rw:'feint',d:'Two bandits charge for the road. They think you’re an easy mark.'},
 {n:'The First Ally',foes:['bandit','lurker'],rw:'heavy',recruit:0,d:'Someone else is fighting on this road. Help them.'},
 {n:'Leech Ford',foes:['leech','leech'],rw:'ration',d:'The only ford across the Mirefen. You notice something at the edge of the water.'},
 {n:'Sinking Path',foes:['lurker','leech'],rw:'pay',d:'The path sinks a little more with every step.'},
 {n:'Bog Hollow',foes:['lurker','lurker','leech'],rw:'expose',d:'A hollow full of creatures waits under the water.'},
 {n:'Drowned Shrine',foes:['shuffler','leech'],rw:'sweep',d:'Joker cultists have defaced an old shrine.'},
 {n:'The Crossroads Warden',foes:['warden','bandit'],rw:'parry',recruit:1,kind:'elite',d:'A hulking toll-keeper who answers to the Joker’s coin.'},
 {n:'Burnt Mill',foes:['imp','imp'],rw:'rx',d:'Cinderwood begins. The mill still smoulders.'},
 {n:'Ember Kiln',foes:['imp','crow'],rw:'rx',d:'Imps feed the kiln. Crows ride its heat.'},
 {n:'Charred Chapel',foes:['shuffler','imp'],rw:'feint',d:'A cultist preaches the reshuffle to a congregation of ash.'},
 {n:'Ash Ridge',foes:['imp','crow','bandit'],rw:'sweep',d:'The ridge road, and everything that hunts on it.'},
 {n:'A Third Banner',foes:['lurker','imp','shuffler'],rw:null,recruit:2,d:'An ally is cornered at the ridge’s end.'},
 {n:'Cult Road',foes:['shuffler','shuffler'],rw:'heavy',d:'Masked pilgrims walk toward the courts.'},
 {n:'Mask Market',foes:['shuffler','crow','leech'],rw:'pay',d:'The cult trades in faces here.'},
 {n:'Torn Banners',foes:['lurker','imp','shuffler'],rw:'expose',d:'The courts’ banners, cut down and trampled.'},
 {n:'Gate of the Courts',foes:['bandit','shuffler','crow'],rw:'ration',d:'The last gate before the four courts.'},
 {n:'The Pale Deuce',tag:'The Deuce',foes:['deuce','shuffler','shuffler'],rw:'wildcard',recruit:3,kind:'boss',d:'The Joker’s herald. Defeat the Deuce and the fight ends.'}
];
// ---------- the courts (courts.js) ----------
// STAGES runs straight on: 0-19 the Discard, then 20 stages per court. A stage's index is the only number the game passes around;
// these helpers turn it into "stage 7 of the Court of Spades" and say whether it's done, next or locked.
// Progress: s.cleared counts Discard stages only; s.courts = {S:7, …} counts each court's, and is missing until the player first enters it.
const DISCARD = 20, CT = window.COURTS || {ORDER:[], ENEMIES:{}, COURTS:{}, TUNE:{}, SKILLS:{}};
const DN = window.DUNGEONS || {LIST:[], ENEMIES:{}, D:{}, TUNE:{}, SKILLS:{}, BOONS:{}, PAY:{}};
Object.assign(ENEMIES, CT.ENEMIES, DN.ENEMIES);
for(const c of CT.ORDER) STAGES.push(...CT.COURTS[c].stages.map(st => ({...st, court:c})));
// After the courts come the dungeons (dungeons.js), 7 fights each: the six that can come first, then the boss.
const DEEP = STAGES.length, dunAt = id => DEEP + 7*DN.LIST.indexOf(id), dunOf = i => i >= DEEP ? DN.LIST[Math.floor((i - DEEP)/7)] : null;
for(const id of DN.LIST){ const d = DN.D[id]; for(const f of [...d.fights, {...d.boss, kind:'boss'}]) STAGES.push({...f, court:d.court, dun:id}); }
const courtOf = i => i < DISCARD ? null : i >= DEEP ? DN.D[dunOf(i)].court : CT.ORDER[Math.floor((i - DISCARD)/20)];   // null: the Discard
const courtAt = c => c ? DISCARD + 20*CT.ORDER.indexOf(c) : 0;                       // the index of a court's stage 1
const posOf = i => i >= DEEP ? (i - DEEP) % 7 : i % 20;                             // 0-19 within its own road (a dungeon's fights: 0-5, boss 6)
const doneIn = (s, c) => c ? s.courts[c] || 0 : s.cleared;
const stopState = (s, i) => { if(dunOf(i)) return 'live'; const n = doneIn(s, courtOf(i)), p = posOf(i); return p < n ? 'done' : p === n && (!courtOf(i) || courtOpen(s, courtOf(i))) ? 'live' : 'locked'; };
const isDone = (s, i) => stopState(s, i) === 'done', isNext = (s, i) => stopState(s, i) === 'live';
const progress = s => s.cleared + Object.values(s.courts || {}).reduce((a, n) => a + n, 0);   // every stage cleared anywhere
const stageNo = i => posOf(i) + 1;
const stageName = i => dunOf(i) ? DN.D[dunOf(i)].n : courtOf(i) ? `${CT.COURTS[courtOf(i)].name}, stage ${stageNo(i)}` : `Stage ${stageNo(i)}`;
// The fight the player is working towards on the road they're standing on (camp builds decks for it).
// s.at is a stage index, 'm0'-'m3' (a market in the Discard), 'mS' (a court's market) or 'dS1' (a dungeon); roadOf says which map that's on.
const roadOf = at => typeof at === 'number' ? courtOf(at) : /^[md][SHDC]/.test(at || '') ? at[1] : null;
const nextStage = s => { const c = roadOf(s.at); return courtAt(c) + Math.min(19, doneIn(s, c)); };
// Where a character stands, for the home screen and the character list: the next stage, or the place once its road is done.
const whereNow = s => { const c = roadOf(s.at); return (doneIn(s, c) >= 20 ? (c ? CT.COURTS[c].name : 'the Discard') : stageName(nextStage(s))).replace(/^Stage/, 'stage').replace(/^The /, 'the '); };
// Your own court comes first. Once its King has fallen, the others open, in any order.
const courtOpen = (s, c) => s.cleared >= DISCARD && (c === s.hero.suit || s.kings.includes(s.hero.suit));
// How many Kings had fallen before this one: 0-3. Courts get tougher with it (courts.js TUNE step and fierce).
// The finale (dungeons.js J1) is run like a dungeon, but it opens with the fourth King and belongs to no court.
const FINALE = 'J1', finaleOpen = s => (s.kings || []).length >= 4;
const growth = c => CT.TUNE[c] || {step:[1, 1, 1, 1], fierce:[0, 0, 0, 0]};
const stepOf = (s, c) => { const k = s.kings.indexOf(c); return Math.min(3, k < 0 ? s.kings.length : k); };
// How sturdy the enemies are on stage i, and how much extra their hits deal.
const toughAt = (s, i) => { const c = courtOf(i); return c ? (DN.TUNE[dunOf(i)] || CT.TUNE[c]).hp[posOf(i)] * growth(c).step[stepOf(s, c)] : TOUGH[i]; };
const fierceAt = (s, i) => { const c = courtOf(i); return c ? (DN.TUNE[dunOf(i)] || CT.TUNE[c]).bite[posOf(i)] + growth(c).fierce[stepOf(s, c)] : FIERCE[i]; };
// How much sturdier enemies are on each stage (1 = the HP listed in ENEMIES). Raise a number to make that stage harder.
const TOUGH = [1, 0.8, 1, 1, 1.5, 1.5, 1.55, 0.9, 1.85, 1.1, 2.05, 1.7, 2.4, 1.3, 1.45, 2.6, 1.1, 1.1, 1.1, 2.0];
// Extra damage on every enemy attack, per stage.
// Steady hand (v0.9): after STEADY_AFTER losses in a row on a stage not yet cleared, the defeat screen offers a retry
// with enemies at STEADY_HP of their health and the grade capped at B. Strong players still get the challenge; nobody stays stuck.
const STEADY_HP = 0.75, STEADY_AFTER = 2;
// Losses in a row on a stage the player hasn't cleared yet (s.lost, by stage index). A win clears it.
function noteLoss(s, i){ if(isDone(s, i)) return 0; s.lost[i] = (s.lost[i]||0) + 1; store(s); return s.lost[i]; }
const FIERCE = [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2];
// Enemy skills on a stage: always-on effects, shown by name in the hit sums (red chips), the enemy pop-up in battle
// and the stage info on the map. Fierce is on every enemy of the stage; court enemies also have their own (skillsOfFoe, from courts.js).
// Each skill: k (key), n (name), lv (how much), x (what it does).
const foeSkills = (i, s) => { const n = fierceAt(s, i); return n ? [{k:'fierce', n:'Fierce', lv:n, x:`Their attacks deal ${n} more damage on every hit.`}] : []; };
const skillsOfFoe = id => (ENEMIES[id].sk || []).map(([k, n, o]) => ({k, name:n, x:(DN.SKILLS[k] || CT.SKILLS[k])(o), ...o}));   // o.n is the skill's number, so its name is `name`
// How strict the grade is, per stage. Grades start at 100: −25 per fallen ally, −6 for each round after `rounds`,
// and −1 for every `dmg` damage the party takes. Smaller numbers make an S harder to earn.
const GRADING = {
  rounds:[4, 4, 4, 4, 4, 4, 4, 4, 4, 3, 3, 3, 3, 3, 3, 4, 3, 3, 3, 6],
  dmg:   [6, 6, 6, 6, 5, 4, 4, 3.5, 3.5, 3, 3, 3, 3, 2.5, 2.5, 2.5, 2.5, 2.5, 2.5, 4]
};
// The same two numbers for any stage, the courts' included.
// A court you reach later is graded harder: the party has more skills and cards by then (Adam, 20 December 2026, from player data).
// LATER_S is what `dmg` is multiplied by when the court is your 1st, 2nd, 3rd or 4th. Pass the save, or it grades as a 1st visit.
const LATER_S = [1, 0.9, 0.8, 0.7];
const gradingAt = (i, s) => { const c = courtOf(i), p = posOf(i), G = c && CT.TUNE[c] || GRADING, k = c && CT.TUNE[c] && s ? stepOf(s, c) : 0; return {rounds:G.rounds[p], dmg:G.dmg[p] * LATER_S[k]}; };
const rewardId = (rw, suit) => rw==='open'?SUITS[suit].open:rw==='pay'?SUITS[suit].pay:rw==='rx'?SUITS[suit].rx:rw;
// Who may put a card in their deck: the hero takes Suitless + their suit; companions take their suit + Suitless.
function canUse(charId, cardId, save){
  const c = CARDS[cardId]; if(!c || c.enemy) return false;
  if(charId==='hero') return c.s==='X' || c.s===save.hero.suit || !c.own && heroSuits(save).includes(c.s);   // a second suit (skill) leaves out class cards
  const m = COMPANIONS[charId]; return !c.hero && (c.s===m.suit || c.s==='X') && (!c.own || c.own===charId);   // class cards: their owner only
}
// Save format, versioned. localStorage can be missing in some viewers, so every access is wrapped.
const KEY = 'suitless.save', VER = 1;
let mem = null, FOILS = {}, GILDS = {};   // FOILS, GILDS: this save's foil and gilded cards, for cardFace (set by fix)
function fix(s){ if(s){ s.run ??= 'first'; s.cid ??= Date.now().toString(36) + Math.random().toString(36).slice(2, 6);   // run: marks one playthrough in the play stats (saves from before the stats are all 'first')
  s.shards ??= 0; s.pity ??= 0; s.shop ??= null; s.fresh ??= {}; s.presets ??= {}; s.pnames ??= {}; s.offer ??= null; s.at ??= null; s.lit ??= s.cleared; s.lost ??= {}; s.skills ??= {}; s.kings ??= []; s.gifts ??= {}; s.courts ??= {}; s.clit ??= {}; s.once ??= {}; s.dun ??= {}; s.dun.done ??= {}; s.dun.lost ??= {}; s.dun.run ??= null; s.ends ??= []; s.daily ??= {last:null, streak:0, best:null}; s.daily.top ??= s.daily.streak || 0;   /* top: the longest daily streak (camp Journal: Your record) */ s.foil ??= {}; s.gild ??= {}; s.swins ??= {}; s.outfit ??= null; s.guide ??= 0; if(!s.nameless){ s.nameless = 1; if(s.hero){ if(s.hero.name && s.hero.name !== 'Wanderer') s.unnamed = s.hero.name; s.hero.name = ''; } }   /* unnamed: the map says why, once */ FOILS = s.foil; GILDS = s.gild;   // courts: stages cleared in each court; clit: how far each court's road is lit; at: where the party stands on the map; lit: how far the road is lit; skills: each character's tree (treeOf); kings: courts whose King is beaten; gifts: second suits whose starter cards were given; once: the free cards bought from court markets; dun: dungeons (done: wins each, lost: runs lost in a row before the first win, run: the one in progress, see dunStart); ends: the endings seen (ending.html); daily: the daily challenge (dailyWin); foil: foil cards bought, swins: S-grade wins with each card in a deck (noteS); outfit: the hero's outfit (OUTFITS); guide: 1 shows the guided first fights (battle.html guide()), only for characters made since 22 December 2026
  if(!s.best){ s.best = {}; const L = peek(LOG, null);   // best: the best grade per stage (by index). Older saves fill it in from this playthrough's fights in the play log.
    for(const f of (L && L.fights) || []) if(f.run===s.run && f.r==='win' && f.g) noteBest(s, f.stage-1, f.g); }
  if(!s.found){ s.found = {}; for(const d of [s.owned, ...Object.values(s.decks)]) for(const k in d) s.found[k] = 1; }
  if(!s.swinsLog){ s.swinsLog = 1; swinsFromLog(s); }
  trimFree(s); } return s; }
// Once per save (Adam, 21 December 2026): S wins from before foils existed count too. The play log keeps each fight's grade and decks;
// a card's count becomes the higher of the two, so nothing is counted twice. Only this device's log, and dailies aren't in it.
function swinsFromLog(s){ const L = peek(LOG, null), n = {};
  for(const f of (L && L.fights) || []) if(f.run === s.run && f.r === 'win' && f.g === 'S' && !f.dun && f.decks)
    for(const k of new Set(Object.values(f.decks).flatMap(d => Object.keys(d || {})))) n[k] = (n[k] || 0) + 1;
  for(const k in n) if(CARDS[k]) s.swins[k] = Math.max(s.swins[k] || 0, n[k]); }
// Once per save (Adam, 21 December 2026): free (0-cost) cards from before they left drops, packs and the shop come out of older saves.
// Each keeps what a player could have today (a companion's starter copies, plus one bought in a court market), and every copy taken
// is paid back at its market price (PRICE). A deck that lost one gets a spare card the same character can use, so it keeps its size.
// s.trimmed = {n, g} until the map has said so (suitless.html).
function trimFree(s){ if(s.trim0) return; s.trim0 = 1; let n = 0, g = 0;
  for(const k of Object.keys(CARDS).filter(later)){
    const keep = s.recruits.reduce((a, id) => a + (COMPANIONS[id].deck[k] || 0), 0) + (s.once[k] ? 1 : 0), cut = (s.owned[k] || 0) - keep;
    if(cut <= 0) continue;
    if(keep) s.owned[k] = keep; else delete s.owned[k];
    n += cut; g += cut * PRICE[CARDS[k].r];
    // Decks may now hold more than are owned: take from the hero and guests first, the card's own companion last.
    const ids = roster(s).sort((a, b) => (CARDS[k].own === a || (COMPANIONS[a] && COMPANIONS[a].deck[k]) ? 1 : 0) - (CARDS[k].own === b || (COMPANIONS[b] && COMPANIONS[b].deck[k]) ? 1 : 0));
    let over = roster(s).reduce((a, id) => a + ((s.decks[id] || {})[k] || 0), 0) - keep;
    for(const id of ids){ const d = s.decks[id]; while(over > 0 && d && d[k]){ d[k]--; if(!d[k]) delete d[k]; over--; refill(s, id); } } }
  if(n){ s.shards += g; s.trimmed = {n, g}; } }
// One spare owned card for a deck that lost one: usable by that character, not free, under 3 copies (2 for Legendaries), most spare first.
function refill(s, id){ const d = s.decks[id], k = Object.keys(s.owned).filter(k => !later(k) && canUse(id, k, s) && free(s, k) > 0 && (d[k] || 0) < (CARDS[k].r === 'Legendary' ? 2 : 3)).sort((a, b) => free(s, b) - free(s, a))[0];
  if(k) d[k] = (d[k] || 0) + 1; }
// cid: which character this is (for cloud saves and the shelf). Older saves get one the first time they load, kept straight away.
function load(){ try{ const s = JSON.parse(localStorage.getItem(KEY)); if(s && s.ver===VER){ const had = !!s.cid; fix(s); if(!had) store(s, true); return s; } }catch(e){} return fix(mem); }
// quiet: only moving the save around (switching characters, a copy from the cloud), so it isn't a new change to send.
function store(s, quiet){ if(s && !quiet){ s.upd = Date.now(); if(mine(s)) dirt(s.cid, 1); } mem = s; try{ localStorage.setItem(KEY, JSON.stringify(s)); }catch(e){} if(!quiet) cloudSoon(); }
function wipe(){ mem = null; try{ localStorage.removeItem(KEY); }catch(e){} }
// The hero has no name (Adam, 23 December 2026): it's "The Suitless" everywhere until the Suitless ending, where the
// sibling asks what to call you and the name box opens (story.js 'ask'). Saves from before lose their typed name once
// (fix(): s.nameless). Use heroName(s), never s.hero.name, for anything players see.
const heroName = s => (s && s.nameless && s.hero && s.hero.name) || 'The Suitless';
function newGame(gender, name, suit){   // name is no longer used (kept so older callers still work)
  shelve();   // whoever was being played waits on the shelf (Load a character)
  const deck = heroDeck(suit);
  const s = {ver:VER, run:Date.now().toString(36), hero:{gender, name:'', suit}, nameless:1, cleared:0, recruits:[], party:[], owned:{...deck}, decks:{hero:{...deck}}, best:{}, swins:{}, foil:{}, gild:{}, shards:0, pity:0, shop:null, fresh:{}, presets:{}, guide:1, found:Object.fromEntries(Object.keys(deck).map(k=>[k,1]))};
  const a = account(); if(a) s.acct = a.name;   // signed in: this character goes to the cloud too
  fix(s); store(s); return s;   // fix adds the fields newer versions brought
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
function balance(){ let h = 7; for(const ch of JSON.stringify([ENEMIES, STAGES.map(s=>s.foes), TOUGH, FIERCE, GRADING, CT.TUNE, DN.TUNE, Object.values(CT.ENEMIES).map(e=>[e.hp, e.deck, e.sk]), Object.values(CARDS).map(c=>[c.c, c.x]), SKILLS, Object.values(COMPANIONS).map(c=>[c.hp, c.spd])])) h = (h*31 + ch.charCodeAt(0)) | 0; return (h>>>0).toString(36); }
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
  const f = {run:s.run, v:balance(), at:new Date().toISOString().slice(0,16), t0:Date.now(), suit:s.hero.suit, stage:stage+1, replay:isDone(s, stage), party:[...s.party], guest, decks, used:{}, chain:0, breaks:0};
  if(dunOf(stage)){ const r = s.dun.run; Object.assign(f, {dun:r.id, fight:r.at + 1, boons:[...r.boons], replay:!!s.dun.done[r.id]}); if(r.steady) f.steady = 1; }
  if(courtOf(stage)){ f.court = courtOf(stage); f.step = stepOf(s, f.court); }   // stage 21 and up: which court, and how many Kings had fallen before
  const sk = ['hero', ...s.party].filter(id => skillsOf(s, id).length); if(sk.length) f.skills = Object.fromEntries(sk.map(id => [id, skillsOf(s, id).map(k => k.id)]));   // only when someone has skills (borrowed ones and the second ultimate included)
  const two = heroSuits(s)[1]; if(two) f.suit2 = two;   // the Suitless's second suit
  return f;
}
const fightSave = f => keep(NOW, f);
// This character's finished fights on this device (camp Journal: Your record). Dailies aren't in the log.
const myFights = s => ((peek(LOG, null) || {}).fights || []).filter(f => f.run === s.run && (f.r === 'win' || f.r === 'loss'));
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
    const body = JSON.stringify({game:'suitless', version:1, player:L.player, fights:ITCH ? todo.map(f => ({...f, src:'itch'})) : todo}), opts = {method:'POST', body, headers:{'Content-Type':'text/plain'}, keepalive:body.length < 60000};
    // Only a clear answer from the sheet counts: 'ok', or 'bad' (it refused them, so sending again won't help).
    // Anything else (no answer, an error page) and the fights stay on the phone for next time; the sheet ignores repeats.
    const r = await fetch(SEND_URL, opts), t = (await r.text()).trim();
    done = r.ok && (t==='ok' || t==='bad');
    if(done){ const M = getLog(); M.sent = Math.max(M.sent||0, todo.at(-1).n); keep(LOG, M); }
  }catch(e){}
  sending = false;
  if(done && getLog().fights.some(f => f.n > getLog().sent)) sendFights();
}
// ---------- crash log ----------
// Errors players never see on their own (Adam, 21 December 2026): any uncaught error is kept on the phone (suitless.errs, at most
// 20, repeats counted) and sent to the Errors tab of Adam's sheet. Only the message, where in the code, the page, the kind of device
// and the balance code: no names. Same rules as fight results: not from localhost, and not when sending is turned off.
const ERRS = 'suitless.errs';
function noteErr(msg, at){ msg = String(msg || '').slice(0, 300); if(!msg || /^Script error\.?$/.test(msg)) return;   // "Script error." comes from browser add-ons
  const L = peek(ERRS, []), page = typeof location !== 'undefined' ? (location.pathname.split('/').pop() || 'index.html') + location.hash.slice(0, 30) : '';
  const same = L.find(e => e.msg === msg && e.at === at && e.page === page);
  if(same) same.n++; else { L.push({msg, at:String(at || '').slice(0, 120), page, n:1, t:new Date().toISOString().slice(0, 16)}); if(L.length > 20) L.shift(); }
  keep(ERRS, L); setTimeout(sendErrs, 2000); }
let errBusy = false;
async function sendErrs(){
  const L = peek(ERRS, []); if(errBusy || !L.length || !SEND_URL || !sendOn() || typeof fetch !== 'function' || typeof location === 'undefined' || /^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname) || location.protocol === 'file:') return;
  errBusy = true;
  try{ const r = await fetch(SEND_URL, {method:'POST', body:JSON.stringify({game:'suitless', kind:'err', v:balance(), dev:(ITCH ? 'itch · ' : '') + String(navigator.userAgent).slice(0, 190), errs:L}), headers:{'Content-Type':'text/plain'}, keepalive:true});
    if((await r.text()).includes('ok')) keep(ERRS, peek(ERRS, []).slice(L.length)); }catch(e){} errBusy = false; }
if(typeof addEventListener === 'function'){
  addEventListener('error', e => noteErr(e.message, `${String(e.filename || '').split('/').pop()}:${e.lineno}:${e.colno}`));
  addEventListener('unhandledrejection', e => noteErr(e.reason && (e.reason.message || e.reason), e.reason && e.reason.stack ? String(e.reason.stack).split('\n')[1] : ''));
  setTimeout(sendErrs, 3000);   // anything left from last time
}
// ---------- cloud saves ----------
// A save name and a 4-digit PIN keep a player's characters in Adam's sheet (tools/sheet/fights-sheet.gs, the Saves tab), so they
// can carry on from another phone or browser (Adam, 21 December 2026). One name holds any number of characters. The PIN is never
// kept: only `key`, a fingerprint (SHA-256) of the name and PIN, which the sheet checks. suitless.save is always the character
// being played, so the other pages never notice; the rest on this phone wait in suitless.chars (the shelf), by character id (cid).
// s.acct is the save name a character belongs to: only those go to the cloud, so a friend signing in here can't take yours.
// Every change is sent a few seconds later, or when the page closes; until the sheet says ok it waits in suitless.dirty.
// Not from localhost unless localStorage suitless.cloudTest is 1.
const ACCT = 'suitless.account', CHARS = 'suitless.chars', DIRTY = 'suitless.dirty';
const account = () => peek(ACCT, null);
const mine = s => { const a = account(); return !!(a && s && s.acct === a.name); };
const cloudOn = () => !!SEND_URL && typeof fetch === 'function' && typeof location !== 'undefined' && location.protocol !== 'file:' && typeof crypto !== 'undefined' && !!crypto.subtle
  && (!/^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname) || peek('suitless.cloudTest', null) === 1);
const SAVENAME = /^[a-z0-9 _.'-]{2,16}$/;   // the sheet checks the same
const nameOk = n => SAVENAME.test(n.trim().toLowerCase()), pinOk = p => /^\d{4}$/.test(p);
async function keyOf(name, pin){ const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`suitless:${name}:${pin}`)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
// One question to the sheet. Its answer is {r:'ok'|'new'|'wrong'|'locked'|…, …}, or null when there's no answer (offline, or the
// sheet's script hasn't been updated for saves yet).
async function ask(o, keepalive){ if(!cloudOn()) return null;
  try{ const body = JSON.stringify({game:'suitless', ...o}), r = await fetch(SEND_URL, {method:'POST', body, headers:{'Content-Type':'text/plain'}, keepalive:!!keepalive && body.length < 60000}); return JSON.parse(await r.text()); }catch(e){ return null; } }
// make: setting up (a free name becomes theirs). Without it (loading on another phone) a free name means a typing slip: 'none'.
// Answers 'ok', 'new', 'none', 'wrong', 'locked' or 'offline'. Signing in claims this phone's characters that have no save name yet.
async function signIn(name, pin, make){ name = name.trim().toLowerCase(); const key = await keyOf(name, pin), a = await ask({kind:'auth', name, key});
  if(!a) return 'offline'; if(a.r === 'new' && !make) return 'none'; if(a.r !== 'ok' && a.r !== 'new') return a.r;
  keep(ACCT, {name, key});
  const s = load(); if(s && !s.acct){ s.acct = name; store(s, true); dirt(s.cid, 1); }
  const sh = shelf(); for(const c of Object.values(sh)) if(!c.acct){ c.acct = name; dirt(c.cid, 1); } keep(CHARS, sh);
  cloudPush(); return a.r; }
function signOut(){ try{ localStorage.removeItem(ACCT); localStorage.removeItem(DIRTY); }catch(e){} }
function dirt(cid, on){ const d = peek(DIRTY, {}); if(on) d[cid] = 1; else delete d[cid]; keep(DIRTY, d); }
const shelf = () => peek(CHARS, {}) || {};
function shelve(){ const cur = load(); if(!cur) return; const sh = shelf(); sh[cur.cid] = cur; keep(CHARS, sh); wipe(); }
// Plays a character from the shelf or the cloud: the one being played goes on the shelf.
function play(s){ shelve(); const sh = shelf(); delete sh[s.cid]; keep(CHARS, sh); fix(s); store(s, true); return s; }
// Every character on this phone, the one being played first, then the rest by when they were last played.
function chars(){ const s = load(); return [...(s ? [s] : []), ...Object.values(shelf()).sort((a, b) => (b.upd || 0) - (a.upd || 0))]; }
// A line about how far a character has got, for lists (also sent to the sheet as Progress).
const howFar = s => { try{ const k = (s.kings || []).length; return `${SUITS[s.hero.suit].n} · ${k ? `${k} King${k > 1 ? 's' : ''} · ` : ''}${whereNow(s)}`; }catch(e){ return SUITS[s.hero.suit] ? SUITS[s.hero.suit].n : ''; } };
// Deleting a character: off this phone, and out of the cloud if it's this save name's.
function forget(s){ if(!s) return; const a = account(); if(mine(s)) ask({kind:'del', name:a.name, key:a.key, cid:s.cid}); dirt(s.cid, 0); const sh = shelf(); delete sh[s.cid]; keep(CHARS, sh); if(load() && load().cid === s.cid) wipe(); }
let cloudT = null, pushing = false;
function cloudSoon(){ if(!cloudOn() || !account()) return; clearTimeout(cloudT); cloudT = setTimeout(cloudPush, 3000); }
if(typeof addEventListener === 'function') addEventListener('pagehide', () => { if(cloudT){ clearTimeout(cloudT); cloudPush(true); } });
// Sends every changed character of this save name. A copy is only marked sent if it hasn't changed again meanwhile.
async function cloudPush(closing){ cloudT = null; const a = account(); if(!a || pushing || !cloudOn()) return; pushing = true;
  try{ for(const cid of Object.keys(peek(DIRTY, {}))){
    const s = chars().find(c => c.cid === cid); if(!s || s.acct !== a.name){ dirt(cid, 0); continue; }
    const r = await ask({kind:'save', name:a.name, key:a.key, cid, hero:heroName(s), suit:s.hero.suit, prog:howFar(s), upd:s.upd || 0, save:JSON.stringify(s)}, closing);
    if(!r) break;   // offline: everything waits for next time
    const now = chars().find(c => c.cid === cid); if(['ok', 'old', 'bad'].includes(r.r) && (!now || now.upd === s.upd)) dirt(cid, 0);
  } }finally{ pushing = false; } }
// What the sheet holds under this save name: [{cid, hero, suit, prog, upd}], or null (offline, or the PIN changed).
async function cloudList(){ const a = account(); if(!a) return null; const r = await ask({kind:'list', name:a.name, key:a.key}); return r && r.r === 'ok' ? r.list : null; }
async function cloudLoad(cid){ const a = account(); if(!a) return null; const r = await ask({kind:'load', name:a.name, key:a.key, cid}); try{ return r && r.r === 'ok' ? JSON.parse(r.save) : null; }catch(e){ return null; } }
// On the home screen and map: if another phone or browser has played the current character since, carry on from that copy.
// true when it took the cloud's copy.
// go: asked just before the copy is taken, so a slow answer can't swap the save once the player has moved on.
async function cloudCatchUp(go){ cloudPush(); const s = load(); if(!mine(s)) return false; const L = await cloudList(), c = L && L.find(x => x.cid === s.cid);
  if(!c || c.upd <= (s.upd || 0)) return false;
  const n = await cloudLoad(s.cid), cur = load(); if(!n || !cur || cur.cid !== n.cid || n.upd <= (cur.upd || 0) || go && !go()) return false;
  fix(n); store(n, true); dirt(n.cid, 0); return true; }
// Every noted fight, plus where the current save stands (decks and cards, not the name), in the format tools/stats.mjs reads.
// Nothing calls it since the map's Share button went (22 December 2026): it's a backup, from the browser console: copy(JSON.stringify(SL.playStats())).
function playStats(){
  const L = getLog(), s = load();
  return {game:'suitless', version:1, ...L, now:s && {run:s.run, suit:s.hero.suit, cleared:s.cleared, recruits:s.recruits, party:s.party, decks:s.decks, owned:s.owned, shards:s.shards}};
}
// Clearing a stage: grant its reward and any recruit. Used by the map's playtest button now, and by battles later.
function clearStage(s, i){
  if(!isNext(s, i)) return null;
  const st = STAGES[i], c = courtOf(i), got = [];
  const rid = rewardId(st.rw, s.hero.suit);
  if(rid){ addCards(s,{[rid]:1},true); got.push(CARDS[rid].n); }
  if(st.recruit!=null){
    const id = recruitAt(s, st.recruit), m = COMPANIONS[id];
    join(s, id);
    if(s.party.length<2 && !s.party.includes(id)) s.party.push(id);
    got.unshift(`${m.n} joins`);
  }
  if(c){ s.courts[c] = (s.courts[c]||0) + 1; if(s.courts[c]===20 && !s.kings.includes(c)) s.kings.push(c); }   // the King falls: a skill point, and the world gets tougher
  else s.cleared++;
  store(s); return got;
}
// ---------- Rewards (v0.8): first-clear card, a random drop every win, Card Shards, the shop ----------
const RAR = ['Common','Rare','Epic','Legendary'];
const ODDS = {S:[55,33,10,2], A:[65,28,6,1], B:[75,21,4,0], C:[85,14,1,0], D:[95,5,0,0]};
const WIN_SHARDS = {S:10, A:9, B:8, C:7, D:5};
const DUST = {Common:5, Rare:15, Epic:40, Legendary:100};
const PRICE = {Common:20, Rare:60, Epic:160};
const PACK_PRICE = 50, PITY = 8, STOCK = 8;
// A win's drop is a choice (Adam, 22 December 2026): two cards, or shards instead, priced by the rarer card offered (between DUST and the market price).
const TAKE = {Common:12, Rare:35, Epic:90, Legendary:250};
const roster = s => ['hero', ...s.recruits];
// Everything a player can earn here: any non-enemy card someone on the roster can use.
// Free (0-cost) cards only come in starter decks in the Discard (Adam, 14 December 2026): they were the strongest cards in the
// game, worth about 25 points of win rate to a party. They never drop, come in packs or sit in the Discard's markets. Each court's
// market sells one of them, once (FREEBIE).
const later = k => CARDS[k].c===0;
// A court companion's class cards wait until that companion joins (B-039): no drops, packs or market, and camp doesn't list them.
// After that, the hero of their suit can find and use them too.
// A court's set (CARDS court) is found in that court: first clears, and some of its drops (courtCard). Once its King has fallen the set joins
// the packs and the market too. Legendaries (boss) only ever come from beating the Jack, the Queen and the King.
// Wildcard Strike is the Pale Deuce's prize, so it can't drop or come in a pack before the Deuce falls (Adam, 17 December 2026).
const waits = (s, k) => !!COMPANIONS[CARDS[k].own]?.court && !s.recruits.includes(CARDS[k].own);
const unmet = (s, k) => k==='wildcard' && s.cleared<DISCARD || !!CARDS[k].court && (!!CARDS[k].boss || !s.kings.includes(CARDS[k].court)) || waits(s, k);
// Camp lists a court's cards as "not found yet" from the first visit to that court.
const unseen = (s, k) => waits(s, k) || !!CARDS[k].court && s.courts[CARDS[k].court]==null && !s.owned[k];
// A Rare or Epic from court c's set that someone here can use (Rares four times as often), or null.
function courtCard(s, c){
  const P = courtSet(c).filter(k => !CARDS[k].boss && !waits(s, k) && roster(s).some(id => canUse(id, k, s)));
  return P.length ? pick(P.flatMap(k => Array(CARDS[k].r==='Rare' ? 4 : 1).fill(k))) : null;
}
const COURTODDS = {S:40, A:35, B:30, C:25, D:15};   // in a court: how often (%) a win's drop is from the court's own set
const pool = s => Object.keys(CARDS).filter(k => !CARDS[k].enemy && !later(k) && !unmet(s, k) && roster(s).some(id => canUse(id, k, s)));
const pick = a => a[Math.floor(Math.random()*a.length)];
function rollRarity(w){ let r = Math.random()*w.reduce((a,b)=>a+b,0); for(let i=0;i<w.length;i++){ if((r-=w[i])<0) return i; } return 0; }
// One card of a rarity index from the pool; falls back a tier (with 5 bonus shards a step) when that tier is empty.
function cardOf(s, ri){
  const P = pool(s); let bonus = 0;
  for(let i=ri;i>=0;i--){ const c = P.filter(k=>CARDS[k].r===RAR[i]); if(c.length) return {id:pick(c), bonus}; bonus += 5; }
  return {id:null, bonus};
}
function grant(s, id){ if(id) addCards(s, {[id]:1}, true); }
// One possible drop, not yet given: sometimes the court's own set, else a rarity from ODDS (pity turns the 8th dry win into a Rare or better).
function rollOne(s, grade, c){
  const own = c && Math.random()*100 < (COURTODDS[grade]||30) && courtCard(s, c); if(own) return {id:own, bonus:0};
  let ri = rollRarity(ODDS[grade]||ODDS.B);
  if(ri===0 && s.pity>=PITY-1) ri = 1;
  return cardOf(s, ri);
}
// The choice after a win: two different cards, kept in the save (s.offer) until the player picks one or the shards.
function rollOffer(s, grade, c){
  const a = rollOne(s, grade, c); let b = rollOne(s, grade, c);
  for(let t = 0; t < 8 && b.id && b.id === a.id; t++) b = rollOne(s, grade, c);
  const ids = [...new Set([a.id, b.id].filter(Boolean))], top = Math.max(0, ...ids.map(k => RAR.indexOf(CARDS[k].r)));
  s.pity = ids.length && top > 0 ? 0 : s.pity + 1;
  s.offer = ids.length ? {ids, take:TAKE[RAR[top]]} : null;
  return {offer:s.offer, bonus:Math.max(a.bonus, b.bonus)};
}
// pick: one of the offered card ids, or 'shards'. Returns what was taken.
function takeOffer(s, pick){
  const o = s.offer; if(!o) return null; s.offer = null; let got;
  if(pick !== 'shards' && o.ids.includes(pick)){ grant(s, pick); got = {id:pick}; } else { s.shards += o.take; got = {shards:o.take}; }
  store(s); return got;
}
// A pack's card: rolled and given at once (pity counts these too).
function rollDrop(s, grade, c){ const d = rollOne(s, grade, c); s.pity = d.id && CARDS[d.id].r !== 'Common' ? 0 : s.pity + 1; grant(s, d.id); return d; }
function openPack(s, c){   // c: a court's boss pack, whose sure card is from that court's set
  const out = [rollDrop(s,'B'), rollDrop(s,'B')];
  const own = c && courtCard(s, c), d = own ? {id:own, bonus:0} : cardOf(s, 1 + rollRarity([80,17,3])); grant(s, d.id); out.push(d);   // one guaranteed Rare+
  return out;
}
// Called on any win (and by the map's playtest skip). Returns what was earned for the victory screen.
// ---------- grades ----------
// Best first. A stage's best grade shows on its seal on the map; S seals turn gold.
const GRADES = 'SABCD';
function noteBest(s, i, g){ s.best ??= {}; const was = s.best[i]; if(GRADES.includes(g) && (!was || GRADES.indexOf(g) < GRADES.indexOf(was))) s.best[i] = g; return was || null; }
// What an S asks for on stage i: win by this round with nobody fallen, taking at most this much damage.
// Matches the score in battle.html (S is 90+: each round past the free ones costs 6, each GRADING.dmg damage costs 1).
const sNeeds = (i, s) => { const g = gradingAt(i, s); return {rounds:g.rounds, dmg:Math.ceil(11*g.dmg)-1}; };
const BONUS = 15;   // shards for the first clear of a court stage with no card to give
function winRewards(s, i, grade){
  const st = STAGES[i], c = courtOf(i), first = isNext(s, i), R = {first:[], firstId:null, drop:null, shards:0, pack:null};
  delete s.lost[i];
  R.was = noteBest(s, i, grade); R.best = s.best[i]; if(grade === 'S') noteS(s);   // was: the best grade before this fight (null on the first win)
  if(first){ R.firstId = rewardId(st.rw, s.hero.suit) || null; R.first = clearStage(s, i) || []; }
  if(s.offer) R.left = takeOffer(s, 'shards');   // a choice left from an earlier win becomes its shards
  const ro = rollOffer(s, grade, c); R.offer = ro.offer;
  R.shards = (WIN_SHARDS[grade]||8) * (st.kind==='boss'?3:st.kind==='elite'?2:1) + ro.bonus;
  if(first && c && !st.rw) R.shards += BONUS;
  if(first && st.kind){ R.pack = openPack(s, c); R.shards += R.pack.reduce((a,d)=>a+d.bonus,0); }
  s.shards += R.shards; store(s); return R;
}
// Copies of a card not in any deck.
const free = (s, k) => (s.owned[k]||0) - roster(s).reduce((a,id)=>a+((s.decks[id]||{})[k]||0),0);
function dust(s, k, n=1){ n = Math.min(n, free(s,k)); if(n<=0) return 0; s.owned[k]-=n; if(!s.owned[k]) delete s.owned[k]; const g = DUST[CARDS[k].r]*n; s.shards += g; store(s); return g; }
// Extras = free copies beyond 3 owned (no deck can hold more than 3).
const extras = s => Object.keys(s.owned).map(k=>[k, Math.min(free(s,k), s.owned[k]-3)]).filter(([,n])=>n>0);
// Eight cards: one in the suit of each companion who has joined, and the rest for the hero (Suitless or their own suit).
function stock(s){
  if(!s.shop || s.shop.at!==progress(s) || s.shop.v!==2){
    const P = pool(s).filter(k=>CARDS[k].r!=='Legendary'), out = [];
    const add = f => { const c = P.filter(k => !out.includes(k) && f(k)); if(c.length) out.push(pick(c)); return c.length; };
    for(const id of s.recruits) add(k => CARDS[k].s===COMPANIONS[id].suit && canUse(id, k, s));
    while(out.length<STOCK && add(k => canUse('hero', k, s)));
    s.shop = {at:progress(s), stock:out, v:2}; store(s);
  }
  return s.shop.stock;
}
function buy(s, k){ const p = PRICE[CARDS[k].r]; if(!p || s.shards<p || !s.shop.stock.includes(k)) return false; s.shards-=p; grant(s,k); s.shop.stock = s.shop.stock.filter(x=>x!==k); store(s); return true; }
// ---------- the court markets ----------
// One on each court's road, open once its Jack has fallen. It always has the court's nine Rares and Epics (a companion's own cards once they've
// joined), and one free card that can be bought a single time: a chase card, so it costs FREECOST whatever its rarity (Adam, 16 December 2026).
const FREEBIE = {S:'rally', H:'bandage', D:'tonic', C:'holdfast'}, FREECOST = 250;
const courtMarketOpen = (s, c) => doneIn(s, c) >= 7;
const courtStock = (s, c) => [...(waits(s, FREEBIE[c]) ? [] : [FREEBIE[c]]), ...courtSet(c).filter(k => !CARDS[k].boss && !waits(s, k)).sort((a, b) => RAR.indexOf(CARDS[a].r) - RAR.indexOf(CARDS[b].r) || CARDS[a].c - CARDS[b].c)];
const courtPrice = k => Object.values(FREEBIE).includes(k) ? FREECOST : PRICE[CARDS[k].r];
function buyCourt(s, c, k){ const p = courtPrice(k), free = k === FREEBIE[c]; if(!courtMarketOpen(s, c) || !courtStock(s, c).includes(k) || s.shards < p || free && s.once[k]) return false;
  s.shards -= p; if(free) s.once[k] = 1; grant(s, k); store(s); return true; }
// ---------- dungeon runs (dungeons.js) ----------
// The run in progress lives in the save, so a player can stop between fights and come back. s.dun.run:
// id, at (fights won: 0-2), path (which two of the six fights), party (who set out), hp ({id:{hp, max}} after the last fight; missing: full),
// boons (kept so far), offer (two boons waiting to be picked from), steady (enemies at STEADY_HP), charmed (the Lucky Charm is used up).
const dunOpen = (s, id) => id === FINALE ? finaleOpen(s) : doneIn(s, DN.D[id].court) >= DN.D[id].opens;
const dunStage = s => { const r = s.dun.run; return r ? dunAt(r.id) + (r.at < 2 ? r.path[r.at] : 6) : null; };
function dunStart(s, id, steady){ let a = Math.floor(Math.random()*6), b = (a + 1 + Math.floor(Math.random()*5)) % 6;
  if(id === FINALE){ a = Math.floor(Math.random()*5); b = 5; }   // the finale's second fight is always the same one
  s.dun.run = {id, at:0, path:[a, b], party:[...s.party], hp:{}, boons:[], offer:null, steady:!!steady}; store(s); return s.dun.run; }
function dunQuit(s){ s.dun.run = null; store(s); }
// A fight in the run is won. team: {id:{hp, max}} as it ended. The fallen come back with a quarter of their health.
function dunWin(s, team, charmed){
  const r = s.dun.run, d = DN.D[r.id]; r.at++; if(charmed) r.charmed = true;
  for(const id in team) r.hp[id] = {hp:team[id].hp || Math.ceil(team[id].max/4), max:team[id].max};
  if(r.at < 3){ const hurt = Object.values(r.hp).reduce((a, u) => a + u.max - u.hp, 0), L = Object.keys(DN.BOONS).filter(k => !r.boons.includes(k) && !(DN.BOONS[k].now && hurt < 8) && !(k==='warmup' && !r.party.length));
    const one = pick(L); r.offer = [one, pick(L.filter(k => k !== one))]; store(s); return {offer:r.offer}; }
  const first = !s.dun.done[r.id], R = {id:r.id, first, card:null, extra:null, shards:r.id === FINALE ? DN.PAY[s.dun.done[r.id] ? 'finaleAgain' : 'finale'] : DN.PAY.shards}, second = r.id[1] === '2';
  s.dun.done[r.id] = (s.dun.done[r.id]||0) + 1; delete s.dun.lost[r.id]; s.dun.run = null;
  if(r.id === FINALE) R.card = null; else if(first) R.card = d.card; else { R.card = courtCard(s, d.court); if(second && Math.random()*100 < DN.PAY.extra){ const L = courtSet(d.court).filter(k => CARDS[k].r==='Legendary' && s.owned[k] > 0 && s.owned[k] < 3); if(L.length) R.extra = pick(L); } }
  grant(s, R.card); grant(s, R.extra); s.shards += R.shards; store(s); return R;
}
// The run is lost. Returns how many in a row, while the dungeon hasn't been won yet (for the steady hand).
function dunLose(s){ const id = s.dun.run.id; s.dun.run = null; if(!s.dun.done[id]) s.dun.lost[id] = (s.dun.lost[id]||0) + 1; store(s); return s.dun.lost[id] || 0; }
function takeBoon(s, k){ const r = s.dun.run; if(!r || !r.offer || !r.offer.includes(k)) return false; r.offer = null;
  const team = Object.values(r.hp);
  if(k==='breath') team.forEach(u => u.hp = Math.min(u.max, u.hp + 10));
  else if(k==='dressing'){ const u = team.sort((a, b) => a.hp/a.max - b.hp/b.max)[0]; if(u) u.hp = u.max; }
  r.boons.push(k); store(s); return true; }
// ---------- the daily challenge (Adam, 20 December 2026) ----------
// One fight a day from the notice board on the world map, open after the Pale Deuce. The phone's date picks a rule (DAILY_RULES)
// and a stage the player has already cleared, so friends on the same day get the same rule. Only the first win each day pays:
// DAILY_PAY.base (.s for an S), plus DAILY_PAY.step for each day in a row (up to .most), and a pack every .packEvery days in a row.
// The rules work in battle.html (rule(k)). s.daily: last (the last day won), streak (days in a row up to then), best ({day, g}).
const DAILY_RULES = [
  {k:'wildfire', n:'Wildfire', x:'Every hit applies Burning, on both sides.'},
  {k:'tide', n:'High Tide', x:'Everyone starts Soaked, so lightning is Conducted.'},
  {k:'longchain', n:'Long Chain', x:'The chain bonus is doubled, but a broken chain deals 3 damage to your whole party.'},
  {k:'overcharged', n:'Overcharged', x:'The ultimate meter fills at 3 instead of 5.'},
  {k:'ironskin', n:'Iron Skin', x:'Everyone starts with Barkskin.'},
  {k:'glass', n:'Glass', x:'Everyone has half health, and every hit deals 1 more.'},
  {k:'hexground', n:'Hex Ground', x:'Every harmful status also applies Hexed.'},
  {k:'trapday', n:'Trap Day', x:'Every set card that fires also hits the attacker for 3, on both sides.'},
  {k:'marked', n:'Marked', x:'The enemies start Marked, and so does your front row.'},
  {k:'leanhands', n:'Lean Hands', x:'Your party has 1 less energy each round, but each character’s first card each turn costs 1 less (never below 1).'},
  {k:'silent', n:'Silent Court', x:'Every third round, whoever acts first is Silenced.'},
  {k:'swarm', n:'Swarm', x:'One more enemy, but every enemy has 10% less health.'}
];
const DAILY_PAY = {base:50, s:60, step:10, most:60, packEvery:7};
const dailyOpen = s => !!s && s.cleared >= 20;
// The phone's date as 2026-12-20; back: days before today.
const dayKey = (back = 0) => { const d = new Date(); d.setDate(d.getDate() - back); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const dayHash = k => { let h = 2166136261; for(const ch of k){ h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
// Stages the day can borrow: cleared court stages from 5 on, or the end of the Discard before any. No recruit stages (they bring a guest).
function dailyStages(s){
  const L = [];
  for(const c of CT.ORDER) for(let p = 4; p < doneIn(s, c); p++){ const i = courtAt(c) + p; if(STAGES[i] && STAGES[i].recruit == null) L.push(i); }
  return L.length ? L : [9,10,11,12,13,14,15,16,17,18].filter(i => STAGES[i].recruit == null);
}
// Today's challenge. force ('wildfire/45'): a practice fight with that rule on stage 45 (1-based), which pays nothing.
function dailyToday(s, force){
  const day = dayKey(), h = dayHash('suitless-' + day), n = DAILY_RULES.length, was = dayHash('suitless-' + dayKey(1)) % n, rule = DAILY_RULES[h % n === was ? (was + 1) % n : h % n], all = dailyStages(s);   // never yesterday's rule again
  const few = all.filter(i => STAGES[i].foes.length < 3), L = rule.k === 'swarm' && few.length ? few : all;   // Swarm adds an enemy, and the battle has room for three
  const out = {day, rule, i:L[(h >>> 8) % L.length], practice:false};
  const m = force && force.match(/^(\w+)\/(\d+)$/), r = m && DAILY_RULES.find(x => x.k === m[1]);
  if(r && STAGES[+m[2]-1]) Object.assign(out, {rule:r, i:+m[2]-1, practice:!(r === out.rule && +m[2]-1 === out.i)});
  return out;
}
// Days in a row so far: still counts if the last win was today or yesterday.
const dailyStreak = s => s.daily.last === dayKey() || s.daily.last === dayKey(1) ? s.daily.streak : 0;
const dailyWon = s => s.daily.last === dayKey();
// What the next win pays, at streak n (days in a row including it).
const dailyPay = (n, g) => (g === 'S' ? DAILY_PAY.s : DAILY_PAY.base) + DAILY_PAY.step * Math.min(DAILY_PAY.most / DAILY_PAY.step, n - 1);
function dailyWin(s, g){
  const D = s.daily, day = dayKey(), R = {again:dailyWon(s), shards:0, pack:null, streak:dailyStreak(s)};
  if(!D.best || D.best.day !== day || GRADES.indexOf(g) < GRADES.indexOf(D.best.g)) D.best = {day, g};
  if(g === 'S') noteS(s);
  if(!R.again){ D.streak = D.last === dayKey(1) ? D.streak + 1 : 1; D.last = day; R.streak = D.streak; D.top = Math.max(D.top || 0, D.streak);
    R.shards = dailyPay(D.streak, g);
    if(D.streak % DAILY_PAY.packEvery === 0){ R.pack = openPack(s); R.shards += R.pack.reduce((a, d) => a + d.bonus, 0); }
    s.shards += R.shards; }
  store(s); return R;
}
// ---------- Legendary copies (Adam, 20 December 2026) ----------
// Once you own a Legendary, more copies (up to 3, a deck's most) are sold for LEGCOST: a court's market sells its own court's (boss and dungeon
// cards), the Discard's market the rest.
const LEGCOST = 1000;
const legCopies = (s, c) => Object.keys(CARDS).filter(k => { const x = CARDS[k]; return x.r === 'Legendary' && !x.enemy && (x.court || null) === (c || null) && (s.owned[k] || 0) > 0 && s.owned[k] < 3; });
function buyLeg(s, k, c){ if(!legCopies(s, c).includes(k) || s.shards < LEGCOST) return false; s.shards -= LEGCOST; grant(s, k); store(s); return true; }
// ---------- foil cards (Adam, 20 December 2026) ----------
// A card with FOIL_AT S-grade wins (any stage or daily, with it in anyone's deck) can be bought as foil in the Discard's market (or its suit's court market, shop.html foilHTML), for half
// what the card costs there (FOILCOST for Legendaries). Every copy then shines (cardFace adds 'foil'; enemies' copies don't).
const FOIL_AT = 10, FOILCOST = 500;
const foilPrice = k => CARDS[k].r === 'Legendary' ? FOILCOST : PRICE[CARDS[k].r] / 2;
const foilOpen = (s, k) => (s.swins[k] || 0) >= FOIL_AT && !s.foil[k] && (s.owned[k] || 0) > 0;
const foilStock = s => Object.keys(CARDS).filter(k => foilOpen(s, k)).sort((a, b) => RAR.indexOf(CARDS[a].r) - RAR.indexOf(CARDS[b].r) || CARDS[a].n.localeCompare(CARDS[b].n));
function buyFoil(s, k){ const p = foilPrice(k); if(!foilOpen(s, k) || s.shards < p) return false; s.shards -= p; s.foil[k] = 1; store(s); return true; }
// Gilded (Adam, 23 December 2026): the next step after foil. GILD_AT S-grade wins with the card in a deck, and its foil already bought:
// the same markets sell it gilded for half as much again as the foil. Every copy then shows gold leaf, a gold edge and sparkles instead of the foil.
const GILD_AT = 100;
const gildPrice = k => foilPrice(k) * 1.5;
const gildOpen = (s, k) => (s.swins[k] || 0) >= GILD_AT && !!s.foil[k] && !s.gild[k] && (s.owned[k] || 0) > 0;
const gildStock = s => Object.keys(CARDS).filter(k => gildOpen(s, k)).sort((a, b) => RAR.indexOf(CARDS[a].r) - RAR.indexOf(CARDS[b].r) || CARDS[a].n.localeCompare(CARDS[b].n));
function buyGild(s, k){ const p = gildPrice(k); if(!gildOpen(s, k) || s.shards < p) return false; s.shards -= p; s.gild[k] = 1; store(s); return true; }
// An S-grade win: every card in the party's decks counts once.
function noteS(s){ s.swins ??= {}; for(const k of new Set(['hero', ...s.party].flatMap(id => Object.keys(s.decks[id] || {})))) s.swins[k] = (s.swins[k] || 0) + 1; }   // ??=: a save straight from newGame (the playtester) hasn't been through fix()
// ---------- hero outfits (Adam, 20 December 2026) ----------
// One per court, earned when its King falls, and one for winning the finale. Chosen in camp (s.outfit). Pictures: art/sprites/hero-s.webp,
// hero-girl-s.webp and the same names in art/portraits/, edits of the hero's own pictures (suitless-art-gen phase 17).
const OUTFITS = [
  {id:'S', n:'Night Court leathers', c:'S'}, {id:'H', n:'Tide Court mail', c:'H'}, {id:'D', n:'Gilded Court plate', c:'D'},
  {id:'C', n:'Briar Court mantle', c:'C'}, {id:'J', n:'The Joker’s motley', finale:true},
  // Gifts for particular cloud save names (Adam, 23 December 2026): the beta testers' sweater vest and the creator's lion.
  // `who` holds scrambled save names (nameMark), so the names aren't readable here. Nobody else ever sees these two.
  {id:'B', n:'Beta tester’s sweater vest', who:['1lxz07d','1ks26j2','ug69w4']}, {id:'L', n:'The Creator’s lion', who:['1lxz07d']}
];
// A save name scrambled (FNV-1a with a salt), for the gift outfits above. Not secret, just not readable.
const nameMark = n => { let x = 2166136261; for(const c of 'suitless-outfit:' + String(n||'').trim().toLowerCase()){ x ^= c.charCodeAt(0); x = Math.imul(x, 16777619) >>> 0; } return x.toString(36); };
const OUTFITS_READY = true;   // the outfit pictures are in art/ (false hides camp's picker)
const outfitOpen = (s, o) => o.who ? !!s.acct && o.who.includes(nameMark(s.acct)) : o.finale ? !!s.dun.done[FINALE] : s.kings.includes(o.c);
const outfitOf = s => { const o = OUTFITS.find(x => x.id === s.outfit); return o && outfitOpen(s, o) ? o.id.toLowerCase() : null; };
const heroPic = (s, dir) => `art/${dir}/hero${s.hero.gender==='girl' ? '-girl' : ''}${outfitOf(s) ? '-' + outfitOf(s) : ''}.webp`;
function buyPack(s){ if(s.shards<PACK_PRICE) return null; s.shards-=PACK_PRICE; const r = openPack(s); s.shards += r.reduce((a,d)=>a+d.bonus,0); store(s); return r; }
// Where a card comes from, for the collection's unfound cards.
function source(s, k){
  const c = CARDS[k], out = [];
  if(c.dun) return `The first time you win ${DN.D[c.dun].n}, a dungeon in the Court of ${SUITS[c.court].n}`;
  if(c.court){ const w = `the Court of ${SUITS[c.court].n}`, n = STAGES.findIndex(st => st.rw===k);
    return c.boss ? `From the ${c.boss} of ${SUITS[c.court].n}` : `${n>=0 ? `First clear of stage ${stageNo(n)} in ${w}, and drops there` : `Drops in ${w}`}${s.kings.includes(c.court) ? ' · packs and the market' : ''}`; }
  if(c.hero && !heroSuits(s).includes(c.s)) return `Only for a ${SUITS[c.s].n} hero`;
  if(heroDeck(s.hero.suit)[k]) out.push('Your starting deck');
  for(const [id,m] of Object.entries(COMPANIONS)) if(m.deck[k]) out.push(`Comes with ${m.n}`);
  STAGES.slice(0, DISCARD).forEach((st,i)=>{ if(rewardId(st.rw, s.hero.suit)===k) out.push(`First clear of stage ${i+1}, ${st.n}`); });
  const usable = roster(s).some(id=>canUse(id,k,s));
  if(later(k)){ const at = Object.keys(FREEBIE).find(x => FREEBIE[x]===k); if(at && !s.once[k]) out.push(`One for sale in ${CT.COURTS[at] ? CT.COURTS[at].name.replace(/^The/, 'the') : 'a court'}’s market`); else if(!out.length) out.push('Found later, in the courts'); }
  else if(usable) out.push(c.r==='Legendary' ? (unmet(s, k) ? 'Rare drops and packs after that' : 'Rare drops and packs') : 'Random drops, packs and the market');
  else { const m = Object.values(COMPANIONS).find(m=>m.suit===c.s); out.push(m ? `Drops once ${m.n} joins` : 'Drops later'); }
  return out.join(' · ');
}
// A drawn battle backdrop for a court (courts.js sky, wall, lamp) until the paintings are made: night sky, a wall of towers and lit
// windows. Each of its four legs stands a little closer to the throne, and the light grows.
const enc = s => 'data:image/svg+xml,' + encodeURIComponent(s).replace(/[()']/g, ch => '%' + ch.charCodeAt(0).toString(16));
// A court has one per leg (bg-court-s1 to s4), a dungeon one for the whole run (bg-dun-s1).
const courtBg = i => `art/backgrounds/bg-court-${courtOf(i).toLowerCase()}${Math.floor(posOf(i)/5) + 1}.webp`;
const dunBg = i => DN.D[dunOf(i)].bg || `art/backgrounds/bg-dun-${dunOf(i).toLowerCase()}.webp`;
const stageBg = i => dunOf(i) ? dunBg(i) : courtOf(i) ? courtBg(i) : `art/backgrounds/bg-${i===19 ? 'deuce' : ['ditchwater','mirefen','cinderwood','jokerstoll'][Math.floor(i/5)]}.webp`;
// The ultimate card someone shows: their first, or the second one from their skill tree.
const ultArt = (s, id) => { const t = SKILLS[id] && treeOf(s, id); return 'ult-' + (t && t.cap ? ultsOf(id)[t.cap-1].id : id); };
// Every picture a fight at stage i will show for this save: backdrop, figures, portraits and the party's small card art.
// The map starts loading these when a seal is tapped, so the battle opens already painted.
function stageArt(s, i){
  const st = STAGES[i], ids = ['hero', ...s.party]; if(st.recruit!=null){ const g = recruitAt(s, st.recruit); if(!ids.includes(g)) ids.push(g); }
  const cards = ids.flatMap(id => [...Object.keys(s.decks[id] || (COMPANIONS[id] && COMPANIONS[id].deck) || {}), ultArt(s, id)])
    .map(k => CARDS[k] && CARDS[k].img ? CARDS[k].img : k.startsWith('ult-') ? `art/cards/${k}.webp` : null).filter(Boolean)
    .map(p => p.replace(/^art\/cards\//, 'art/cards/small/'));
  return [stageBg(i), ...st.foes.map(f => ENEMIES[f].img), ...ids.map(id => id==='hero' ? heroImg(s) : COMPANIONS[id].img), ...ids.map(id => portraitOf(s, id)), ...cards].filter(Boolean);
}
const heroImg = s => heroPic(s, 'sprites');   // the outfit's picture when one is worn (OUTFITS)
// Head-and-shoulders portraits for avatars. id: 'hero' or a companion id.
const portraitOf = (s, id) => id==='hero' ? heroPic(s, 'portraits') : COMPANIONS[id] && !COMPANIONS[id].img ? placeholderArt(id) : `art/portraits/${id}.webp`;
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
// A gilded card's sparkles: nine small four-point stars that twinkle in turn (CARD_CSS .spk).
const SPARKS = '<i class="spk">' + [[12,10,10],[70,16,8],[35,32,13],[82,40,7],[20,55,9],[58,62,12],[44,22,6],[8,78,11],[75,84,8]]
  .map(([x, y, s], i) => `<i style="left:${x}%;top:${y}%;--s:${s/150*100}cqi;--d:${(i*0.37).toFixed(2)}s;--t:${(2.6+(i%4)*0.5).toFixed(1)}s"></i>`).join('') + '</i>';
function faceHTML(o, cls=''){
  const full = /\bfull\b/.test(cls), pic = full ? o.img : small(o.img);
  // A zoomed card sits on its small picture (already loaded, since the card was on screen), so it never shows black while the big one loads.
  const under = full && o.img.startsWith('art/cards/') ? ` style="background:url('${small(o.img)}') center/cover"` : '';
  return `<span class="cf ${cls}"${under} role="img" aria-label="${esc(o.n)}, ${o.ca || o.c + ' energy'} ${o.t}: ${esc(o.x)}"><img src="${pic}" alt=""${full ? '' : ' loading="lazy"'} draggable="false"${pic !== o.img ? ` onerror="this.onerror=null;this.src='${o.img}'"` : ''}><i class="cf-c">${o.ch ?? o.c}</i><i class="cf-t">${TICON[o.t]||''}</i><b class="cf-n${o.n.length>15?' long':''}">${esc(o.n)}</b><span class="cf-x${o.x.length>86?' long xl':o.x.length>52?' long':''}">${esc(o.x).replace(/block (\d)/g,'block\u00a0$1')}</span>${/\bgild\b/.test(cls) ? SPARKS : ''}<i class="cgl"></i></span>`;
}
function cardFace(id, cls=''){
  const c = CARDS[id], S = SUITS[c.s];
  if(!/\bfoe\b/.test(cls)) cls += GILDS[id] ? ' gild' : FOILS[id] ? ' foil' : '';   // the player's gilded or foil card ('foe': an enemy's copy never shines)
  if(c.img) return faceHTML(c, c.s==='S' && c.r==='Epic' ? cls+' up' : cls);
  return `<span class="drawn r-${c.r.toLowerCase()} ${cls}" style="--sc:${S.card}" role="img" aria-label="${esc(c.n)}, ${c.c} energy: ${esc(c.x)}"><i class="da" style="color:${S.col}">${S.g}</i><i class="dc">${c.c}</i><b class="dn">${esc(c.n)}</b><span class="dx">${esc(c.x)}</span><i class="dt">${c.t} · ${c.r}</i></span>`;
}

// ---------- Keywords: tap a gold word in a zoomed card's text to see what it means ----------
// One list for every page, so camp, rewards and battle never disagree. Each entry: [name, pattern, meaning].
// Keep these in step with the battle rules (battle.html applyStatus, attack, findReaction) and its Rules panel.
const KEYWORDS = [
  ['When attacked', /When attacked/, 'A reaction. Set it face-down in this character’s slot. It is revealed and used up the next time an enemy attacks this character. Until then, they can’t set another.'],
  ['If enemy attacks', /If (?:an )?enemy attacks/, 'A reaction that guards the whole party. It is revealed and used up the next time an enemy attacks any of your characters, unless that character has a reaction of their own set. A card that works several times stays set until its last use. Until then, its owner can’t set another.'],
  ['Set reaction', /set reaction/, 'A face-down reaction waiting in a character’s slot. Enemy reactions show as a card back.'],
  ['Fierce', /\bFierce\b/, 'An enemy skill: every hit of their attack cards deals more damage, +1 from stage 6, +2 from stage 16, and more in the courts. It shows as a red chip in the sums on the card panel.'],
  ['Statuses', /\bstatus(?:es)?\b/, 'Shown as icons on a character’s label; tap them to see each one. Harmful: Burning, Soaked, Shocked, Rooted and Marked (each suit applies one: Hearts Soaked, Diamonds Burning, Clubs Rooted, Spades Shocked, Suitless Marked), plus Hushed, Rigged and Hexed. Helpful: Inspired, Barkskin, Encore, Hidden, Last Stand and a shield. Cleansing removes only harmful ones. Silenced and Lament aren’t statuses.'],
  ['Burning', /\bBurning\b/, 'The bearer takes 2 damage at the end of each of its turns, for 2 turns. If it is also Rooted it burns for 4 instead (Wildfire). Soaked puts it out, and it cancels with Barkskin.'],
  ['Soaked', /\bSoak(?:ed)?\b/, 'Lasts 2 turns. Lightning against a Soaked target is Conducted: +50% damage, and the shock jumps to another Soaked foe. Soaked and Burning cancel each other.'],
  ['Shocked', /\bShocked\b/, 'The bearer’s next card costs 1 more energy (ultimates too). Shocked and Rooted cancel each other.'],
  ['Rooted', /\bRoot(?:ed)?\b/, 'The bearer acts last in the next round’s turn order. Lasts 2 turns. If it is also Burning, the fire deals 4 a turn instead of 2 (Wildfire). Rooted and Shocked cancel each other.'],
  ['Inspired', /\bInspired\b/, 'A helpful status. The bearer’s next card costs 1 less energy (ultimates don’t use it up). It doesn’t stack: a second one fizzles. Inspired and Shocked cancel each other.'],
  ['Rigged', /\bRigged\b/, 'A harmful status. The bearer’s next attack card backfires: every hit splits, half to its target and half back to the bearer. It lasts until they play an attack card.'],
  ['Hexed', /\bHexed\b/, 'A harmful status. At the start of the bearer’s turn they take 2 damage for each harmful status they have, Hexed included. It lasts 2 of their turns; giving it again resets it to 2.'],
  ['Encore', /\bEncore\b/, 'A helpful status. The bearer’s next attack card costs 1 less and plays twice, then Encore is used up.'],
  ['Second Heart', /\bSecond Heart\b/, 'Shared by the whole party. The next hit that would defeat one of you leaves them at 1 HP, then heals 8. Then it is used up for everyone.'],
  ['Hidden', /\bHidden\b/, 'Enemies can’t aim at this character while someone else is standing. Attacks on the whole party still hit.'],
  ['Last Stand', /\bLast Stand\b/, 'Every hit on the party lands on this character, who can’t fall below 1 HP. It ends when their next turn starts.'],
  ['Lament', /\bLament\b/, 'This enemy deals half damage until Lark’s next turn. It isn’t a status, so it can’t be copied, counted or cleansed.'],
  ['Shield', /\ba shield\b/, 'Takes damage before HP does. It holds up to 6 and stays until it is used up.'],
  ['Silenced', /\bSilenced\b/, 'Loses their next turn. It isn’t a status, so it can’t be copied, counted or cleansed.'],
  ['Challenged', /\bChallenged\b/, 'Enemies must aim their attacks at this character until their next turn. Attacks on the whole party still hit everyone.'],
  ['King’s Peace', /\bKing’s Peace\b/, 'Shared by the whole party. The next hits on any of you deal no damage. Statuses still land, and energy is still stolen.'],
  ['Barkskin', /\bBarkskin\b/, 'A helpful status. Every hit on the bearer deals 3 less, for 2 of their turns. Giving it again resets it to 2 turns. Barkskin and Burning cancel each other.'],
  ['Hushed', /\bHushed\b/, 'The bearer’s next hit deals 2 less, then Hushed is used up.'],
  ['Marked', /\bMark(?:ed)?\b/, 'The next physical hit on the bearer deals +3, then the Mark is used up.'],
  ['Chain', /\bchain\b/, 'Grows by 1 each time a different party member plays a card. It breaks when a party member ends their turn without playing one, and some enemy cards cut it shorter. Each new link also fills the ultimate meter.'],
  ['Block', /\bblock\b/, 'Takes that much off the damage of the hit that set the reaction off. Only the damage: the card’s other effects, such as a status or stealing energy, still happen.'],
  ['Conducted', /\bConducted\b/, 'Lightning against a Soaked target: +50% damage, and the shock jumps to another Soaked foe.'],
  ['Wildfire', /\bWildfire\b/, 'Burning on a Rooted target deals 4 damage a turn instead of 2.'],
];
const KW_ANY = new RegExp(KEYWORDS.map(k => k[1].source).join('|'), 'g');
// Rules text as HTML with every keyword turned into a tappable gold button.
function kwText(x){
  return esc(x).replace(KW_ANY, m => { const k = KEYWORDS.find(e => e[1].test(m)); return `<button type="button" class="kw" data-kw="${k[0]}" aria-expanded="false">${m}</button>`; });
}
// The keywords in a card's text as tappable gold chips, once each (zoomed cards: the text itself is already on the card face).
function kwChips(x){
  const seen = new Set(); for(const m of String(x).match(KW_ANY) || []){ const k = KEYWORDS.find(e => e[1].test(m)); if(k) seen.add(k[0]); }
  return [...seen].map(n => `<button type="button" class="kw kwc" data-kw="${n}" aria-expanded="false">${n}</button>`).join('');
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
  initTilt();
  initFade();
}
// Pictures fade in (Adam, 23 December 2026): a picture that hasn't downloaded yet when it's put on screen starts invisible and fades in
// once it arrives, instead of popping in. One already on the device shows at once, so screens that redraw often never blink.
function initFade(){
  if (typeof MutationObserver !== 'function' || typeof matchMedia !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const hold = img => { if (img.complete || img.dataset.fade) return; img.dataset.fade = 1; img.style.opacity = 0; img.style.transition = 'opacity .3s ease-out';
    const show = () => { img.style.opacity = ''; setTimeout(() => { img.style.transition = ''; }, 350); };
    img.addEventListener('load', show, { once: true }); img.addEventListener('error', show, { once: true }); };
  const look = n => { if (n.nodeType !== 1) return; if (n.tagName === 'IMG') hold(n); else n.querySelectorAll('img').forEach(hold); };
  const start = () => { new MutationObserver(list => { for (const m of list) m.addedNodes.forEach(look); }).observe(document.body, { childList: true, subtree: true }); };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
}
// Tilt (Adam, 23 December 2026): cards you look at lean toward the mouse on a laptop, or with the phone's angle on a phone, and a soft
// light follows (CARD_CSS .tl, html.tilt, .cgl). Never the battle hand or small thumbnails. iPhones ask once, at the first tap on a
// card; the answer is kept in localStorage suitless.tilt ('yes' asks again quietly on each page's first tap, as iPhones need).
function initTilt(){
  if (typeof matchMedia !== 'function' || typeof addEventListener !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const MAX = 11, skip = c => !c || !!c.closest('#hand') || c.getBoundingClientRect().width < 60;
  const set = (el, x, y) => { el.style.setProperty('--ry', ((x - .5) * MAX * 2).toFixed(1) + 'deg'); el.style.setProperty('--rx', ((.5 - y) * MAX * 2).toFixed(1) + 'deg');
    el.style.setProperty('--mx', Math.round(x * 100) + '%'); el.style.setProperty('--my', Math.round(y * 100) + '%'); };
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {   // a mouse: the card under it leans toward it
    let cur = null;
    const off = () => { if (!cur) return; cur.classList.remove('tl'); for (const k of ['--rx', '--ry', '--mx', '--my']) cur.style.removeProperty(k); cur = null; };
    document.addEventListener('pointermove', e => {
      const c = e.target.closest && !tiltOff() ? e.target.closest('.cf') : null;
      if (c !== cur) { off(); if (skip(c)) return; cur = c; c.classList.add('tl'); }
      if (!cur) return;
      const r = cur.getBoundingClientRect(); set(cur, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', off);
    return;
  }
  // A phone: how it's held now against how it was held, which slowly catches up, so cards settle back flat when it's held still.
  const DOE = window.DeviceOrientationEvent; if (!DOE) return;
  const root = document.documentElement; let base = null, now = null, raf = 0;
  const turn = e => { if (e.beta == null) return; now = e;
    if (tiltOff()) { if (root.classList.contains('tilt')) { root.classList.remove('tilt'); for (const k of ['--rx', '--ry', '--mx', '--my']) root.style.removeProperty(k); } base = null; return; } base ??= { b: e.beta, g: e.gamma };
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; const lim = v => Math.max(-1, Math.min(1, v));
      const x = lim((now.gamma - base.g) / 25), y = lim((now.beta - base.b) / 25);
      base.b += (now.beta - base.b) * 0.02; base.g += (now.gamma - base.g) * 0.02;
      root.classList.add('tilt'); set(root, .5 + x / 2, .5 + y / 2); }); };
  const start = () => addEventListener('deviceorientation', turn);
  if (typeof DOE.requestPermission !== 'function') { start(); return; }   // Android: no asking
  const said = () => { try { return localStorage.getItem('suitless.tilt'); } catch (e) { return null; } };
  if (said() === 'no') return;
  // iPhones keep the "yes" on the outer page, and the frame holder (suitless.html) stays open the whole visit:
  // once one page has been allowed, the next ones just listen instead of asking again (Adam, 23 December 2026).
  let shell = null; try { if (parent !== window && parent.SL_SHELL) shell = parent; } catch (e) {}
  const ask = e => { const card = e.target.closest && e.target.closest('.cf');
    if (!card || skip(card) || tiltOff()) return;   // only a tap on a card asks, so loading a page never brings up the question
    removeEventListener('click', ask, true);
    DOE.requestPermission().then(r => { try { localStorage.setItem('suitless.tilt', r === 'granted' ? 'yes' : 'no'); } catch (e) {} if (r === 'granted') { if (shell) shell.SL_TILT_OK = true; start(); } }).catch(() => {}); };
  if (shell && shell.SL_TILT_OK || said() === 'yes') { start(); setTimeout(() => { if (!now) addEventListener('click', ask, true); }, 1000); return; }   // no motion after all: ask again on a card tap
  addEventListener('click', ask, true);
}
// Settings (Adam, 23 December 2026): every option in one box, opened from the title screen, the map's ⋯ menu and the battle's ☰ menu.
// A page can pass hooks: cloud() opens its save-name setup, offline {state(), run(progress)} saves the game for offline play.
// A change is kept in localStorage and announced as an 'sl-settings' event ({k, v}), so a page can react at once (battle speed).
function tiltOff() { try { return localStorage.getItem('suitless.tiltOff') === '1'; } catch (e) { return false; } }   // a function, so initTilt (which runs first) can use it
const SPEED_NAMES = { slow: 'Slow', normal: 'Normal', fast: 'Fast' };
const speedNow = () => { try { const v = localStorage.getItem('suitless.speed'); return SPEED_NAMES[v] ? v : 'slow'; } catch (e) { return 'slow'; } };
const SET_CSS = `.set-box{border:1px solid #6b5a33;border-radius:14px;background:#141b17;color:#efe6d2;padding:0;width:min(380px,94vw);max-height:calc(100svh - 24px);box-shadow:0 20px 50px rgba(0,0,0,.6);overflow:auto}
.set-box::backdrop{background:rgba(0,0,0,.6)}
.set-box .sth{position:sticky;top:0;z-index:1;display:flex;justify-content:space-between;align-items:center;padding:12px 8px 6px 16px;background:#141b17}
.set-box .sth b{font:700 1.15rem Cinzel,Georgia,serif;color:#e6c27a;letter-spacing:.02em}
.set-box .stx{background:none;border:0;color:#efe6d2;font-size:1.2rem;width:44px;height:44px;cursor:pointer}
.set-box .stb{padding:0 16px 16px;display:flex;flex-direction:column;gap:2px}
.set-box .str{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:52px;border-bottom:1px solid #26302a;padding:4px 0}
.set-box .str>span{display:flex;flex-direction:column;gap:2px;font-weight:600;min-width:0}
.set-box .str small{font-weight:400;font-size:13px;color:#bdb6a4;line-height:1.3}
.set-box .seg{display:flex;flex:none;border:1px solid #6b5a33;border-radius:22px;overflow:hidden}
.set-box .seg button{min-width:58px;height:40px;padding:0 10px;border:0;background:#1d2620;color:#cfc6b2;font-weight:700;cursor:pointer}
.set-box .seg button+button{border-left:1px solid #3d3522}
.set-box .seg button[aria-pressed=true]{background:#e6c27a;color:#1a1408}
.set-box .stg{flex:none;min-height:40px;padding:0 14px;border-radius:20px;border:1px solid #6b5a33;background:#1d2620;color:#efe6d2;font-weight:700;cursor:pointer}
.set-box .stg:disabled{opacity:.6;cursor:default}
.set-box .stl{display:flex;gap:8px;margin-top:12px}
.set-box .stl>*{flex:1;display:grid;place-items:center;min-height:44px;border-radius:10px;border:1px solid #6b5a33;background:#1d2620;color:#efe6d2;font:600 15px system-ui,sans-serif;text-decoration:none;cursor:pointer}
.set-box .sthelp{font-size:15px;line-height:1.45}.set-box .sthelp p{margin:0 0 10px}
.set-box .stcred{text-align:center;display:flex;flex-direction:column;gap:2px}.set-box .stcred img{width:72%;height:auto;margin:4px auto 6px}
.set-box .stcred h3{margin:12px 0 2px;font:700 13px Cinzel,Georgia,serif;letter-spacing:.12em;text-transform:uppercase;color:#e6c27a}
.set-box .stcred p{margin:0;font:17px/1.4 "Crimson Text",Georgia,serif;color:#efe6d2}.set-box .stcred small{font-size:14px;color:#bdb6a4}
.set-box .stcred .stend{margin-top:16px;font:700 16px Cinzel,Georgia,serif;color:#e6c27a}
.set-box button:focus-visible,.set-box a:focus-visible{outline:2px solid #f3d27e;outline-offset:2px}`;
// Credits (Adam, 23 December 2026): shown inside the same box, from Settings, the title screen and the ending page (openCredits).
const CREDITS = `<div class="stcred"><img src="logo.webp" alt="Suitless" width="1200" height="286">
<h3>Made by</h3><p><b>Adam Riley</b><br>story, design and every card</p>
<h3>Beta testers</h3><p>enya · jeb<br>and everyone who played the beta and sent in their fight results</p>
<h3>Art and sound</h3><p>Made with Ludo (ludo.ai), chosen and directed by Adam</p>
<h3>Built with</h3><p>Claude Code, by Anthropic</p>
<h3>Fonts</h3><p>Cinzel by Natanael Gama<br>Crimson Text by Sebastian Kosch<br><small>both under the SIL Open Font License</small></p>
<h3>In the spirit of</h3><p>the Naruto CCG, Yu-Gi-Oh!, Magic: The Gathering and Baten Kaitos</p>
<p class="stend">Thank you for playing.</p></div>`;
let setBox = null, setHooks = {}, setBusy = false, setDirect = false;
function openSettings(hooks, view) {
  if (hooks) setHooks = hooks; setDirect = !!view;
  if (!setBox) {
    const st = document.createElement('style'); st.textContent = SET_CSS; document.head.appendChild(st);
    setBox = document.createElement('dialog'); setBox.className = 'set-box'; setBox.setAttribute('aria-labelledby', 'setT');
    setBox.innerHTML = '<div class="sth"><b id="setT">Settings</b><button class="stx" aria-label="Close">✕</button></div><div class="stb"></div>';
    document.body.appendChild(setBox);
    setBox.addEventListener('click', e => {
      if (e.target === setBox || e.target.closest('.stx')) { setBox.close(); return; }
      const b = e.target.closest('[data-st]'); if (!b) return;
      const k = b.dataset.st, v = b.dataset.v;
      const tell = () => dispatchEvent(new CustomEvent('sl-settings', { detail: { k, v } }));
      try {
        if (k === 'speed') { localStorage.setItem('suitless.speed', v); tell(); }
        else if (k === 'tilt') { v === 'on' ? localStorage.removeItem('suitless.tiltOff') : localStorage.setItem('suitless.tiltOff', '1'); if (v === 'on' && localStorage.getItem('suitless.tilt') === 'no') localStorage.removeItem('suitless.tilt'); tell(); }
        else if (k === 'send') { setSend(v === 'on'); tell(); }
      } catch (err) {}
      if (k === 'sound') { if (window.SND) SND.open(); return; }
      if (k === 'cloud') { setBox.close(); setHooks.cloud && setHooks.cloud(); return; }
      if (k === 'offline') { saveOffline(b); return; }
      if (k === 'help' || k === 'credits') { setFill(k); setBox.scrollTop = 0; return; }
      if (k === 'close') { setBox.close(); return; }
      if (k === 'back') { setFill(); return; }
      setFill();
    });
  }
  setFill(view); if (!setBox.open) setBox.showModal(); setBox.scrollTop = 0;
}
const openCredits = hooks => openSettings(hooks || {}, 'credits');
async function saveOffline(b) {
  const O = setHooks.offline; if (!O || setBusy) return; setBusy = true; b.disabled = true;
  try { await O.run(p => { b.textContent = `Saving: ${p}%`; }); b.textContent = 'Saved ✓'; }
  catch (e) { b.textContent = 'Stopped: try again'; b.disabled = false; }
  setBusy = false;
}
function setFill(view) {
  const body = setBox.querySelector('.stb'), T = setBox.querySelector('#setT');
  const back = setDirect ? '<button data-st="close">Close</button>' : '<button data-st="back">← Settings</button>';
  if (view === 'help') { T.textContent = 'How to play'; body.innerHTML = `<div class="sthelp">${HELP}</div><div class="stl">${back}</div>`; return; }
  if (view === 'credits') { T.textContent = 'Credits'; body.innerHTML = `${CREDITS}<div class="stl">${back}</div>`; return; }
  setDirect = false;
  T.textContent = 'Settings';
  const seg = (k, cur, opts) => `<div class="seg" role="group">${opts.map(([v, l]) => `<button data-st="${k}" data-v="${v}" aria-pressed="${v === cur}">${l}</button>`).join('')}</div>`;
  const row = (label, note, ctl) => `<div class="str"><span>${label}${note ? `<small>${note}</small>` : ''}</span>${ctl}</div>`;
  const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const a = account(), H = setHooks, rows = [];
  if (window.SND) rows.push(row('Sound', 'Music and effects volume', '<button class="stg" data-st="sound">Adjust ›</button>'));
  rows.push(row('Battle speed', 'How long each move stays on screen', seg('speed', speedNow(), Object.entries(SPEED_NAMES))));
  rows.push(row('Card tilt', calm ? 'Off while your device asks for less motion' : 'Cards lean as you move your phone or mouse', calm ? '<button class="stg" disabled>Off</button>' : seg('tilt', tiltOff() ? 'off' : 'on', [['on', 'On'], ['off', 'Off']])));
  rows.push(row('Send fight results to Adam', 'No names, just how fights went, to help balance the game', seg('send', sendOn() ? 'on' : 'off', [['on', 'On'], ['off', 'Off']])));
  if (cloudOn()) rows.push(row('Cloud save', a ? `Saved as <b>${esc(a.name)}</b>. To switch, use Load a character on the home screen.` : 'Carry on from another phone or browser', !a && H.cloud ? '<button class="stg" data-st="cloud">Set up</button>' : ''));
  if (H.offline) rows.push(row('Offline play', 'Download every picture and sound, so the game works with no signal', '<button class="stg" data-st="offline" id="setOff" disabled>…</button>'));
  body.innerHTML = rows.join('') + `<div class="stl"><button data-st="help">How to play</button><button data-st="credits">Credits</button><a href="https://adamcriley.github.io/devlog/suitless/" target="_blank" rel="noopener">Devlog ↗</a></div>`;
  if (H.offline && !setBusy) H.offline.state().then(st => { const b = setBox.querySelector('#setOff'); if (!b) return; if (!st) { b.closest('.str').remove(); return; } b.disabled = st === 'done' || st === 'busy'; b.textContent = st === 'done' ? 'Saved ✓' : st === 'busy' ? 'Saving…' : `Save (${st} MB)`; }).catch(() => {});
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
.cf-x.long{font-size:5.8cqi}.cf-x.xl{font-size:5.2cqi;line-height:1.12}
.cf.up .cf-n{top:67.3%}.cf.up .cf-x{top:77%}
.drawn{position:relative;display:flex;flex-direction:column;aspect-ratio:4/7;width:100%;border-radius:8px;background:var(--sc);padding:5%;box-shadow:0 3px 8px rgba(0,0,0,.6);overflow:hidden;text-align:center;container-type:inline-size;color:#231d14}
.drawn i{font-style:normal}
.drawn .da{flex:1;border-radius:4px;background:radial-gradient(circle at 50% 45%,#3a3a34,#16150f 80%);display:grid;place-items:center;color:var(--sc);font-size:34cqi;line-height:1;box-shadow:inset 0 0 0 2px rgba(0,0,0,.35)}
.drawn .dc{position:absolute;top:4%;left:5%;width:24cqi;height:24cqi;border-radius:22%;background:#e6dcc4;border:2px solid rgba(0,0,0,.35);font:700 15cqi/1 Georgia,serif;display:grid;place-items:center}
.drawn .dn{margin:4% -5% 0;padding:3% 4%;background:rgba(0,0,0,.18);font:700 11.5cqi/1.1 Georgia,"Crimson Text",serif;color:#fbf5e6;text-shadow:0 1px 2px rgba(0,0,0,.7)}
.drawn .dx{margin:4% 0 6%;min-height:27%;padding:5% 4%;border-radius:4px;background:#e6dcc4;font:600 9.5cqi/1.2 Georgia,"Crimson Text",serif;display:grid;place-items:center}
.drawn .dx.long{font-size:8.2cqi;margin-bottom:9%}
.drawn .dt{position:absolute;left:0;right:0;bottom:1.5%;font-size:7cqi;color:rgba(0,0,0,.55);font-weight:700;letter-spacing:.04em;text-transform:uppercase}
.drawn.r-rare{box-shadow:inset 0 0 0 3px rgba(255,255,255,.35),0 3px 8px rgba(0,0,0,.6)}
.drawn.r-epic{box-shadow:inset 0 0 0 3px #a68af0,0 3px 8px rgba(0,0,0,.6)}
.cf.foil,.drawn.foil{box-shadow:0 0 0 2px #f3dc9a,0 0 14px rgba(190,220,255,.55),0 0 22px rgba(233,200,122,.45)}
.cf.foil::before,.drawn.foil::before{content:"";position:absolute;inset:0;z-index:1;border-radius:inherit;pointer-events:none;background:linear-gradient(135deg,rgba(255,110,190,.35),rgba(110,210,255,.35) 30%,rgba(255,240,130,.38) 55%,rgba(120,255,170,.32) 80%,rgba(200,140,255,.35));mix-blend-mode:color-dodge;opacity:.55;animation:holo 14s linear infinite}
.cf.foil::after,.drawn.foil::after{content:"";position:absolute;inset:0;z-index:1;border-radius:inherit;pointer-events:none;background:linear-gradient(115deg,transparent 30%,rgba(255,236,170,.7) 43%,rgba(255,255,255,.95) 50%,rgba(190,230,255,.7) 57%,transparent 70%);background-size:180% 100%;background-repeat:repeat-x;mix-blend-mode:overlay;animation:foil 7s linear infinite}
/* Seamless loops (Adam, 23 December 2026): the rainbow turns its colours round (hue-rotate), and the light bands repeat every 180% of the
   card's width, so moving one band-width (225% of position) lands exactly where it started. Both run at a steady speed with no pause. */
@keyframes foil{from{background-position:225% 0}to{background-position:0 0}}
@keyframes holo{to{filter:hue-rotate(360deg)}}
@media(prefers-reduced-motion:reduce){.cf.foil::before,.cf.foil::after,.drawn.foil::before,.drawn.foil::after{animation:none;background-position:50% 50%}}
/* Tilt (Adam, 23 December 2026): cards you look at lean toward the mouse, or with the phone (initTilt). --rx/--ry and the light's
   --mx/--my are set on the card the mouse is over (.tl), or on the page for a phone (html.tilt). Never the battle hand. */
@property --mx{syntax:'<percentage>';inherits:true;initial-value:50%}
@property --my{syntax:'<percentage>';inherits:true;initial-value:30%}
.cf.tl,.tilt .cf{transform:perspective(700px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .2s ease-out}
#hand .cf{transform:none!important}
.cgl{position:absolute;inset:0;z-index:3;border-radius:inherit;pointer-events:none;mix-blend-mode:overlay;opacity:0;transition:opacity .3s;
  background:radial-gradient(circle at var(--mx) var(--my),rgba(255,255,255,.75),rgba(255,255,255,.15) 30%,transparent 55%)}
.cf.tl .cgl,.tilt .cf .cgl{opacity:.7}#hand .cgl{display:none}
/* Gilded: a gold edge with a warm glow, a little gold over the picture, gold leaf that glints where the light falls, and sparkles. */
.cf.gild{box-shadow:0 0 0 2px #fff0b8,0 0 0 4px #9a7216,0 0 16px 2px rgba(255,200,90,.55),0 0 34px rgba(255,190,80,.3)}
.cf.gild::after{content:"";position:absolute;inset:0;z-index:1;border-radius:inherit;pointer-events:none;mix-blend-mode:soft-light;background:linear-gradient(160deg,#ffe9a8,#c8952e 50%,#ffe39a);opacity:.22}
.cf.gild::before{content:"";position:absolute;inset:0;z-index:1;border-radius:inherit;pointer-events:none;mix-blend-mode:color-dodge;opacity:.7;background-size:220px 220px;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='f' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.035' numOctaves='4' seed='7' stitchTiles='stitch' result='n'/%3E%3CfeDiffuseLighting in='n' surfaceScale='5' lighting-color='%23ffe7a8' result='l'%3E%3CfeDistantLight azimuth='225' elevation='42'/%3E%3C/feDiffuseLighting%3E%3CfeComponentTransfer%3E%3CfeFuncR type='gamma' exponent='3' amplitude='1.3'/%3E%3CfeFuncG type='gamma' exponent='3' amplitude='1.15'/%3E%3CfeFuncB type='gamma' exponent='3' amplitude='.8'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23f)'/%3E%3C/svg%3E");
  -webkit-mask:radial-gradient(circle at var(--mx) var(--my),#000,rgba(0,0,0,.25) 45%,rgba(0,0,0,.12) 75%);mask:radial-gradient(circle at var(--mx) var(--my),#000,rgba(0,0,0,.25) 45%,rgba(0,0,0,.12) 75%);animation:gleaf 18s ease-in-out infinite}
.cf.gild.tl::before,.tilt .cf.gild::before{animation:none}
@keyframes gleaf{0%,100%{--mx:25%;--my:20%}50%{--mx:75%;--my:70%}}
.spk{position:absolute;inset:0;z-index:4;pointer-events:none}
.spk i{position:absolute;width:var(--s,6cqi);aspect-ratio:1;background:radial-gradient(circle,#fff 0 18%,#fff6c8 30%,transparent 70%);clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);
  opacity:0;animation:twk var(--t,3.2s) ease-in-out infinite;animation-delay:var(--d,0s);filter:drop-shadow(0 0 3px #ffd77a)}
@keyframes twk{0%,100%{opacity:0;transform:scale(.3) rotate(0)}12%{opacity:1;transform:scale(1) rotate(45deg)}26%{opacity:0;transform:scale(.4) rotate(90deg)}}
@media(prefers-reduced-motion:reduce){.cf.gild::before,.spk i{animation:none}.cf.tl,.tilt .cf{transform:none}}
.drawn.r-legendary{box-shadow:inset 0 0 0 4px #d8b25a,inset 0 0 0 6px #6b4f12,0 3px 8px rgba(0,0,0,.6)}
.kw{font:inherit;color:#e9c87a;background:none;border:0;padding:0;margin:0;cursor:help;position:relative;text-decoration:underline dotted #d8b25a 1.5px;text-underline-offset:3px}
.kw.kwc{text-decoration:none;border:1px solid rgba(216,178,90,.55);border-radius:999px;padding:3px 10px;font-size:13px;line-height:1.3;background:rgba(216,178,90,.08);min-height:28px}
.kw.kwc::before{inset:-8px -2px}
.kw::before{content:"";position:absolute;inset:-10px -3px}
.kw[aria-expanded="true"]{color:#fff;text-decoration-style:solid}
.kw:focus-visible{outline:2px solid #d8b25a;outline-offset:2px;border-radius:2px}
#kwpop{position:fixed;z-index:95;width:max-content;max-width:min(300px,calc(100vw - 16px));background:#0b100d;border:1px solid #d8b25a;border-radius:10px;padding:10px 12px;box-shadow:0 10px 30px rgba(0,0,0,.75);text-align:left;font:14px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;color:#ece4d2}
#kwpop b{display:block;font:700 14px Cinzel,Georgia,serif;color:#d8b25a;margin-bottom:4px}
#kwpop p{margin:0}
#kwpop em{display:block;margin-top:6px;font-style:normal;font-size:11px;color:#a29f91}`;
// Opening a pack (shared by the market and the results screen): the three cards rise face-down, flip one by one, and wait for a tap.
const PACK_CSS = `.pk{position:fixed;inset:0;z-index:70;background:rgba(5,8,6,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:16px;cursor:pointer;animation:pkfade .25s ease-out}
.pk h2{margin:0;font:700 20px/1.2 Cinzel,Georgia,serif;color:var(--gold)}
.pkr{display:flex;gap:10px;justify-content:center;align-items:flex-start}
.pkf{width:min(30vw,150px);display:flex;flex-direction:column;align-items:center;gap:6px;perspective:900px;animation:pkrise .5s cubic-bezier(.2,.8,.3,1) backwards;animation-delay:calc(var(--i)*.14s)}
.pkf .in{position:relative;width:100%;aspect-ratio:4/7;transform-style:preserve-3d;transform:rotateY(180deg);animation:pkflip .55s ease-in-out forwards;animation-delay:calc(.75s + var(--i)*.4s)}
.pkf .bk,.pkf .fr{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:8px;overflow:hidden;box-shadow:0 6px 18px rgba(0,0,0,.7)}
.pkf .bk{transform:rotateY(180deg)}   /* the back faces you while .in is turned; the front once it turns back to 0 */
.pkf .bk img{width:100%;height:100%;object-fit:cover;display:block}
.pkf .fr .cf,.pkf .fr .drawn{height:100%}
.pkf .pm{font-size:12px;line-height:1.35;color:var(--dim);text-align:center;opacity:0;animation:pkshow .3s ease-out forwards;animation-delay:calc(1.2s + var(--i)*.4s)}
.pkf .pm b{color:var(--ink);font-size:13px}.pkf .pm .nw{color:var(--gold);font-weight:800}
.pkf.hi .fr{animation:pkglow .6s ease-out forwards;animation-delay:calc(1.2s + var(--i)*.4s)}
.pk .tap{margin:0;font-size:14px;color:var(--dim);opacity:0;transition:opacity .3s}.pk.done .tap{opacity:1}
.pk.done .pkf,.pk.done .pkf .in,.pk.done .pkf .pm,.pk.done .pkf.hi .fr{animation-delay:0s!important;animation-duration:.01s!important}
@keyframes pkfade{from{opacity:0}}
@keyframes pkrise{from{transform:translateY(40vh) scale(.8);opacity:0}}
@keyframes pkflip{to{transform:rotateY(0)}}
@keyframes pkshow{to{opacity:1}}
@keyframes pkglow{to{box-shadow:0 0 0 2px var(--gold),0 0 22px rgba(216,178,90,.75)}}`;
// The pack opening (B-063 / playtest list 13): cards rise face-down, flip one by one; a tap finishes the show, the next closes it.
// had: what the player owned before, for the New badge.
let pkDone=null;
function openPackView(cards,had){
  const RANK={Common:0,Rare:1,Epic:2,Legendary:3},back='<img src="art/frame/card-back.webp" alt="">';
  const html=cards.map((d,i)=>{const c=SL.CARDS[d.id];return `<div class="pkf${RANK[c.r]>0?' hi':''}" style="--i:${i}"><div class="in"><div class="bk">${back}</div><div class="fr">${SL.cardFace(d.id).replace(' loading="lazy"','')}</div></div>
    <span class="pm"><b>${c.n}</b><br>${c.r}${had[d.id]?'':' · <span class="nw">New</span>'}${d.bonus?` · +${d.bonus} shards`:''}</span></div>`}).join('');
  document.body.insertAdjacentHTML('beforeend',`<div class="pk" id="pk" role="dialog" aria-modal="true" aria-label="Your pack: ${cards.map(d=>SL.CARDS[d.id].n).join(', ')}"><h2>Your pack</h2><div class="pkr">${html}</div><p class="tap">Tap anywhere to continue</p></div>`);
  clearTimeout(pkDone);pkDone=setTimeout(()=>document.getElementById('pk')?.classList.add('done'),matchMedia('(prefers-reduced-motion: reduce)').matches?0:2300);
  if(window.SND){SND.play('pack');cards.forEach((d,i)=>setTimeout(()=>document.getElementById('pk')&&!document.getElementById('pk').classList.contains('done')&&SND.play('flip'),900+i*400))}   // in time with the pkflip animation
}
// A tap while the cards are still turning shows them all at once; once they're all showing, it closes.
function packTap(){const p=document.getElementById('pk');if(!p)return false;if(!p.classList.contains('done')){clearTimeout(pkDone);p.classList.add('done')}else p.remove();return true}

// v0.8 art: every card has a framed illustration; the game prints name, cost, type and text on it.
for (const k of Object.keys(CARDS)) if(CARDS[k].img !== null) CARDS[k].img = `art/cards/${k}.webp`;   // img: null = no art yet (v0.9 court cards): drawn instead
// The rules as players read them: How to play on the title screen and in the battle's ☰ menu.
const HELP = `<p><b>Turns:</b> everyone acts in the order shown at the top (speed + d10), rerolled each round. The number on each character in the battle matches their place in that order. On a party member's turn they draw up to 5.</p>
<p><b>Playing cards:</b> the first card you can play is picked for you and shown large above the hand. Tap another card to pick it instead. For an attack or a card that needs a target, tap the target. Reactions, cards with no target and ultimates: tap Set, Play or Use. Discard throws away the picked card for 1 energy. Tap the large card to read it full size.</p>
<p><b>Energy:</b> each side shares one pool, shown under the battle: yours on the left, the enemies' on the right. It starts at 4, grows by 1 a round (max 10) and refills at the start of each round. Unspent energy is lost.</p>
<p><b>Chain:</b> each time a different party member plays a card, the chain grows by 1. At chain 3, attacks deal +2, rising to +4 at chain 5. A party member who ends their turn without playing a card breaks it, and some enemy cards cut it shorter. Tap the chain button for details.</p>
<p><b>Reactions:</b> set face-down in a character's one slot; they trigger on the enemy's turn. A set card stays until it is used up or destroyed (most trigger once; Bramble Wall works 3 times), so you can't set another over it. A block only takes off damage: the hit's status, or the energy it steals, still lands. Enemy reactions show as a card back.</p>
<p><b>Ultimates:</b> the card at the end of each hand, once you have a companion. The party shares one ultimate meter: each new link in the chain adds 1, and at 5 it glows gold. Whoever acts then can use their own ultimate, which empties the meter. A broken chain empties it too, and an enemy cut drains it by as much as it shortens the chain.</p>
<p><b>Statuses:</b> shown as icons on each character's label, with the turns left. Tap a character to see what each one does. Burning deals 2 at the end of the bearer's turn. Soaked lasts 2 turns. Shocked makes the bearer's next card cost +1. Rooted makes the bearer act last next round. Marked adds 3 to the next physical hit. Some statuses help: Inspired makes the bearer's next card cost 1 less (Inspired and Shocked cancel each other). It doesn't stack: a second one fizzles, and the card panel warns you first. Rigged makes an enemy's next attack card backfire: each hit splits, half to its target and half back at it. Hexed deals the bearer 2 damage at the start of their turn for each harmful status they have (Hexed included), for 2 turns. Barkskin takes 3 off every hit on the bearer for 2 turns; Barkskin and Burning cancel each other. Hushed takes 2 off the bearer's next hit. Encore makes the bearer's next attack card cost 1 less and play twice. Challenged means enemies must attack that character until their next turn. Enemies can’t aim at a Hidden character while someone else is standing. A shield takes damage before HP does. Last Stand sends every hit on the party to one character, who can’t fall below 1 HP. King’s Peace stops the next hits on the party. A Silenced enemy loses its next turn. Second Heart is shared by the party: the next hit that would defeat one of you leaves them at 1 HP, then heals 8. Cleansing removes only harmful statuses.</p>
<p><b>Enemy skills:</b> in the Discard, from stage 6 enemies are Fierce: every hit of their attack cards deals +1 damage (+2 from stage 16). In the courts it changes from stage to stage, and many enemies have skills of their own. Skills show as red chips in the sums on the card panel, when you hold an enemy, and in the stage info on the map.</p>
<p><b>Offsets and amplifiers:</b> Soaked and Burning cancel each other, as do Rooted and Shocked. Lightning against a Soaked target is Conducted (+50%, and the shock jumps to another Soaked foe). Burning on a Rooted target is Wildfire (burns for 4).</p>
<p><b>Grade:</b> wins are scored from 100: you lose points for damage taken, for slow wins and 25 for each fallen ally. S 90+, A 80+, B 70+, C 55+, D below. Later stages are stricter, so an S takes a cleaner, faster win. Tap Grade in the top right for details.</p>
<p><b>Rewards:</b> after a win you're offered two cards: take one, or take shards instead (more for rarer cards). A first clear also gives that stage's own card, and elite and boss stages a pack. Spend shards at the Markets on the map.</p>
<p><b>Dungeons:</b> three fights in a row, the last one a boss. Health carries over, and after each of the first two fights you pick a boon. If you fall, the run ends. You can leave between fights and carry on later.</p>
<p><b>Steady hand:</b> lose a new stage twice in a row and you can retry it with the enemies at 75% health. The grade can't go above B; replay at full strength to chase an S.</p>
<p><b>Daily challenge:</b> after the Pale Deuce, the notice board on the world map has one fight a day with a twist rule. The first win each day pays shards, more for a streak.</p><p><b>On a laptop:</b> keys 1–6 pick a card (6 is the ultimate), ← and → choose its target, Enter plays it, E ends your turn, D discards, L opens the battle log.</p>`;
return {CREDITS,openCredits,myFights,openSettings,tiltOff,heroName,ITCH,whereNow,account,cloudOn,nameOk,pinOk,signIn,signOut,mine,chars,play,howFar,forget,cloudPush,cloudList,cloudLoad,cloudCatchUp,ultNow,ultCard,HELP,FINALE,finaleOpen,DUNGEONS:DN.D,DUNLIST:DN.LIST,BOONS:DN.BOONS,DUNPAY:DN.PAY,dunAt,dunOf,dunOpen,dunStage,dunStart,dunQuit,dunWin,dunLose,takeBoon,roadOf,FREEBIE,courtMarketOpen,courtStock,courtPrice,buyCourt,waits,DISCARD,COURTS:CT.COURTS,ORDER:CT.ORDER,courtOf,courtAt,posOf,doneIn,stopState,isDone,progress,stageNo,stageName,nextStage,courtOpen,stepOf,toughAt,fierceAt,gradingAt,skillsOfFoe,unseen,BONUS,standIn,enc,DEV,SKILLS,SKILLMAX,skillPoints,treeOf,treeCost,ultsOf,heroSuits,giftSuit,skillName,skillsOf,recruitTest,courtSet,courtTest,placeholderArt,STEADY_HP,STEADY_AFTER,noteLoss,stageBg,stageArt,foeSkills,faceHTML,kwText,KEYWORDS,portraitOf,source,roster,RAR,ODDS,DUST,PRICE,PACK_PRICE,winRewards,DAILY_RULES,DAILY_PAY,dailyOpen,dailyToday,dailyStreak,dailyWon,dailyPay,dailyWin,dayKey,LEGCOST,legCopies,buyLeg,FOIL_AT,foilPrice,foilOpen,foilStock,buyFoil,OUTFITS,OUTFITS_READY,outfitOpen,outfitOf,GRADES,sNeeds,TAKE,takeOffer,openPack,dust,extras,free,stock,buy,buyPack,pool,unmet,CARDS,SUITS,PARTNER,COMPANIONS,BYSUIT,recruitOrder,recruitAt,heroDeck,ENEMIES,LEGS,STAGES,TOUGH,FIERCE,WILY,GRADING,fightStart,fightSave,fightEnd,logSkip,playStats,sendFights,sendOn,setSend,rewardId,canUse,load,store,wipe,newGame,clearStage,heroImg,cardFace,CARD_CSS,PACK_CSS,openPackView,packTap,esc,kwChips,GILD_AT,gildPrice,gildOpen,gildStock,buyGild};
})();
