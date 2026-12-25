# Suitless bug log

Every bug or rough edge found while playtesting goes here. Newest at the top of **Open**.
When a bug is fixed, move it to **Fixed** and add the commit that fixed it.

**How to add one:** copy the template, give it the next number, fill in what you saw.
**Type:** Art · UI · Gameplay · Balance · Crash
**Priority:** P1 blocks play or loses progress · P2 noticeable, fix before sharing · P3 polish

```
### B-000 · One-line summary
- Where: Screen > place (e.g. Camp > card pop-up, Battle > stage 7)
- Type: Art | Priority: P2 | Device: phone / laptop
- Steps: what you did
- Expected: what should happen
- Actual: what happened (drop a screenshot in the bugs/ folder if useful: bugs/B-000.png)
- Status: Open
```

Next number: **B-081**

---

## Open

## Fixed

### B-080 · Foil and gilded cards stopped shining again
- Where: every page that shows cards (Adam, after d423516)
- Type: Logic | Priority: P1 | Device: all
- Cause: the same trap as B-073. The B-079 fix added the longest daily streak in the middle of `fix()`'s long line with a `//` note, which turned the rest of the line into a comment: `FOILS`/`GILDS` (what tells `cardFace` a card is foil or gilded), and filling in `foil`, `gild`, `swins`, `outfit`, `guide` and the nameless step for saves that lacked them. Saves still held their foils. New characters made since then had no `swins`, so an S-grade win would have crashed its rewards
- Status: Fixed (24 December 2026): the note is a closed `/* … */` one, new saves start with `swins`, `foil` and `gild`, and `noteS` fills in `swins` if it's missing. The playtester's card check (`--only cards`) now loads an old-style save and reports any field `fix()` failed to fill in and a foil card that draws plain (`saveCheck` in playtest.mjs); with the bug put back it reports both

### B-079 · Your record: "best daily streak" shows [object Object]
- Where: camp, Journal, Your record (Adam)
- Type: UI | Priority: P2 | Device: all
- Cause: the record read `s.daily.best`, which is today's best daily grade (an object), not a streak; the longest streak was never kept
- Status: Fixed (23 December 2026): the save now keeps the longest streak (`s.daily.top`, updated on every daily win; older saves start from their current streak) and the record shows it

### B-078 · Tapping the Joker's tent slides the whole game up
- Where: world map on a phone: tap the tent, the screen shifts up and the map's top bar is out of sight with no way back (Adam)
- Type: UI | Priority: P2 | Device: phones (iPhone likely)
- Cause (best guess, can't be reproduced off a real iPhone): the tent's info box is tall and takes focus when it opens; iPhones can scroll the frame holder (suitless.html) for that even though it's set not to scroll, which moves the whole game frame up, and a page that can't scroll can't be dragged back. The map's own top bar is pinned, so only the holder moving explains it
- Status: Fixed (23 December 2026): suitless.html snaps itself back to the top whenever anything scrolls it (a16e9ab). That alone didn't stop it on Adam's phone, so the box was made shorter (1854302), which didn't stop it either. The real cause: `seatRealm` scrolled the world map to show any box that hung past the bottom of the screen, which the tent's (in the middle of the map) always did on a phone. Now the world map never scrolls for a box: the box slides to fit between the top bar and the bottom of the screen (losing its pointer if it moved), and a finger tap no longer focuses it. Checked inside the frame holder at five phone sizes: no scrolling, every box on screen. Confirm on Adam's phone

### B-077 · A court's info box on the world map closes by itself
- Where: world map, coming from camp: tap a court, its info box opens (the camp button hides), then closes a moment later. Depends on how quickly you tap (Adam, signed-in save)
- Type: UI | Priority: P2 | Device: all, signed-in players
- Cause: opening the map checks the cloud for newer progress (up to 5 seconds), and when it answered the whole map was redrawn even when nothing had changed, wiping any open box (road maps too). If the cloud did have newer progress, the world map also jumped to a road. A height-only resize (a phone's address bar sliding) also redrew the world map
- Status: Fixed (23 December 2026): the map is only redrawn when the cloud had newer progress, and the world map stays the world map; only a change of width redraws the world map. Checked with a slow fake cloud reply on the world map and a road, and with height and width resizes

### B-076 · Skills chip jumps to the top of the battle screen
- Where: battle, the card panel's green "2 skills boost this" chip (Adam, during a fight)
- Type: UI | Priority: P2 | Device: all
- Cause: moving the pack opening into data.js (611346a) brought its `.pk` style (the full-screen pack view, pinned to the top) into battle.html, where the skills chip already used the class `pk`, so the chip was pinned to the top of the screen too
- Status: Fixed (23 December 2026): the chip's class is now `pkc`. Checked on a 375×667 phone: closed and open, it stays in the card panel

### B-075 · End turn below the screen on short phones
- Where: battle screen on phones under about 740px tall: iPhone SE/8 (375×667), small Androids (360×640), iPhone Plus (414×736), and most iPhones in Safari with the browser bars showing (found in the small-screen check)
- Type: UI | Priority: P1 | Device: phones
- Cause: the battlefield never went below 250px and the card panel was a fixed 179px, so the page ran up to 97px past the bottom and End turn needed a scroll. Also: the ☰ button was pushed past the right edge under 390px wide (the Grade/menu corner could squeeze), back-row name labels overlapped under 390px (fixed 88px wide), and the turn order wrapped onto two rows at 320px
- Status: Fixed (23 December 2026): on screens under 760px tall the battlefield can shrink to 180px and the card panel to 140px, and figures keep at least a third (back) or half (front) of the battlefield's height; the corner never squeezes; labels are at most a quarter of the battlefield wide; the turn pictures are 25px under 350px wide. Checked in Safari's engine at 320, 360, 375, 390 and 414 wide: everything fits with no scrolling

### B-074 · A deleted character stays in the list until you leave
- Where: home screen, Load a character (Adam, deleting his tutorial test character)
- Type: Logic | Priority: P2 | Device: all
- Cause: the list of the save name's cloud characters is fetched when the screen opens. Delete removed the character from the phone and the cloud, but the fetched list still held it, so it moved to the "In the cloud" rows, which have no Delete button. Leaving and coming back fetched a fresh list
- Status: Fixed (23 December 2026): Delete also takes it out of the fetched list

### B-073 · Foil cards stopped shining
- Where: every page that shows cards (Adam noticed his foils were plain again)
- Type: Logic | Priority: P1 | Device: all
- Cause: the nameless-hero change (569b45a) put a `//` comment in the middle of the long line in `fix()`, which turned the rest of the line into comment, including `FOILS = s.foil;`, the step that tells `cardFace` which cards are foil. Saves still held their foils; the game stopped reading them
- Status: Fixed (23 December 2026): the comment is now a closed `/* … */` one. Checked on the title screen, camp and the market: foils shine, enemy copies don't. No other code was hidden behind a comment in this session's commits

### B-072 · Enemy panels cover the energy dots
- Where: Battle > the panel above the hand, on the enemy's turn (Adam spotted it in the Silent Court daily)
- Type: UI | Priority: P2 | Device: phone (390px)
- Cause: enemy and set-card panels grew upward past the energy row when they had a lot to say: an enemy card hitting the whole party (one sum per person), a set card firing with a long sum, the card's text repeated beside its picture. Up to about 300px against the 179px slot, 2–6 times a fight
- Status: Fixed (23 December 2026), Adam's pick: a whole-party hit is one line ("7 water +1 Fierce to each", then who lost what; a status they all gained said once), enemy and set-card panels leave out the card's text (the picture shows it; a tap zooms), "Strikes back" isn't said twice, smaller sum chips, "Tap anywhere" only in the first five stages. Each person's sum is in the Battle log under Hit sums. Five daily fights at 390px and 1280px: the energy row was never covered

### B-070 · Map subtitle is cut off on phones
- Where: Map > top bar, e.g. the Discard once cleared: "Wren · cleared · 64…"
- Type: UI | Priority: P3 | Device: phone (390px)
- Steps: open the map with a long road subtitle (name, progress, S count and shards)
- Expected: the whole line fits, or the least useful part goes first
- Actual: the shard count is cut off (found in the 21 December 2026 screenshot sweep)
- Status: Fixed (22 December 2026): the line now breaks between its parts (progress · S count · shards) onto a second line instead of cutting off, and the hero's name left it (their portrait is beside it). Same for the world map's line.

### B-071 · The card panel grows and pushes End turn off the screen
- Where: Battle > the panel above the hand (your picked card, an enemy's card, Triggered!, Stolen!)
- Type: UI | Priority: P1 | Device: phone (390px), also laptop
- Cause: the panel grew with its text: an enemy hitting the whole party, a set card firing or a long card added lines, which pushed the hand and End turn down (off the bottom on phones) and squeezed the battlefield. On your turn the picked card stayed at the top, so it ended above the buttons (Adam spotted it on Ash's Inferno in the itch clip)
- Status: Fixed (22 December 2026). The panel sits in a slot one card tall (`.pvslot`); a panel that needs more grows upward over the bottom of the battlefield and scrolls past 60% of the screen; your picked card sits at the bottom, level with the buttons. The ultimate's hint is shorter. Checked through a whole Pale Deuce fight at 390px and 1280px: End turn never moved, nothing needed scrolling. Follow-up the same day: a long panel on your own turn covered the energy dots, so that panel was tidied (Adam's pick): the chain warning moved to the chain counter, two or more skills became a chip that opens the list (the battle log names them), and the grey hint shows only in the first five stages. With every skill learned, your panel stayed one card tall at 390px and 1280px

### B-069 · Foil progress ignores S wins from before foils existed
- Where: Market > Foil; Camp > card pop-up (foil progress)
- Type: Gameplay | Priority: P3
- Cause: `noteS()` only counts S wins from 20 December 2026 on, so players who'd earned S grades before had to start from zero
- Status: Fixed (21 December 2026, uncommitted bundle). Older saves count their past S wins once from the play log (`swinsFromLog()`, `s.swinsLog`); each card keeps the higher count, so nothing is counted twice. This device's log only; dailies aren't in it

### B-068 · Market buys happen on a single tap
- Where: Market (the Discard's and each court's): cards, packs, foils, Legendary copies
- Type: UI | Priority: P2
- Cause: every buy button spent shards on the first tap, so a stray tap while scrolling could spend them
- Status: Fixed (21 December 2026, uncommitted bundle). Buying takes two taps: the first turns the button pale gold with "Tap again" ("Tap again to buy" on packs) for 4 seconds (`sure()` in shop.html). Checked at 390px

### B-067 · The battle header never names the fight
- Where: Battle > header
- Type: UI | Priority: P3
- Cause: the header always said "Suitless", so mid-fight there was no way to see which stage, dungeon fight or daily it was
- Status: Fixed (21 December 2026, uncommitted bundle). It shows "12. Ember Kiln", "The Pardon Door · 2 of 3" or "Daily challenge", with "v0.9 beta" small underneath; long names end in "…". Checked at 390px and 1280px

### B-066 · Continue says "stage 20" after a road is finished
- Where: Home screen > Continue; Load a character list
- Type: UI | Priority: P3
- Cause: the label used `nextStage()`, which stays on a finished road's last stage, so a player past the Pale Deuce read "Continue · Wren, stage 20"
- Status: Fixed (21 December 2026, uncommitted bundle). `whereNow()` in data.js names the place once its road is done ("Continue · Wren, the Discard"), otherwise the next stage ("the Night Court, stage 1")

### B-065 · Early players keep free cards that no longer drop
- Where: Saves from before 14 December 2026 (decks, collection)
- Type: Balance | Priority: P2
- Cause: Bandage, Rally and extra Ember Tonics came from drops and packs before free cards became starter-only, so early friends had up to 3 Bandages and 2 Rallies in their decks (seen in the play stats)
- Status: Fixed (21 December 2026, uncommitted bundle). `trimFree()` runs once per save: each free card goes down to what a player could have today, every copy taken is paid back at its market price, decks get a spare card in its place, and the map says so once. Adam's choice: trim and pay shards

### B-064 · Pack opening shows the card fronts first, then flips to the backs
- Where: Market > Buy a pack
- Type: UI | Priority: P2
- Cause: the face that starts turned away was the front (`.pkf .fr{transform:rotateY(180deg)}` in shop.html), so the half-turned cards showed their fronts and the flip ended on the backs
- Status: Fixed. The back is the face turned away now (`.pkf .bk`), so the cards rise face-down and flip one by one to show their fronts. Checked in the browser at 390px

### B-063 · Art review: 11 pictures with mistakes or out-of-place details
- Where: cards Ember Lash (six fingers), Parry (modern soldiers), Siphon Cut (floating knife), Rally (horn with two bells), Riposte (modern fencing mask, blade through a head), Thornfield (WWII infantry), Tamsin's ultimate (modern caps), Chain Reaction (WWII helmets and rifles); backdrops bg-dun-h1 (modern music stands), bg-dun-d1 (metal filing cabinets), bg-creation (three spades banners)
- Type: Art | Priority: P3
- Cause: prompts that didn't pin down the period ("soldiers", "duelist", "office"), so the generator reached for modern details
- Status: Fixed. New art for all 11, Adam's pick of two each (Siphon Cut redone in purple, Riposte and Chain Reaction redone once more). Prompts in suitless-art-gen/manifest.csv (phase 15) now name medieval gear; bg-creation has exactly four banners, one per suit. 14 Ludo credits. Old pictures kept in suitless-art-gen/assets/raw-old/. Small copies and art/files.json updated

### B-062 · Reward cards don't line up when only one has a label
- Where: Battle > results, e.g. a second-dungeon replay: the plain card and the "Lucky find" one
- Type: UI | Priority: P3
- Cause: `rewardFace()` only adds a label above a card that has one, and the row (`.rwr`) lined cards up from the top, so the labelled card sat lower
- Status: Fixed. The row lines its cards up along the bottom (`align-items:flex-end` on `.rwr` in battle.html), so the pictures match and a label sits above its own card

### B-061 · Leaving camp goes to a road map, not back to the world map
- Where: World map > Camp > "← Map"
- Type: UI | Priority: P2
- Cause: camp's back link always went to `suitless.html#map`, which opens the road the party stands on
- Status: Fixed. From the world map, camp opens as `camp.html#world` (the Camp button, the party portraits and "Fix decks at camp" at the tent; `campAt()` in suitless.html), and camp's "← Map" then goes to `suitless.html#world`

### B-060 · A character who falls on their own turn keeps the turn
- Where: Battle > Court of Diamonds, the Jack (stage 7); any fight where the attacker can be hurt by their own attack
- Type: Gameplay | Priority: P2
- Steps: Morrow attacked the Jack of Diamonds and fell (Hidden Blades costs the attacker 2 HP; his traps can Rig the attacker). Play stats: 19 December 2026 05:05, a loss in which Morrow played no cards
- Actual: the turn didn't end; you could still spend energy on Morrow's cards, which did nothing
- Cause: a fallen character was only skipped at the start of a turn. The playtester's bots already stopped playing when theirs fell, so only real taps could do it
- Status: Fixed. After the player's card or ultimate, `played()` in battle.html ends the turn if it felled the one playing it, with a line in the log

### B-059 · Short Fuse art: the hand has six digits
- Where: the Short Fuse card (Court of Diamonds Rare item)
- Type: Art | Priority: P3
- Cause: the prompt asked for a bomb "held in nervous fingers", and the generated hand came out with five fingers and a thumb
- Status: Fixed. New art with no hands, Adam's pick of two (a brass bomb on a gambling table among coins and cards; new prompt in suitless-art-gen/manifest.csv, 1 Ludo credit). The old picture and the unused variation are kept in suitless-art-gen/assets/raw-old/

### B-058 · Siphon Cut doesn't steal when its hit is blocked, though statuses still land
- Where: Battle, any card that steals energy (Siphon Cut, Toll) hitting a set card, a shield, Barkskin or King's Peace
- Type: Gameplay | Priority: P3
- Cause: by design a blocked hit still applies its status, but the steal only happened if some damage got through, and only King's Peace explained the rule
- Status: Fixed with Adam's call: a card's steal now works like its status and still happens when the hit is blocked, for both sides (`attack()` in battle.html). The Block and King's Peace definitions and How to play now say a block only takes off damage. The enemy skill Thief works the same way now ("Its first hit each turn steals 1 energy, even if blocked", courts.js)

### B-057 · No way to see a character's current ultimate in camp
- Where: Camp > Skills and Cards tabs
- Type: UI | Priority: P2
- Cause: the Skills tab only listed the capstone ultimates you could learn; the first ultimate (High Tide, Inferno…) wasn't shown anywhere outside battle, and its text only lived in battle.html
- Status: Fixed with Adam's idea: the ultimate in use is the first card in the Cards tab's deck section, marked Ultimate, not counted in the deck. It changes when a capstone is learned or swapped, and its pop-up says how to change it (`ultNow()`, `ultCard()` in data.js; `ultTile()` and `detailHTML()` in camp.html). The first ultimates' text is copied into data.js SKILLS (`firstX`), and the playtester's card check flags it if it stops matching `ULT` in battle.html

### B-056 · The Combo label only shows for lightning cards
- Where: Camp > Cards, the "Combo" badge on a card and the "Combo:" line in its pop-up
- Type: UI | Priority: P2
- Cause: the check only understood "+4 if Soaked" wording and the five Discard statuses given by "Apply X", so lightning-on-Soaked was the only combo most parties ever met. It also put a wrong Wildfire hint on every fire card (Wildfire boosts Burning on a Rooted foe, not fire hits)
- Status: Fixed. `combo()` in camp.html now reads the same `GIVES`/`WANTS` as the court build: every status, court ones included, however the card words it. Wildfire shows on cards that cause Burning or Rooted. The Discard Recommended build keeps the old check (`buildCombo()`), so stages 1–20 play as tuned

### B-055 · Cards turn black in the battle panel and when examining a card
- Where: Battle > the big card above the hand (your picked card, enemy cards, set cards firing); Camp, Market and map > examining a card
- Type: UI | Priority: P2
- Cause: the battle panel was rebuilt on every tap and threw its picture away each time (B-052 only fixed the hand), enemy card pictures weren't loaded ahead, and an examined card uses the full-size picture, which is black until it downloads
- Status: Fixed. The panel keeps the picture it's showing (`keepArt()` in battle.html), every card in the fight is loaded when it opens (`warmHand()`), and an examined card sits on its small picture while the big one loads (`faceHTML()` in data.js)

### B-054 · The "statuses" definition only names the five Discard statuses
- Where: any card or log line with the gold word "statuses" (camp pop-up, battle, rewards)
- Type: UI | Priority: P2
- Cause: the `Statuses` entry in `KEYWORDS` (data.js) was written before the courts added Hushed, Rigged, Hexed, Barkskin, Encore and the rest
- Status: Fixed. It now lists the harmful and helpful statuses, says Cleansing only removes harmful ones, and that Silenced and Lament aren't statuses

### B-053 · Cards that belong to a companion missing from "Can't add now"
- Where: Camp > Cards, e.g. Riptide for a Spades hero with Hearts as second suit
- Type: UI | Priority: P2
- Cause: the default list only held cards the character can use, so a companion's own cards looked lost
- Status: Fixed. Cards you own in the character's suits that belong to someone else are listed there as "For Maren", and the card says who can use it (`othersCard()` in camp.html)

### B-052 · The hand goes black for a moment between turns
- Where: Battle, when the turn passes to another character
- Type: UI | Priority: P2
- Cause: each new card was an empty black box until its picture had loaded and been unpacked
- Status: Fixed. The whole party's cards are loaded when the fight opens, and the old cards stay until the new ones are ready (`warmHand()` and `drawHand()` in battle.html)

### B-051 · Camp button off the right edge of a court map on iPhone
- Where: Night Court map, just after entering, iPhone
- Type: UI | Priority: P2 | Device: phone
- Actual: a double tap had zoomed the page, which pushed the button off the edge (Adam confirmed: pinching back brought it into view)
- Status: Fixed. Double-tap zoom is off on every page (`touch-action`); pinch zoom still works

### B-050 · Wildcard Strike used the Suitless's suit, whoever played it
- Where: Battle: Maren (Hearts) playing it beside a Spades hero
- Type: Gameplay | Priority: P2
- Actual: it applied Shocked, not Soaked
- Status: Fixed. It applies the status of the suit of whoever plays it, and the card panel says which (`attack()` and `perks()` in battle.html)

### B-049 · Ash's year of searching didn't fit the timeline
- Where: Story: Ash joins, the journal, the Queen of Diamonds
- Type: Gameplay | Priority: P2
- Actual: Ash had chased the hole for a year, but the Suitless was only just cast out
- Status: Fixed with Adam's idea: Ash has chased burned holes for a lifetime, and this shape is new (story.js, story-courts.js, STORY.md). The sibling's "a year too late" became "too late" for the same reason.

### B-048 · Wildcard Strike could drop before the Pale Deuce
- Where: Rewards: random drops and packs
- Type: Balance | Priority: P2
- Actual: the Deuce's Legendary dropped after the first clear of stage 12
- Status: Fixed. It stays out of drops and packs until the Deuce falls (`unmet()` in data.js). Anyone who already has one keeps it.

### B-047 · The battle log linked card names inside other names
- Where: Battle log
- Type: UI | Priority: P3
- Actual: "Leech" in "Tide Leech" opened the Leech card. Also "Reshuffle" in "The Reshuffle", "King's Silence" in "The King's Silence" and "Grudge" in "Old Grudge"
- Status: Fixed (`LOGNAMES` in battle.html)

### B-046 · Set cards in the back row were cut off at the top
- Where: Battle, the labels along the top of the scene
- Type: UI | Priority: P2
- Status: Fixed. The back row's labels sit a little lower (`.lab.back` in battle.html)

### B-045 · Wide enemies were squashed sideways on phones
- Where: Battle, phone width: root hounds, storm crows and ravens
- Type: UI | Priority: P2
- Actual: the picture was squeezed to the width of its slot, so hounds looked thin and tall
- Status: Fixed (battle.html, `.fig img`)

### B-044 · Long boss names are cut off on their label
- Where: Battle, phone width: the Debt Collector, the Lad on Watch, the Master of Axes
- Type: UI | Priority: P3
- Actual: the label under the figure reads "Debt Collec…", "Lad on Wat…", "Master of …"
- Fix: give these three a short name for the label, like "The King" has
- Status: Fixed. Long names have a short one for the label (`tag` in the enemy data, `foeTag()` in battle.html), for the whole game now: The Lad, Collector, Axe Master, Warden, The Deuce, Crow A. Names that are still long get smaller letters, and a long hero name with a space shows its first word.

### B-003 · Spades Epic frame sits higher than the other frames
- Where: Any Spades Epic card
- Type: Art | Priority: P3
- Actual: its name band and text box sit about 26px (2%) higher, so the printed name and text sit slightly low
- Fix: regenerate the frame to match the others, or give Spades Epic its own text offsets in `CARD_CSS` (data.js)
- Note: no card uses the Spades Epic frame yet (Vesper's ultimate is Spades Legendary), so nothing shows this today. Fix it when the first Spades Epic card is added.
- Status: Fixed. Spades Epic cards get their own text position (`.cf.up` in `CARD_CSS`, data.js), now that they have painted art.

### B-043 · Pale text on the gold buttons in the result panels
- Where: Battle > victory and defeat panels, the gold button (Continue, Try again)
- Type: UI | Priority: P3
- Actual: cream text on gold, hard to read. A panel rule was overriding the button's own dark text.
- Fixed 16 December 2026 with the dungeons (battle.html, `.panel .row2 .btn`)

### B-042 · "Or the chain breaks" shows while a Held Note protects it
- Where: battle, the card panel after Lark's Held Note (`chainLine()` in battle.html)
- Type: UI | Priority: P3
- Actual: the panel warns in red that the chain will break if you pass, though the held note will save it (the chain pop-up says it right). Found 15 December 2026 while building Lark's skills.
- Expected: "A held note protects the chain this turn."
- Fixed: 15 December 2026, commit pending.

### B-041 · A companion who burns to death comes back with "−1" Burning
- Where: battle, after Phoenix Draught (`endTurn()` in battle.html)
- Type: Gameplay | Priority: P3
- Actual: a companion who falls to Burning at the end of their turn and is then revived shows a Burning icon with "−1" on it. Found 15 December 2026 while building Ash's skills.
- Expected: they come back with no statuses.
- Fixed: 15 December 2026, commit pending. Burning only counts down if its bearer is still standing.

### B-040 · A fallen hero is healed by Devour or Soul Leech
- Where: battle, only with Morrow's drain cards (`resolve()` in battle.html)
- Type: Battle | Priority: P3
- Actual: if the hero plays Devour or Soul Leech and falls to a set card's counter-hit (Parry), the drain still heals them, so they show HP while counted as fallen. Found 15 December 2026 by the playtester.
- Expected: no heal once they've fallen.
- Fixed: 15 December 2026, commit pending. The drain is skipped if the one who played the card has fallen.

### B-039 · Court companions' class cards turn up in the Discard
- Where: drops, packs and the market, from stage 1 (`pool()` in data.js)
- Type: Balance | Priority: P2
- Actual: a hero can find the class cards of their suit's court companion (Hearts Lark, Diamonds Tamsin, Clubs Rowan, Spades Morrow) before ever meeting them. They have no art yet. Found 14 December 2026 with Morrow's full playtest.
- Expected: they turn up once that companion has joined (Adam agreed). The hero may still use them then (Adam's rule).
- Fix: leave a court companion's `own` cards out of `pool()` until they're in `recruits`. Run the full playtest before and after, since Discard drops change.
- Status: Fixed (commit pending): `unmet()` in data.js keeps them out of `pool()` until the companion joins, and camp doesn't list them before then. Campaigns before and after are within luck (Pale Deuce first try 29% to 34%).

### B-038 · Recommended build makes weaker decks than the starter decks
- Where: Camp > Cards > deck drawer > Recommended build (`autoBuild` in camp.html)
- Type: Balance | Priority: P2 | Device: any
- Steps: late in the game, with many cards found, press Recommended build for each party member
- Expected: a deck at least as good as the starter deck
- Actual: the playtester's party sweep (14 December 2026) shows parties with Recommended build decks winning stages 14–20 about 45% at best, against 70–75% with starter decks. It ranks cards mostly by rarity, so it fills decks with situational rares (two Phoenix Draughts and Wildcards in Maren's deck). The campaign bots press it too, so campaign numbers may run low.
- Status: Fixed (commit pending): each character now keeps their starter deck's mix of attacks, reactions and items, and cards are scored mostly on cost (`BW` in camp.html), with revives left out. Party sweep average went from 23% to 80%; campaigns got much easier (see HANDOFF).

### B-033 · A companion's hand looks empty before their first turn
- Where: Battle > round 1, when an enemy acts before a party member has had a turn
- Type: UI | Priority: P3 | Device: any
- Actual: the waiting hand shows only the ultimate, because characters draw their cards when their own turn starts. Noticed while fixing B-029.
- Status: Fixed. Everyone is dealt their opening hand when the fight starts (battle.html `init`), so a waiting hand always shows its cards. Turns still top hands up to 5, and no enemy card touches a hand, so play is unchanged.
- Fixed in: not committed yet

### B-037 · The message box under the hand changes height, moving the End turn button
- Where: Battle > the box with the chain message, just above Discard and End turn
- Type: UI | Priority: P3 | Device: phone
- Expected: End turn stays in the same place all fight
- Actual: the message takes one to three lines depending on its length, so the buttons below shift up and down. Noticed while fixing B-036.
- Status: Fixed. Phones keep room for two lines (Adam's choice). Messages for a tapped card are shorter: no energy cost (it's on the card), and "Tap again to set". A few long cards still take three lines, mostly on narrow phones.
- Fixed in: not committed yet

### B-036 · The turn and energy line wraps on some turns
- Where: Battle > "Wren's turn · Energy 4/4", above the hand
- Type: UI | Priority: P2 | Device: iPhone
- Expected: always one line
- Actual: it switched between one and two lines, making the hand jump
- Status: Fixed. The line is now always one line tall. On phones the energy dots are hidden (the number says the same), enemies read "Road Bandit's turn" instead of "is acting…", and very long names are shortened with "…".
- Fixed in: not committed yet

### B-035 · A newly unlocked seal jumps right, gets a black box and can't be tapped
- Where: Map, right after winning a new stage
- Type: UI | Priority: P1 | Device: iPhone (any device)
- Expected: the new seal does a small bounce in place and can be tapped
- Actual: it moved right with a dark rectangle behind it and ignored taps, until leaving the map and coming back
- Status: Fixed. The bounce used the class name "pop", which is also the battle info panel's name, so the seal was drawn and treated as a panel. The bounce now has its own name, "unlocked".
- Fixed in: 465148e

### B-034 · Battle log says "vs Burning" for every bonus
- Where: Battle > Log, when a card's bonus damage triggers (e.g. Breaker on a Soaked target)
- Type: UI | Priority: P3 | Device: any
- Expected: the log names the real status ("+3 vs Soaked")
- Actual: it always says "vs Burning". Only the wording is wrong; the damage is right. Noticed while building the headless playtester.
- Status: Fixed. The log now names the real status. Done together with the card redesign.
- Fixed in: 6d274db

### B-030 · Setting a second reaction silently replaces the first
- Where: Battle > playing a Reaction on a character who already has one set
- Type: Gameplay | Priority: P2 | Device: any
- Expected: a warning or a block, so setting a trap feels permanent
- Actual: the old card goes to the discard pile and its energy is wasted; the only notice is a line in the log
- Status: Fixed. Blocked (Adam's choice): a character with a set card can't set another until it triggers or is destroyed. The card dims, no energy is spent, and a message names the card already set. The blocked card can still be discarded for 1 energy. Enemies already played this way. Rules panel, keyword definitions and README updated.
- Fixed in: 71a103c

### B-032 · Battle stutters when a turn ends
- Where: Battle, most noticeable when ending a turn
- Type: UI | Priority: P2 | Device: phone (Chrome on iPhone)
- Expected: the turn changes smoothly
- Actual: the game seems to stutter. Likely cause: every screen update threw away and rebuilt the whole hand, even when no card had changed, and the card images were marked to load late ("lazy").
- Status: Fixed, pending a check on the real iPhone. The hand now updates in place (`drawHand()`): a card picture is only rebuilt when that card changes (47 rebuilds instead of 201 over the same 8 turns), hand pictures no longer load late, and an enemy turn starts with one screen update instead of two.
- Fixed in: 71a103c

### B-031 · First-clear reward card is named but not shown
- Where: Battle > victory screen (seen on stage 3, Jolt)
- Type: UI | Priority: P2 | Device: any
- Expected: both cards earned are shown
- Actual: only the random drop is drawn; the first-clear card is just a line of text. The card itself is added to the collection correctly.
- Status: Fixed. The victory screen shows the first-clear card beside the drop, each labelled. `winRewards()` now also returns `firstId`.
- Fixed in: 71a103c

### B-029 · Cards in hand turn see-through and overlap during the enemy's turn
- Where: Battle > hand, after End turn
- Type: UI | Priority: P2 | Device: phone, any
- Expected: the hand dims but stays solid
- Actual: each card is drawn at 55% opacity, so the cards underneath show through where the hand overlaps. Not a loading problem.
- Status: Fixed. Waiting hands are now dimmed with a dark layer over solid cards.
- Fixed in: 71a103c

### B-028 · Starting deck cards can't be opened full size
- Where: Title > New game > starting suit > Starting deck strip
- Type: UI | Priority: P2 | Device: any
- Expected: tap a card to read it full size, like in camp
- Actual: nothing happens; the cards are 74px wide and hard to read
- Status: Fixed. Tapping a starting deck card opens it full size with tap-a-keyword; closing it keeps your choices (index.html `zoom()`).
- Fixed in: 71a103c

### B-027 · iPhone zooms in when typing your name and hides the suit descriptions
- Where: Title > New game > Name
- Type: UI | Priority: P2 | Device: phone (Chrome on iPhone)
- Expected: the page stays the same size
- Actual: iPhone browsers zoom in on any text box with text smaller than 16px (ours was 15px) and don't zoom back out
- Status: Fixed. The name box is now 16px, and so are the Sort and Show menus in camp, which had the same problem. Needs a check on the real iPhone.
- Fixed in: 71a103c

### B-026 · Camp combo hint said Wildfire makes fire burn "longer"
- Where: Camp > Cards > card pop-up (and catalog tiles), the gold "Combo:" line
- Type: Text | Priority: P3 | Device: any
- Actual: the hint read "Wildfire: fire burns Rooted foes longer", but in battle Wildfire makes Burning deal 4 a turn instead of 2; it doesn't last longer. Noticed while adding keyword definitions.
- Status: Fixed. Now reads "fire burns Rooted foes harder" (camp.html `combo()`).
- Fixed in: the v0.8 update commit

### B-017 · Three-line rules text runs into the suit pips at the bottom of the card
- Where: Every card face with long rules text (`.cf-x` in data.js CARD_CSS)
- Type: UI | Priority: P3 | Device: any
- Actual: when card text wraps to three lines, the last line sits on the suit pip(s) at the bottom of the text box. Worst on Riposte ("back." over the pips); also Parry, Feint, Ember Guard, Flame Ward, Static Step, Bramble Wall and Inferno. Spotted in the suit review sheets (suitless-art-gen/review/suits).
- Fix idea: stop the text box above the pip row (shorter `.cf-x` height or bottom padding), shrink `.long` text a little more, or shorten the "When this character is attacked:" wording
- Status: Fixed. Shortened the wording instead of moving the layout (Adam's choice): self reactions now start "When attacked:" (Parry, Riposte, Feint, Still Water, Ember Guard, Stone Skin, Static Step), ally reactions start "If enemy attacks:" (Shield Wall, Tidal Shield, Bramble Wall, Flame Ward), and Inferno reads "Every enemy: deal 6 fire, +6 if Burning. Apply Burning." Changed in data.js, battle.html and the art folder's cards.csv; mechanics unchanged. Checked all 73 card faces at 110, 180 and 260px wide: none has more than two lines, and no text touches the suit symbols.
- Fixed in: the v0.8 update commit

### B-025 · Enemy card names echoed player cards
- Where: Battle (enemy cards), camp catalog
- Type: Text | Priority: P3 | Device: any
- Actual: the enemy heal **Tide Mend** read almost the same as the player's **Mending Tide**, and the boss attack **Deuce’s Gambit** echoed the player ultimate **Joker’s Gambit**. Found in the suit review sheets.
- Status: Fixed. Renamed the enemy cards (Adam's choice): Tide Mend → **Brine Salve**, Deuce’s Gambit → **Deuce’s Bluff**, in data.js, battle.html and the art folder's cards.csv. Ids (`tidemend`, `gambit`) unchanged, so saves are unaffected.
- Fixed in: the v0.8 update commit

### B-024 · Suitless art: two hammer cards, a modern fencing match, a washed-out Strike
- Where: Suitless cards (camp, battle)
- Type: Art | Priority: P3 | Device: any
- Actual: Heavy Blow and Crushing Swing were both a hammer smashing down; Feint showed a modern fencing bout (white suits, mesh masks, sports floor); Strike looked pale and washed out; Executioner's Cut and Sweeping Blow didn't show their effect clearly. Found in the suit review sheets.
- Status: Fixed (Adam's directions; ids unchanged). **Crushing Swing** now uses Heavy Blow's old hammer-and-shield art. New art: **Heavy Blow**, a brawler driving his shoulder into a bandit (variation 1); **Strike**, a torchlit thrust into a shield in a burst of sparks (variation 2); **Feint**, a duel in a torchlit stone courtyard (variation 2); **Sweeping Blow**, one swing hurling bandits through the air (variation 2); **Executioner's Cut**, a hooded executioner beside a slumped beheaded prisoner, the less gory of the two (variation 2). 5 Ludo credits; old art is in suitless-art-gen/assets/previous, other variations in assets/rejected.
- Fixed in: the v0.8 update commit

### B-023 · Inferno's frame was pink; Firebolt looked like Blaze
- Where: Diamonds cards (camp, battle)
- Type: Art | Priority: P3 | Device: any
- Actual: the Diamonds Legendary frame (only used by Inferno) was rose-copper instead of the amber of the other Diamonds frames, and Inferno's art was a single fireball. Firebolt and Blaze were both a tall flame in a dark brick interior. Found in the suit review sheets.
- Status: Fixed. Frame: Ludo's recolour barely moved the colour, so the old frame was hue-shifted locally to match Diamonds Rare (suitless-art-gen/tools/hueshift.mjs; Ludo's attempts are in assets/rejected). New art (Adam picked): **Inferno**, Ash with arms flung wide in a firestorm engulfing a line of enemies (variation 1); **Firebolt**, a hooded mage throwing a fire bolt at a bandit across an open moor (variation 2). Blaze and Flare Cut kept. 3 Ludo credits.
- Fixed in: the v0.8 update commit

### B-022 · Too many crashing waves in Hearts; Tidal Shield didn't look like a shield
- Where: Hearts cards (camp, battle)
- Type: Art | Priority: P3 | Device: any
- Actual: Riptide, Tide Cut, Breaker and Crashing Wave all showed a big curling teal wave (Breaker and Crashing Wave were near-identical: a man on rocks under a wave), and Tidal Shield was a heart shape of water. Found in the suit review sheets.
- Status: Fixed (Adam's directions; ids unchanged). **Crashing Wave** now uses Breaker's old wave art. New art: **Breaker**, a seawater fist smashing through a wooden shield; **Riptide**, a man pulled into a whirlpool; **Tide Cut**, a duelist on a dock flinging a crescent of water off the blade; **Tidal Shield**, a round shield of swirling water guarding two companions. Adam picked variation 2 of each. High Tide (ultimate) kept. 4 Ludo credits; old art is in suitless-art-gen/assets/previous, other variations in assets/rejected.
- Fixed in: the v0.8 update commit

### B-021 · Spades art leaned on lone lightning blades
- Where: Spades cards (camp, battle)
- Type: Art | Priority: P3 | Device: any
- Actual: Storm Edge and Static Knife both showed one diagonal blade wrapped in violet lightning (and have near-identical text); Jolt, Static Step and Arc Strike were also blade-centred, so the suit was hard to tell apart in a hand. Found in the suit review sheets.
- Status: Fixed. New art (Adam's directions; ids unchanged): **Storm Edge**, a cloaked figure on a rain-lashed rooftop holding a sword up as lightning strikes it (variation 1); **Jolt**, a bare-handed rogue gripping a bandit's wrist with lightning through the grip, no blade (variation 2); **Static Step**, lightning crackling across the cobbles around the duelist's feet (variation 2); **Arc Strike**, a rogue pointing across a muddy field as a bolt hits a bandit (variation 1). Static Knife kept. 4 Ludo credits; old art is in suitless-art-gen/assets/previous, other variations in assets/rejected.
- Fixed in: the v0.8 update commit

### B-020 · Look-alike Clubs cards: Earthsplitter vs Earthshatter, Second Wind vs Shield Bash
- Where: Clubs cards (camp, battle)
- Type: Art | Priority: P3 | Device: any
- Actual: Earthsplitter had nearly the same name and picture as the Earthshatter ultimate; Second Wind and Shield Bash both centred on a big shield. Found in the suit review sheets.
- Status: Fixed. Earthsplitter renamed **Rockfall** (data.js, battle.html, art cards.csv; id stays `earthsplit` so saves keep it), with new art of a rock slab crashing onto a root-bound bandit (Adam picked variation 2). Second Wind has new art: a battered fighter in leather and wool pushing up off the dirt, no shield (Adam picked variation 2 of the second try; the first try came out in modern camo and was rejected). 2 Ludo credits; old art is in suitless-art-gen/assets/previous and assets/rejected.
- Fixed in: the v0.8 update commit

### B-019 · Root Snare and Grasping Earth had nearly the same illustration
- Where: Clubs cards (camp, battle)
- Type: Art | Priority: P3 | Device: any
- Actual: both showed a boot wrapped in roots from above, and both deal earth and apply Rooted, so they were easy to mix up in a hand. Found in the suit review sheets.
- Status: Fixed. Root Snare renamed **Vine Trap** (data.js, battle.html, art cards.csv; id stays `rootsnare` so saves keep it) with new art: venus fly traps wrapping a bandit's sword arm and yanking him forward (Adam's description; he picked variation 2 of 2). 1 Ludo credit; the old art is in suitless-art-gen/assets/previous.
- Fixed in: the v0.8 update commit

### B-018 · Clubs cards look like Suitless cards at a glance
- Where: Every Clubs Common and Rare card
- Type: Art | Priority: P2 | Device: any
- Actual: the Clubs Common frame was pale grey-green, nearly the same as the Suitless frame; the Clubs Rare frame was a cool blue-grey green that didn't match Clubs Epic and Legendary. Found in the suit review sheets.
- Status: Fixed. Both frames recoloured to warm moss green in the art pipeline (Adam picked Common variation 2 and Rare variation 1). 10 cards recomposed and copied to art/cards: Root Snare, Stonebreaker, Stone Skin, Shield Bash, Second Wind, Mire Grab, Crushing Coil, Grasping Earth, Earthsplitter, Bramble Wall. compose.mjs now lets a generated frame win over the library one. 2 Ludo credits.
- Fixed in: the v0.8 update commit

### B-016 · "Ultimate" label covers the last line of ultimate card text
- Where: Battle > hand > ultimate card (all five ultimates)
- Type: UI | Priority: P3 | Device: phone
- Actual: the gold "Ultimate" label sits over the bottom of the rules text box, hiding the last line (e.g. "…and Mark them.")
- Fix idea: move the label above the card or onto the art window, or shrink it to a small tag in a corner
- Status: Fixed. Removed the gold "Ultimate" label (Adam chose to rely on the gold dashed outline and the star type icon). All rules text now shows on the five ultimates. Removed `.ulttag` and its span from battle.html; the card still reads "Ultimate" to screen readers.
- Fixed in: the v0.8 update commit

### B-012 · Clubs emblem on the title screen is hard to read
- Where: Title screen > suit emblems under the logo
- Type: Art | Priority: P2 | Device: any
- Actual: the other three emblems are just the suit shape; Clubs sits on a round grey metal plate, so the club is smaller and the grey blurs its outline
- Fix: regenerate `emblem-clubs` in the art pipeline as the bare club shape, matching the other three
- Status: Fixed. Regenerated as the bare club shape with a gold rim and no plate (Adam picked variation 1 of 2), background removed, composed and copied to art/icons/emblem-clubs.webp. Grey share of the emblem dropped from 45% to 15%, in line with the other three (12–18%). The old files are in suitless-art-gen/assets/rejected. 1.5 Ludo credits.
- Fixed in: the v0.8 update commit

### B-007 · Crushing Swing illustration doesn't match the card
- Where: Any card view > Crushing Swing
- Type: Art | Priority: P3
- Actual: shows a heart-shaped pendulum rather than a heavy swing
- Fix: regenerate `crush` in the art pipeline (delete its files in assets/raw, edit its prompt, re-run)
- Status: Fixed. New illustration: a hammer driving an armoured guard into a cracked crater, seen from above (Adam picked variation 2 of 2; the other is in suitless-art-gen/assets/rejected). Added a `crush` row to the art manifest (phase 6), composed into the Suitless Rare frame and copied to art/cards/crush.webp. 1 Ludo credit.
- Fixed in: the v0.8 update commit

### B-006 · The three original ultimates use the old baked-text card style
- Where: Battle > hand > ultimate card (Joker's Gambit, High Tide, Inferno)
- Type: Art | Priority: P3
- Expected: the same framed style as every other card, with text printed by the game
- Actual: old full-card art with painted text (Earthshatter and Thousand Cuts already use the new style)
- Fix: add `ult-hero`, `ult-maren`, `ult-ash` illustration rows to the art manifest, then remove them from `ULTART` in battle.html
- Status: Fixed. Joker's Gambit, High Tide and Inferno now use framed art like the other two. Added them to the art folder's cards.csv; compose.mjs crops their illustration from library/ultimates (no credits spent). New art/cards/ult-hero, ult-maren, ult-ash.webp; `ULTART` in battle.html is now empty. art/ultimates is kept because camp-beta.html uses it.
- Fixed in: the v0.8 update commit

### B-002 · Suitless Legendary frame loses its name band when composed
- Where: Art pipeline > tools/compose.mjs; affects Wildcard Strike
- Type: Art | Priority: P3
- Actual: the flood fill that cuts the art window runs into the pale name band, so the illustration shows through where the name goes
- Workaround: Wildcard Strike was patched by hand with the Suitless Epic band
- Fix: regenerate `frame-suitless-legendary` with a darker name band, or stop the flood fill at the band row in compose.mjs
- Status: Fixed. compose.mjs now stops the art-window cut-out at row 902 (just below every frame's window), so Suitless Legendary's pale name band stays solid. Measured all 20 frames: only Suitless Legendary changed (window bottom 1054 → 902). Wildcard Strike recomposed and copied to art/cards, replacing the hand patch.
- Fixed in: the v0.8 update commit

### B-005 · Court of Hearts beta pages are left over from v0.7
- Where: Title > Court of Hearts (beta); hearts.html, camp-beta.html
- Type: UI | Priority: P3
- Actual: the beta map, fight and old camp wireframe still work but don't use the save, rewards or new camp
- Fix idea: fold the Court of Hearts into the main game as the first court zone (20 stages + 2 dungeons), then delete the beta pages
- Status: Closed: moved to HANDOFF.md "Still open" as a feature (Adam, 9 Dec 2026: more phone playtesting before building the courts). For v0.8 the title-screen button is commented out in index.html and the stage-20 skip message no longer links to the beta; hearts.html and camp-beta.html are kept.

### B-008 · Recommended build makes simple picks
- Where: Camp > Cards > deck drawer > Recommended build
- Type: Gameplay | Priority: P3
- Actual: scores by rarity, low cost and combos only; doesn't think about the enemy, curve gaps or reaction count
- Status: Fixed. Recommended build now plans for the next stage: 3+ enemies favour cards that hit every enemy; boss and elite fights (which end when the boss falls) favour big single hits and always include a heal. Cost spread capped at 4 cards costing 3+, 2 of them costing 4+. The message says why, e.g. "Built for Ash Ridge: 3 enemies, so area attacks favoured." Card roles are read from card text (`isAoe`, `isHeal`, `nextFight()`, `autoBuild()` in camp.html). Bot with old vs new decks, 20 fights × 20 stages: Hearts 88.5% → 90.8% average, Spades 89.8% → 89.5%; the Pale Deuce 55% → 85% (Hearts) and 75% → 85% (Spades). Most other stages build the same deck as before, so their swings are luck. The bot rarely plays area attacks, so it understates that part.
- Fixed in: the v0.8 update commit

### B-010 · Stage 4 (two bandits, solo) may be too hard
- Where: Battle > stage 4, Ditch Toll
- Type: Balance | Priority: P3 | Device: any
- Expected: a hard but fair end to the solo leg
- Actual: the test bot wins about 60%. Real players should do better; confirm in playtests.
- Fix idea: swap one bandit for a Storm Crow, or lower Road Bandit HP from 12 to 10.
- Status: Closed, no change (Adam, 9 Dec 2026). The bot wins stage 4 about 60% as Hearts (30 fights) and 90% as Spades, inside the 40–85% solo baseline; the first 30% reading was a small sample. Reopen if playtesters find it a wall.

### B-009 · Deck drawer covers most of the phone screen when open
- Where: Camp > Cards > deck drawer (phone)
- Type: UI | Priority: P3 | Device: phone
- Expected: the deck list is easy to see without losing the collection
- Actual: stats, buttons and saved decks fill the drawer before the card list
- Fix idea: show the card list first, move stats behind a "Stats" toggle
- Status: Fixed. On phones the four stat boxes hide behind a new "Stats" button next to Recommended build; the header still shows card count, average cost and rule warnings. On a 390×844 screen the card list now starts at 341px instead of 536px. Laptops always show the stats and hide the button (`UI.stats`, `#statsBtn`, `.dstats.on` in camp.html).
- Fixed in: the v0.8 update commit

### B-015 · Camp's add button and New badge cover the card's type icon and cost
- Where: Camp > Cards > collection
- Type: UI | Priority: P3 | Device: any
- Actual: the gold "+" button sits on the type icon in the top-right corner, and the red "New" badge sits on the cost in the top-left
- Fix idea: move the "+" and "New" badges off the corners (e.g. "+" bottom-right, "New" across the top edge between cost and icon)
- Status: Fixed. "New" now sits at the top centre between the cost and the type icon, and "+" at the bottom-right of the art window just above the name (`.cc .nb` and `.cc .plus` in camp.html). Tapping "+" still adds the card.
- Fixed in: the v0.8 update commit

### B-014 · Face-down card marker on enemies is too small; status icons add clutter
- Where: Battle > enemy and party name rows (status tags, face-down card marker)
- Type: UI | Priority: P2 | Device: phone
- Actual: the face-down card marker beside enemy HP is a 12×21px card back, hard to see on a phone. Each status tag also has a 14px icon in front of its coloured text, which is too small to read and makes the row busy.
- Fix idea: drop the icons and show statuses as coloured text only; make the face-down marker easier to spot
- Status: Fixed. Status icons removed: statuses are coloured text only. The face-down marker on enemies is now a gold "Set Card" text tag instead of a 12×21px card back (battle.html, `foeHTML()` and `.tag.set`).
- Fixed in: the v0.8 update commit

### B-013 · Card type icons (attack, reaction, item) are too small
- Where: Every card face > top-right corner
- Type: UI | Priority: P2 | Device: any
- Actual: the type icon fills about half of its corner box, so it's tiny on phone-sized cards
- Fix idea: enlarge the icon in `CARD_CSS` (`.cf-t svg`, data.js) to fill the box
- Status: Fixed. The icon now fills 86% of its corner box instead of 56% (`.cf-t svg` in data.js).
- Fixed in: the v0.8 update commit

### B-004 · Card text uses web fonts that need an internet connection
- Where: Every card
- Type: UI | Priority: P3
- Actual: Cinzel and Crimson Text load from Google Fonts; offline, cards fall back to Georgia
- Fix idea: download the two fonts into `fonts/` and load them locally
- Status: Fixed. Cinzel 700 and Crimson Text 600 are bundled in `fonts/` (with their Open Font License files) and loaded by `fonts/fonts.css`; index, camp and battle no longer call Google Fonts. Checked with the internet blocked.
- Fixed in: the v0.8 update commit

### B-001 · Boy hero has no matching new-style portrait check
- Where: Character creation, battle turn bar
- Type: Art | Priority: P3
- Actual: not yet checked side by side that the boy and girl sprites read clearly as different at phone size
- Status: Fixed (checked). At 390px the boy (dark leathers, short hair) and girl (pale armour, braid) heroes read clearly as different in battle. No change needed.
- Fixed in: no code change

### B-011 · Six cards say different things in camp than in battle
- Where: Camp > Cards (text from `CARDS` in data.js) vs Battle > hand (text from `C` in battle.html)
- Type: UI | Priority: P2 | Device: any
- Expected: identical text in both places
- Actual (camp / battle):
  - Parry: "block 5, deal 2 back." / "block 5 and deal 2 back."
  - Cleanse: "Remove an ally’s statuses. Heal 3." / "Remove an ally’s statuses and heal 3."
  - Phoenix Draught: "Revive a fallen ally at 30% HP." / "Epic. Revive a fallen ally at 30% HP."
  - Cinder: "+4 if Burning." / "+4 if the target is Burning."
  - Ember Tonic: "Gain 1 energy." / "Gain 1 energy. Keeps the chain alive."
  - Reshuffle (enemy only): "Clear own statuses." / "Clear an ally’s statuses." (battle targets an ally)
- Status: Fixed. Both files now use the same text for all six. Dropped "Keeps the chain alive" from Ember Tonic: it still counts as a chain link like any card, so no rule changed.
- Follow-up: Cinder's new wording ("+4 if the target is Burning") broke its combo hint in camp, which looked for "+4 if Burning". `combo()` in camp.html now reads both wordings. Cinder is the only card using the longer form; the other nine say "+N if Status".
- Fixed in: the v0.8 update commit (data.js is new in that commit, so B-011 isn't a separate commit)
