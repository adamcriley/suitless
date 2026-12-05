# Suitless

A single-player, story-driven deck-building card RPG for the browser. You lead a party of three, each member with their own deck, against enemy squads in turn-based card battles. Inspired by the early-2000s Naruto CCG, Yu-Gi-Oh, Magic: The Gathering and Baten Kaitos.

Built for fun and shared with friends. Not a commercial project.

**Current build:** v0.7: the Act 1 map, one playable battle and a camp wireframe for *Chapter 1: The Jack of Hearts*.

## Play

Open the GitHub Pages link for this repo. It starts on the Act 1 map: travel to the Gate of the Tide Court to fight, or enter the Wayside Camp to try the skill tree and deck builder. It works on desktop and mobile.

## Screens

- **Map** (`index.html`): a painted chart of the Hearts coast (tall on phones, wide on large screens) with wax-seal stops along the painted road: Chapter 1's route from the Wayside Camp to the Throne of the Jack of Hearts: 5 story fights, the Shrine Market, the Sunken Cistern side dungeon and the boss. Only the Gate of the Tide Court and the camp are live; winning the fight marks it cleared and opens the next stop (as "coming soon").
- **Battle** (`battle.html`): the battle prototype.
- **Camp** (`camp.html`): a wireframe of Maren's skill tree (Tides, Mending and Wards branches plus a capstone that picks her ultimate) and deck builder (deck rules, cost curve, collection with skill-locked and not-yet-owned cards). Nothing is saved and none of it affects the battle yet.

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
- **Shared energy pool:** each side has one pool. It starts at 4, grows by 1 each round (max 10) and refills at the start of every round. Unspent energy is lost.
- **Hands:** on their turn, each character draws back up to 5 cards. Discarding a card costs 1 energy. When a deck runs out, the discard pile is shuffled back in.
- **Cards:** Attacks, Items and Reactions. Reactions are set face-down, one slot per character, paid for when set. They trigger automatically on the enemy's turn.
- **Chain:** each time a different party member plays a card, the chain grows. At chain 3, attacks deal +2, rising to +4 at chain 5. A member who ends their turn without playing a card breaks it.
- **Ultimates:** one per character, once per fight, for 8 energy.
- **Statuses:** Burning (2 damage at the end of the bearer's turn), Soaked, Shocked (next card costs +1), Rooted (acts last next round) and Marked (+3 to the next physical hit).
- **Offsets and amplifiers:** Soaked/Burning and Rooted/Shocked cancel each other. Lightning against a Soaked target is Conducted (×1.5, and the shock jumps). Burning on a Rooted target is Wildfire (burns for 4).
- **Grade:** wins are scored from 100: −1 per 6 damage taken, −6 per round after round 4, −25 per fallen ally. S 90+, A 80+, B 70+, C 55+, D below. The grade scales rewards: S 100%, A 90%, B 80%, C 75%, D 50%. A live panel shows the grade if you won now and what would drop it.

## What's in v0.6

- One battle: the Suitless, Maren (Cleric) and Ash (Sorcerer) against the Tidecaller, the Heartguard and the Cutpurse
- Initiative, shared pools, hands and discarding
- Party chains, with a tracker showing who started the chain, each link, the bonus ladder and who must play next
- Face-down reactions with hidden enemy cards (the Cutpurse can unmask yours)
- All five statuses, both offsets and both amplifiers
- An ultimate for each character
- A revive card (Phoenix Draught)
- Stage layout: enemies on a battlefield strip, the party clustered bottom left with the active member in front, the hand fanned beside them
- One HUD line for turn order (portraits) and the chain (tap for details)
- How to play and the battle log in one collapsible panel below the battle
- A compact grade box (top right; tap for details) and a grade screen at the end
- Final card art: all 28 cards and 3 ultimates (rarity shown by border detail), with titles and rules text re-lettered in one font for readability; new card back; 6 character sprites

## Roadmap

1. ~~Battle core~~
2. ~~Reactions and statuses~~
3. Smarter enemy AI
4. Ultimate choices (two per recruit, several for the Suitless)
5. Full card set (~60 cards) and deck building at camp
6. Progression: card drops, Card Shards, shop, skill trees
7. Chapter 1 content: 5 story fights, a side dungeon, and the Jack of Hearts
8. Playtest and tune

## Sprite guidelines

Export every sprite on the same canvas size (for example 512×768), feet on the same baseline near the bottom and the top of a human-sized head on the same line (about 12% from the top). Weapons, staffs and hats can reach into the space above. The game currently corrects the six existing sprites with a per-sprite scale (`spr` in `ROSTER`); sprites made to this guideline can all use 1.

## Project structure

```
index.html            Act 1 map (start screen)
battle.html           the battle: styles, card data and logic
camp.html             camp wireframe: skill tree and deck builder
art/
  cards/              one image per card, named by card ID (strike.webp, storm.webp ...)
  ultimates/          ult-hero.webp, ult-maren.webp, ult-ash.webp
  sprites/            hero, maren, ash, tide, guard, thief (.webp, transparent)
  frame/              card-back.webp
  map/                act1-portrait.webp, act1-landscape.webp (painted Act 1 chart), seal-battle/camp/shop/dungeon/boss.webp (wax-seal stop icons)
```

Card titles and rules text are currently baked into the card images, re-lettered in Crimson Text Bold (titles) and SemiBold (rules). If cards are regenerated, the plan is to switch to text-free card art and have the game print the text.

Art is stored as WebP, resized for the web (cards 384×672). The full-size originals and the blank card templates are kept outside the game in `art-source/`; they aren't loaded by the game.

Card IDs: strike, expose, heavy, storm, grasp, parry, ration (Suitless) · riptide, mend, tshield, cleanse, phoenix (Maren) · ember, firebolt, cinder, flameward, tonic (Ash) · brine, undertow, tidemend, mirror (Tidecaller) · pike, crush, shieldwall (Heartguard) · siphon, unmask, knife, veil (Cutpurse).

The battle logic lives in `battle.html`. The card list (`const C`) and the party and enemy roster (`const ROSTER`) are near the top of the script. Those are the easiest places to tweak numbers. As the game grows, card data will move into separate JSON files.

## Versions

| Version | Notes |
| --- | --- |
| v0.7 | Act 1 map as the start screen (painted portrait and landscape charts, wax-seal stops, one live battle node, camp node), battle moved to battle.html with links back to the map, camp wireframe with Maren's skill tree and deck builder |
| v0.6 | Updated card art and card back; card text normalized (Crimson Text, one title size, one rules size, high-contrast titles); ally targeting highlights only the front party member and the name tiles |
| v0.5 | Stage layout (layout option B), single-line header, HUD with portrait turn order and chain button, sprite scale correction, collapsible How to play / Battle log panel, tap-twice for reactions and untargeted items |
| v0.4 | First art pass (cards, ultimates, card back, sprites); grade moved to a compact box in the top right |
| v0.3 | Chain tracker (starter, links, bonus ladder, who must play), live grade panel with what drops it, played/passed marks on the initiative bar |
| v0.2 | Faster tempo (pool starts at 4, quicker enemy turns, trimmed HP), party chains, Shocked and Rooted, amplifiers, ultimates, third guard |
| v0.1 | First playable battle prototype |
