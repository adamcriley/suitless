# Suitless

A single-player, story-driven deck-building card RPG for the browser. You lead a party of up to three, each with their own deck, against enemy squads in turn-based card battles. Inspired by the early-2000s Naruto CCG, Yu-Gi-Oh, Magic: The Gathering and Baten Kaitos.

Built for fun and shared with friends. Not a commercial project. It's free, with no ads or purchases; if you enjoy it, you can [buy me a coffee](https://buymeacoffee.com/adamcriley).

**Current build:** v0.9 beta: character creation, the Discard starter zone, the four Suit Courts (20 stages each), eight dungeons, the Joker's Stage, eight companions, skill trees, markets, a camp deck builder, and the whole story with three endings.

## Play

Open the GitHub Pages link for this repo. It works on phones and desktops, and your progress is saved in that browser on that device. Pick a save name and PIN (when you make a character, or in Settings) and it's kept online too: on another phone or browser, tap **Load a character** on the home screen to carry on. You can have several characters.

1. **New game:** pick boy or girl and a starting suit. (The Suitless has no name, until the very end.)
2. **The map:** clear the 20 stages of the Discard, in four legs of five.
3. **The courts:** beat the Pale Deuce and the gate opens. Your own court comes first, then the other three in any order.
4. **Camp:** choose who travels with you, and build each character's deck. Camp is always one tap away on the map.
5. **Markets:** walk to a market on the road to spend Card Shards on cards and packs.

**Settings** (on the title screen, and in the map's ⋯ menu and the battle's ☰ menu) has sound, battle speed, card tilt, sending fight results, your cloud save and offline play, plus How to play and the credits.

**Playing without a signal:** open Settings and tap **Save** under Offline play while you're online. After that the whole game works offline.

**As an app:** on a phone, use your browser's **Add to Home Screen** for a full-screen game with its own icon. On an iPhone that copy keeps its own saves, so use **Load a character** with your save name and PIN to bring yours across.

**Fights wait for you:** a reload, a phone call or a trip to the map doesn't lose a fight; it carries on from the start of that turn. To walk away from one, use **Give up** in the battle's ☰ menu (it counts as a loss). On a laptop you can play fights with the keyboard: 1–6 pick a card, ← → choose its target, Enter plays it, E ends your turn.

## The world

The Shuffled Realm is a rough, dark high-fantasy world. Long ago, four Suit Courts each bound one element into the land:

| Suit | Element | Status | Classes |
| --- | --- | --- | --- |
| ♥ Hearts | Water | Soaked | Cleric, Bard |
| ♦ Diamonds | Fire | Burning | Sorcerer, Artificer |
| ♣ Clubs | Earth | Rooted | Fighter, Druid |
| ♠ Spades | Lightning | Shocked | Rogue, Warlock |
| ○ Suitless | Physical | Marked | The protagonist |

You are the Suitless, cast out by all four courts, and the Joker's cult is reshuffling the realm. Your starting suit is an affinity: it sets 5 of your 12 starting cards and the order in which companions join you.

## The Discard

The starter zone has 20 stages in four legs: **Ditchwater Road**, **Mirefen**, **Cinderwood** and **the Joker's Toll**.

- **Companions** join at stages 5, 10, 15 and 20: Maren (♥ Cleric), Ash (♦ Sorcerer), Brannoc (♣ Fighter) and Vesper (♠ Rogue). Your starting suit decides the order. On their recruit stage they fight beside you as a guest. Each has a 12-card starter deck and an ultimate.
- **The Crossroads Warden** (stage 10) is an elite fight; **the Pale Deuce** (stage 20) is the boss. Those fights end when the boss falls.

## The courts

Four courts, 20 stages each: **the Night Court** (♠), **the Tide Court** (♥), **the Gilded Court** (♦) and **the Briar Court** (♣).

- **The road:** the Jack holds the way in (stage 7), the Queen knows your past (stage 14) and the King judged you (stage 20). Each court's enemies have skills of their own, shown in the stage info before you fight. Every King you beat makes the next court tougher.
- **Second companions:** one joins at stage 10 of each court: Morrow (♠ Warlock), Lark (♥ Bard), Tamsin (♦ Artificer) and Rowan (♣ Druid).
- **Court cards:** each court has its own set of cards that only drop there, with a Legendary each from the Jack, the Queen and the King.
- **Court markets** open once the Jack has fallen. They sell the court's Rares and Epics, and one free card, once.

## Dungeons

Two in each court, one for each companion: three fights in a row with no healing in between, except what you choose. After each of the first two fights you pick a boon. The fights on the way change each time; the boss at the end is always the same. The first win gives that companion a Legendary card and a piece of their story.

## Cards and camp

- **Rewards:** each stage gives a card the first time you clear it, plus a choice of two cards or shards instead (better grades mean rarer cards) and Card Shards. Elites and bosses also give a card pack on the first clear.
- **Deck rules:** 10 to 20 cards, at most 3 copies of a card and 2 Legendaries. The hero uses Suitless cards and their own suit; companions use their suit and Suitless cards. Some cards belong to one companion. Copies are shared between decks.
- **Camp, Party tab:** who travels with you, around the fire, and the hero's outfits to try on.
- **Camp, Journal tab:** the story so far, scenes to watch again, and **Your record**: lifetime numbers for your character.
- **Camp, Cards tab:** each character's deck, the spare cards you can add (with a quick swap when you add one), the cards you haven't found and where to get them, combo hints, a recommended build, and 3 saved decks per character.
- **Markets:** one on each leg of the road, opening when you beat the stage before it. Each sells 8 cards (one for each companion who has joined, the rest for the hero) that restock after each new stage, and packs for 50 shards. You can destroy spare copies for shards in camp.
- **Camp, Skills tab:** three branches of three skills for everyone, and a second ultimate at the end. You get 3 points for beating the Pale Deuce and 1 for each King. Points can be moved around freely.

## How battles work

- **Win** by defeating the whole enemy squad. In boss fights, defeating the boss is enough. **Lose** if the Suitless falls.
- **Initiative:** every combatant on both sides acts in one order (speed + d10), rerolled each round.
- **Shared energy pool:** each side has one pool. It starts at 4, grows by 1 each round (max 10) and refills at the start of every round. Unspent energy is lost.
- **Hands:** on their turn, each character draws back up to 5 cards. Discarding a card costs 1 energy. When a deck runs out, the discard pile is shuffled back in.
- **Cards:** Attacks, Items and Reactions. Reactions are set face-down, one slot per character, and trigger automatically on the enemy's turn. A set card stays until it is used up or destroyed (most trigger once); it can't be replaced.
- **Chain:** each time a different party member plays a card, the chain grows. At chain 3, attacks deal +2, rising to +4 at chain 5. A member who ends their turn without playing a card breaks it.
- **Ultimates:** the party shares one meter. Each chain link fills it by 1, and at 5 whoever is acting can use their ultimate, which empties it. Breaking the chain empties it. (The first four stages are fought alone, with no meter.)
- **Harmful statuses:** Burning (2 damage at the end of the bearer's turn), Soaked, Shocked (next card costs 1 more), Rooted (acts last next round), Marked (+3 to the next physical hit), Hushed (next hit deals 2 less), Hexed (2 damage for each harmful status, for 2 turns) and Rigged (the next attack backfires: half of every hit goes back at the attacker).
- **Helpful statuses:** Inspired (next card costs 1 less) and Barkskin (hits deal 3 less, for 2 turns).
- **Offsets and amplifiers:** Soaked/Burning, Rooted/Shocked, Inspired/Shocked and Barkskin/Burning cancel each other. Lightning against a Soaked target is Conducted (+50%, and the shock jumps). Burning on a Rooted target is Wildfire (burns for 4).
- **Steady hand:** lose the same stage twice in a row and you're offered a retry against weaker enemies, with the grade capped at B.
- **Foil and gilded cards:** 10 S-grade wins with a card in your decks unlock its foil in the market; 100 (with the foil bought) unlock a gilded one. Cards lean as you tilt your phone.
- **Grade:** wins are scored from 100: you lose points for damage taken, slow wins and fallen allies. S 90+, A 80+, B 70+, C 55+, D below. Later stages are stricter. Better grades give better drops and more shards. Your best grade on each stage shows on its seal on the map (S seals turn gold), the stage info says what an S asks for, and after a win the game shows how close you were to the next grade.

## Play stats

After each fight the game sends how it went (suits, party, decks, skills, result, grade, cards played) to Adam's spreadsheet to help balance the game. Your name isn't included. If you use a cloud save, your save name, your characters and their progress are kept in that spreadsheet too, protected by your PIN (the PIN itself is never sent). To stop it, open Settings and turn off **Send fight results to Adam**; the results then stay on your device.

## Project structure

```
index.html        sends the plain address on to the game
suitless.html     holds the game: shows each page in a full-screen frame, so the music carries on
home.html         title screen, character creation, the maps
suitless.webmanifest  the installed app's name and icons
battle.html       the battle screen (battle.html#stage-N plays stage N)
camp.html         party, deck builder, skill trees, journal
shop.html         the markets: cards and packs
ending.html       the last choice, and the endings
data.js           shared data and logic: cards, companions, enemies, stages, rewards, save
courts.js         the four courts: enemies and their skills, stages, difficulty
dungeons.js       the eight dungeons: bosses, boons, rewards, difficulty
story.js          the story: scenes, the scene player, the journal
story-courts.js   the story scenes of the courts and dungeons
sw.js, offline.js offline play
logo.webp         title logo
fonts/            card fonts (Cinzel, Crimson Text; SIL Open Font License)
art/
  cards/          framed card illustrations with no text, named by card id; the game prints the text
  sprites/        battle figures
  portraits/      party portraits
  backgrounds/    battle backdrops
  map/            the painted roads and stage seals
  icons/          suit emblems
  frame/          card back
tools/playtest.mjs  headless playtester: plays thousands of fights and reports problems
tools/stats.mjs   turns real players' fight results into a report
tools/share.mjs   makes the link preview picture and the app icons
tools/sim.mjs     older balance bot that plays in a real browser
BUGS.md           bug log
HANDOFF.md        where the project stands and what's decided
STORY.md          the story outline (spoilers)
```

It's plain HTML, CSS and JavaScript with no build step. To run it locally, start a server in the repo folder (for example `npx serve -l 8765 .`) and open http://localhost:8765/suitless.html.

## Versions

| Version | Notes |
| --- | --- |
| v0.9 beta | The four Suit Courts, 20 stages each, with their own enemies, cards and companion; eight dungeons with boons; the Joker's Stage and the endings; skill trees and second ultimates; court markets; a world map; a shared ultimate meter; a steady hand after two losses; grades kept on the map; offline play; a daily challenge; foil cards and outfits; cloud saves with a save name and PIN, and several characters; rebalanced from the Discard up. Later in the beta: Settings in one place, fights that carry on after a reload, Give up, a choice of rewards, a defeat screen that shows what beat you, Your record, gilded cards and tilting cards, a tidier camp, installing to the home screen, keyboard play and credits |
| v0.8 | Character creation (boy/girl, name, starting suit; the name went in v0.9: the hero is nameless until the end); the Discard starter zone with 20 stages, an elite and a boss; four companions with their own decks and ultimates; saved progress; first-clear cards, graded drops, Card Shards, packs and a shop; camp with collection, deck builder, saved decks and combo hints; new art for all 68 cards, sprites, portraits, map, backdrops and status icons, with card text printed by the game; a bigger, clearer battle screen with damage sums and floating numbers; the story begins, told in scenes during battles and a camp journal |
| v0.7 | Act 1 map as the start screen (painted portrait and landscape charts, wax-seal stops, one live battle node, camp node), battle moved to battle.html with links back to the map, camp wireframe with Maren's skill tree and deck builder |
| v0.6 | Updated card art and card back; card text normalized (Crimson Text, one title size, one rules size, high-contrast titles); ally targeting highlights only the front party member and the name tiles |
| v0.5 | Stage layout (layout option B), single-line header, HUD with portrait turn order and chain button, sprite scale correction, collapsible How to play / Battle log panel, tap-twice for reactions and untargeted items |
| v0.4 | First art pass (cards, ultimates, card back, sprites); grade moved to a compact box in the top right |
| v0.3 | Chain tracker (starter, links, bonus ladder, who must play), live grade panel with what drops it, played/passed marks on the initiative bar |
| v0.2 | Faster tempo (pool starts at 4, quicker enemy turns, trimmed HP), party chains, Shocked and Rooted, amplifiers, ultimates, third guard |
| v0.1 | First playable battle prototype |
