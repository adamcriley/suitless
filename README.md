# Suitless

A single-player, story-driven deck-building card RPG for the browser. You lead a party of up to three, each with their own deck, against enemy squads in turn-based card battles. Inspired by the early-2000s Naruto CCG, Yu-Gi-Oh, Magic: The Gathering and Baten Kaitos.

Built for fun and shared with friends. Not a commercial project.

**Current build:** v0.8: character creation, the Discard starter zone (20 stages) and the start of the story, four companions, card rewards, a shop and a camp deck builder with a journal.

## Play

Open the GitHub Pages link for this repo. It works on phones and desktops, and your progress is saved in that browser on that device.

1. **New game:** pick boy or girl, a name and a starting suit.
2. **The map:** clear the 20 stages of the Discard, in four legs of five.
3. **Camp:** choose who travels with you, and build each character's deck. Camp is always one tap away on the map.
4. **Market:** walk to a market on the road to spend Card Shards on cards and packs.

## The world

The Shuffled Realm is a rough, dark high-fantasy world. Long ago, four Suit Courts each bound one element into the land:

| Suit | Element | Status | Classes |
| --- | --- | --- | --- |
| ♥ Hearts | Water | Soaked | Cleric, Bard |
| ♦ Diamonds | Fire | Burning | Artificer, Sorcerer |
| ♣ Clubs | Earth | Rooted | Druid, Fighter |
| ♠ Spades | Lightning | Shocked | Warlock, Rogue |
| ○ Suitless | Physical | Marked | The protagonist |

You are the Suitless, cast out by all four courts, and the Joker's cult is reshuffling the realm. Your starting suit is an affinity: it sets 5 of your 12 starting cards and the order in which companions join you.

## The Discard

The starter zone has 20 stages in four legs: **Ditchwater Road**, **Mirefen**, **Cinderwood** and **the Joker's Toll**.

- **Companions** join at stages 5, 10, 15 and 20: Maren (♥ Cleric), Ash (♦ Sorcerer), Brannoc (♣ Fighter) and Vesper (♠ Rogue). Your starting suit decides the order. On their recruit stage they fight beside you as a guest. Each has a 12-card starter deck and an ultimate.
- **The Crossroads Warden** (stage 10) is an elite fight; **the Pale Deuce** (stage 20) is the boss. Those fights end when the boss falls.

## Cards and camp

- **Rewards:** each stage gives a card the first time you clear it, plus a random drop (better grades mean rarer drops) and Card Shards. The Warden and the Deuce also give a card pack on the first clear.
- **Deck rules:** 10 to 20 cards, at most 3 copies of a card and 2 Legendaries. The hero uses Suitless cards and their own suit; companions use their suit and Suitless cards. Copies are shared between decks.
- **Camp, Cards tab:** each character's deck, the spare cards you can add (with a quick swap when you add one), the cards you haven't found and where to get them, combo hints, a recommended build, and 3 saved decks per character.
- **Markets:** one on each leg of the road, opening when you beat the stage before it. Each sells 8 cards (one for each companion who has joined, the rest for the hero) that restock after each new stage, and packs for 50 shards. You can destroy spare copies for shards in camp.
- **Camp, Skills tab:** a preview of the skill trees, which unlock after the Pale Deuce.

## How battles work

- **Win** by defeating the whole enemy squad. In boss fights, defeating the boss is enough. **Lose** if the Suitless falls.
- **Initiative:** every combatant on both sides acts in one order (speed + d10), rerolled each round.
- **Shared energy pool:** each side has one pool. It starts at 4, grows by 1 each round (max 10) and refills at the start of every round. Unspent energy is lost.
- **Hands:** on their turn, each character draws back up to 5 cards. Discarding a card costs 1 energy. When a deck runs out, the discard pile is shuffled back in.
- **Cards:** Attacks, Items and Reactions. Reactions are set face-down, one slot per character, and trigger automatically on the enemy's turn. A set card stays until it is used up or destroyed (most trigger once); it can't be replaced.
- **Chain:** each time a different party member plays a card, the chain grows. At chain 3, attacks deal +2, rising to +4 at chain 5. A member who ends their turn without playing a card breaks it.
- **Ultimates:** one per character, once per fight, for 8 energy.
- **Statuses:** Burning (2 damage at the end of the bearer's turn), Soaked, Shocked (next card costs +1), Rooted (acts last next round) and Marked (+3 to the next physical hit).
- **Offsets and amplifiers:** Soaked/Burning and Rooted/Shocked cancel each other. Lightning against a Soaked target is Conducted (+50%, and the shock jumps). Burning on a Rooted target is Wildfire (burns for 4).
- **Grade:** wins are scored from 100: you lose points for damage taken, slow wins and fallen allies. S 90+, A 80+, B 70+, C 55+, D below. Later stages are stricter. Better grades give better drops and more shards. Your best grade on each stage shows on its seal on the map (S seals turn gold), the stage info says what an S asks for, and after a win the game shows how close you were to the next grade.

## Play stats

After each fight the game sends how it went (suit, party, decks, result, grade, cards played) to Adam's spreadsheet to help balance the game. Your name isn't included. To stop it, open the ⋯ menu on the map and turn off **Send fight results**; the results then stay on your device, and **Share play stats** in the same menu sends them by hand.

## Coming later

- Skill trees: 3 branches and a capstone that chooses each character's ultimate
- The Court of Hearts as a full zone
- Dungeons, a second companion for each court, the other three courts, and the Joker

## Project structure

```
index.html        title screen, character creation, the Discard map
battle.html       the battle screen (battle.html#stage-N plays stage N)
camp.html         party, deck builder, skills preview
shop.html         the market: cards and packs
data.js           shared data and logic: cards, companions, enemies, stages, rewards, save
hearts.html       v0.7 Court of Hearts beta map (hidden; to be replaced)
camp-beta.html    v0.7 camp wireframe (to be replaced)
logo.webp         title logo
fonts/            card fonts (Cinzel, Crimson Text; SIL Open Font License)
art/
  cards/          framed card illustrations with no text, named by card id; the game prints the text
  ultimates/      the three older full-card ultimates
  sprites/        battle sprites
  portraits/      party portraits
  backgrounds/    one battle backdrop per leg, plus the Deuce
  map/            the painted road and stage seals
  icons/          suit emblems and status icons
  frame/          card back
tools/playtest.mjs  headless playtester: plays thousands of fights and reports problems
tools/sim.mjs     older balance bot that plays in a real browser
BUGS.md           bug log
HANDOFF.md        where the project stands and what's decided
```

It's plain HTML, CSS and JavaScript with no build step. To run it locally, start a server in the repo folder (for example `npx serve -l 8765 .`) and open http://localhost:8765.

## Versions

| Version | Notes |
| --- | --- |
| v0.8 | Character creation (boy/girl, name, starting suit); the Discard starter zone with 20 stages, an elite and a boss; four companions with their own decks and ultimates; saved progress; first-clear cards, graded drops, Card Shards, packs and a shop; camp with collection, deck builder, saved decks and combo hints; new art for all 68 cards, sprites, portraits, map, backdrops and status icons, with card text printed by the game; a bigger, clearer battle screen with damage sums and floating numbers; the story begins, told in scenes during battles and a camp journal |
| v0.7 | Act 1 map as the start screen (painted portrait and landscape charts, wax-seal stops, one live battle node, camp node), battle moved to battle.html with links back to the map, camp wireframe with Maren's skill tree and deck builder |
| v0.6 | Updated card art and card back; card text normalized (Crimson Text, one title size, one rules size, high-contrast titles); ally targeting highlights only the front party member and the name tiles |
| v0.5 | Stage layout (layout option B), single-line header, HUD with portrait turn order and chain button, sprite scale correction, collapsible How to play / Battle log panel, tap-twice for reactions and untargeted items |
| v0.4 | First art pass (cards, ultimates, card back, sprites); grade moved to a compact box in the top right |
| v0.3 | Chain tracker (starter, links, bonus ladder, who must play), live grade panel with what drops it, played/passed marks on the initiative bar |
| v0.2 | Faster tempo (pool starts at 4, quicker enemy turns, trimmed HP), party chains, Shocked and Rooted, amplifiers, ultimates, third guard |
| v0.1 | First playable battle prototype |
