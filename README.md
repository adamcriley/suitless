# Suitless

A single-player, story-driven deck-building card RPG for the browser. You lead a party of three, each member with their own deck, against enemy squads in turn-based card battles. Inspired by the early-2000s Naruto CCG, Yu-Gi-Oh, Magic: The Gathering and Baten Kaitos.

Built for fun and shared with friends. Not a commercial project.

**Current build:** v0.1, a battle prototype for *Chapter 1: The Jack of Hearts*.

## Play

Open the GitHub Pages link for this repo, or open `index.html` in any modern browser. It works on desktop and mobile.

## The world

The Shuffled Realm is a rough, dark high-fantasy world. Long ago, four Suit Courts each bound one element into the land:

| Suit | Element | Status | Classes |
| --- | --- | --- | --- |
| ♥ Hearts | Water | Soaked | Cleric, Bard |
| ♦ Diamonds | Fire | Burning | Artificer, Sorcerer |
| ♣ Clubs | Earth | Rooted | Druid, Fighter |
| ♠ Spades | Lightning | Shocked | Warlock, Rogue |
| ○ Suitless | Physical | Marked | The protagonist |

The Joker is reshuffling the realm. You play as the Suitless, a custom character who belongs to no court.

The full game is planned as four chapters, one per suit, which unlock a final dungeon for the Joker.

## How battles work

- **Win** by defeating the whole enemy squad. In boss fights, defeating the boss is enough. **Lose** if the Suitless falls.
- **Initiative:** every combatant on both sides acts in one order (speed + d10), rerolled each round.
- **Shared energy pool:** each side has one pool. It starts at 2, grows by 1 each round (max 10) and refills at the start of every round. Unspent energy is lost.
- **Hands:** on their turn, each character draws back up to 5 cards. Discarding a card costs 1 energy. When a deck runs out, the discard pile is shuffled back in.
- **Cards:** Attacks, Items and Reactions. Reactions are set face-down, one slot per character, paid for when set. They trigger automatically on the enemy's turn.
- **Statuses:** Burning deals 2 damage at the end of the bearer's turn. Soaked and Burning cancel each other. Marked adds 3 to the next physical hit.
- **Grade:** each win is graded S–D on party members lost, rounds taken and damage taken. The grade scales rewards: S 100%, A 90%, B 80%, C 75%, D 50%.

## What's in v0.1

- One battle: the Suitless, Maren (Cleric) and Ash (Sorcerer) against the Tidecaller and the Heartguard
- Initiative, shared pools, hands and discarding
- Face-down reactions with hidden enemy cards
- Burning, Soaked and Marked, including the Soaked/Burning offset
- A revive card (Phoenix Draught)
- A grade screen at the end of the fight

## Roadmap

1. ~~Battle core~~
2. Reactions and statuses: add Shocked and Rooted, and the Conducted and Wildfire amplifiers
3. Smarter enemy AI
4. Ultimates (once per encounter, 8 energy)
5. Full card set (~60 cards) and deck building at camp
6. Progression: card drops, Card Shards, shop, skill trees
7. Chapter 1 content: 5 story fights, a side dungeon, and the Jack of Hearts
8. Playtest and tune

## Project structure

Everything currently lives in `index.html`: styles, card data and game logic. The card list (`const C`) and the party and enemy roster (`const ROSTER`) are near the top of the script. Those are the easiest places to tweak numbers. As the game grows, card data will move into separate JSON files.

## Versions

| Version | Notes |
| --- | --- |
| v0.1 | First playable battle prototype |
