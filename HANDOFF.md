# Suitless: handoff (updated 13 December 2026)

Game development moved from a claude.ai chat prototype into this repo. From here, this repo is the source of truth. The full design lives in the planning doc "Suitless — Starter Zone and Progression Plan" on claude.ai (export it here as Markdown if you want it versioned).

## Where things stand (13 December 2026): v0.8 frozen, v0.9 next
- **v0.8 is finished and frozen.** The last pieces were the battle-screen rework, enemy skills (Fierce), the story scenes and Journal, and B-033. Adam committed it and will push it to friends as one update. Fixes to v0.8 come from friends' bug reports in `BUGS.md`. The label stays v0.8 until Adam says otherwise.
- **v0.9 = the courts.** Each court is a zone (20 stages + 2 dungeons) with its own small story arc (STORY.md, "The courts"), building toward the Joker finale in 1.0. 1.0 = the finale plus polish.
- **Start a new session by reading** this file, `STORY.md` and `BUGS.md`. Then settle the v0.9 decisions below with Adam, one question at a time, with options and a recommendation.
- **v0.9 decisions to make first** (suggested order):
  1. The order of the courts: fixed, or the player picks from a world map past the toll gate (the plan says the player picks). Also, how the story handles "your own court" coming first, last or anywhere.
  2. The first court to build. The Court of Hearts is the obvious one, since it replaces the v0.7 beta pages (`hearts.html`, `camp-beta.html`).
  3. What a court brings: the Jack/Queen/King bosses, the second companion (Lark, Tamsin, Rowan, Morrow, placeholder names), per-enemy skills (shown like Fierce), new cards (straight upgrades are allowed in the courts), the court market, and the two dungeons.
  4. Skill trees: the plan opens them after the Pale Deuce. The Skills tab in camp shows the planned trees and is locked until stage 20. Party skills show as green chips in the hit sums.
  5. Story questions still open: is the Joker a villain or right about the courts; is the ending one choice or shaped by how much you found. Needed before the court arcs are written.
- **Art:** new courts need sprites, portraits, backdrops, a map and card art from the art pipeline (`suitless-art-gen/`, local only). Ludo credit spends need Adam's OK each time.


- **Character creation:** boy or girl, name, starting suit. The suit sets 5 of 12 starting cards and the order companions join (your amplifier suit first, your own suit last). The hero stays the Suitless; the suit is an affinity.
- **The Discard (starter zone):** 20 stages in 4 legs: Ditchwater Road, Mirefen, Cinderwood, the Joker's Toll. Companions join at stages 5, 10, 15, 20; on a recruit stage the new companion fights as a guest. Elite at 10 (the Crossroads Warden), boss at 20 (the Pale Deuce). Boss/elite fights end when the boss falls.
- **Companions:** Maren (Hearts Cleric), Ash (Diamonds Sorcerer), Brannoc (Clubs Fighter), Vesper (Spades Rogue). Each has a 12-card starter deck and an ultimate.
- **Battles:** all 20 stages playable with the saved party and decks; backdrops per leg; status icons; victory screen with tap-to-zoom rewards.
- **Rewards:** first-clear card, a random drop weighted by grade (S 55/33/10/2 … D 95/5/0/0), Card Shards (10 at S down to 5 at D; elites ×2, bosses ×3), a pack on first clear of the Warden and the Deuce, a pity rule after 7 Common drops in a row.
- **Camp:** party picker; Cards tab in three sections (in the deck, available, not found yet with where to get them), a quick swap strip after adding a card, deck drawer, card pop-up with Add/Remove/Destroy and tap-a-keyword definitions (also in the battle reward zoom), New badges, combo hints, recommended build, 3 saved decks per character, sort and filters; destroying spares for shards; Skills tab showing the planned trees.
- **Story:** the forgotten champion (STORY.md), told in scenes that play in the battle itself (before the fight, or after the final blow and before the results) and a Journal tab at camp that collects what you've learned and replays scenes. v0.8 covers the opening, each companion joining, the Warden's scratched coin, the pilgrim on Cult Road, and the Pale Deuce's "…Ace." ending. Scripts and journal entries are in `story.js`.
- **Art:** all 68 cards and all 5 ultimates as framed illustrations with text printed by the game; sprites, portraits, map panels, backgrounds, seals, emblems, status icons.

## Decided (from the planning doc)
- Deck rules: hero uses Suitless + their suit; companions use their suit + Suitless. 10–20 cards, max 3 copies, max 2 Legendaries. Copies are shared across decks.
- Maps (11 December 2026): the Discard is one long scrolling road with seals, in the dark, gritty look of the v0.7 Hearts map (built). Tapping an open seal travels there with no confirmation. The shop is a place on the road (one market per leg, same stock: 8 cards, one for each companion who has joined and the rest for the hero; each market opens when you beat the stage before it). Court markets will focus on that court's suit and camp is a button that is always on screen. The road ends at the toll gate. Past the gate is a world map where players pick any of the four courts and conquer them in any order.
- Cards (11 December 2026): every card in the Discard does something no other card does; Rares and up bring a new trick, not a bigger number (33 cards reworked, built). Straight upgrades may arrive with the courts, which will ramp up enough to need them.
- Difficulty (11 December 2026): fights are tuned so a steady player loses some and replays stages, mostly from stage 14 on; the Pale Deuce should take about 2 to 3 tries. Diamonds heroes meet Vesper second, because Maren's water puts out their fire.
- Harder fights (11 December 2026, Adam's choice): from stage 6 enemies disrupt the plan (shock, root, energy theft, breaking set cards, cutting the chain) instead of only having bigger numbers. Enemy cards are shown as they are played.
- Grades and play stats (11 December 2026): grading tightens from stage 5 on, so S ranks become a chase. Adam cleared the whole Discard as Diamonds, found it too easy, and wants it harder; losing the chain to Spades enemies was the part that felt good. Real play data: each finished fight is sent automatically to a private Google Sheet Adam owns (no names, can be turned off in the map menu); `tools/stats.mjs` reads the sheet's CSV download from `playerdata/`. Sending starts once Adam sets up the sheet and its web-app address goes into `SEND_URL` in data.js.
- Grade chase (11 December 2026): a playtester replayed stage 9 to turn a B into an A, so best grades now show on the map seals (S seals turn gold), the stage info says what an S needs, and the results screen shows "New best!" and how close the next grade was. Rewards for grades (shard bonus for a first S, badges for an all-S area) were discussed and left for later.
- Battle screen (12 December 2026): reworked for older eyes and easier tapping (built). The party stands in the battle scene facing the enemies, with labels that carry turn numbers matching the turn order bar, HP and status icons. The picked card shows large with its cost and the Set / Play / Use and Discard buttons; the hand is one row of six; Battle log and End turn sit at the bottom, How to play is in the ☰ menu. Status icons are now bold symbols on coloured discs drawn in code (flame, droplet, bolt, roots, crosshair), with a set card shown in the label's corner; Adam may rework them after playing with them. Enemy cards play in the card panel, set cards that trigger get their own beat with a card burst, every HP change floats up in the scene, and the panel shows the sum behind each hit.
- Courts: 20 stages + 2 dungeons each. Jack at stage 7, second companion at 10, Queen at 14, King at 20. First dungeon opens after the Jack (built around that court's second companion's cards); second after the Queen (repeatable farm with Legendary drops).
- Second companions: Lark (Hearts Bard), Tamsin (Diamonds Artificer), Rowan (Clubs Druid), Morrow (Spades Warlock). Names are placeholders.
- Skills unlock after the Pale Deuce: 3 branches of 3 nodes + a capstone choosing the ultimate (the Suitless gets 3 ultimate options).

## Still open
- Adam to confirm the defaults listed in the planning doc's "Decisions for Adam".
- Skill trees (planned, not built).
- Skills and how they show (13 December 2026): Fierce (the +1/+2 enemy damage from `FIERCE`) is now shown as an enemy skill: a red chip in the hit sums, in the enemy pop-up and in the map's stage info (built). Still to do: per-enemy skills in the courts, and the party's skill-tree skills shown the same way in green.
- Story questions still open (STORY.md): is the Joker a villain or right about the courts; is the ending one choice or shaped by how much truth you found. Both can wait for v0.9.
- The Court of Hearts as a full zone (20 stages + 2 dungeons), replacing the v0.7 beta pages. Adam wants more phone playtesting of the Discard first. For v0.8 the beta button on the title screen is commented out in index.html; `hearts.html` and `camp-beta.html` are kept until the zone replaces them (was bug B-005).
- Dungeons, second companions, the other three courts, the Joker finale.

## Playtesting
Adam is playtesting v0.8 and logging issues in `BUGS.md`. Fix in batches by priority.
