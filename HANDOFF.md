# Suitless: handoff (9 December 2026)

Game development moved from a claude.ai chat prototype into this repo. From here, this repo is the source of truth. The full design lives in the planning doc "Suitless — Starter Zone and Progression Plan" on claude.ai (export it here as Markdown if you want it versioned).

## What's built (v0.8)
- **Character creation:** boy or girl, name, starting suit. The suit sets 5 of 12 starting cards and the order companions join (your amplifier suit first, your own suit last). The hero stays the Suitless; the suit is an affinity.
- **The Discard (starter zone):** 20 stages in 4 legs: Ditchwater Road, Mirefen, Cinderwood, the Joker's Toll. Companions join at stages 5, 10, 15, 20; on a recruit stage the new companion fights as a guest. Elite at 10 (the Crossroads Warden), boss at 20 (the Pale Deuce). Boss/elite fights end when the boss falls.
- **Companions:** Maren (Hearts Cleric), Ash (Diamonds Sorcerer), Brannoc (Clubs Fighter), Vesper (Spades Rogue). Each has a 12-card starter deck and an ultimate.
- **Battles:** all 20 stages playable with the saved party and decks; backdrops per leg; status icons; victory screen with tap-to-zoom rewards.
- **Rewards:** first-clear card, a random drop weighted by grade (S 55/33/10/2 … D 95/5/0/0), Card Shards (10 at S down to 5 at D; elites ×2, bosses ×3), a pack on first clear of the Warden and the Deuce, a pity rule after 7 Common drops in a row.
- **Camp:** party picker; Cards tab in three sections (in the deck, available, not found yet with where to get them), a quick swap strip after adding a card, deck drawer, card pop-up with Add/Remove/Destroy and tap-a-keyword definitions (also in the battle reward zoom), New badges, combo hints, recommended build, 3 saved decks per character, sort and filters; destroying spares for shards; Skills tab showing the planned trees.
- **Art:** all 68 cards and all 5 ultimates as framed illustrations with text printed by the game; sprites, portraits, map panels, backgrounds, seals, emblems, status icons.

## Decided (from the planning doc)
- Deck rules: hero uses Suitless + their suit; companions use their suit + Suitless. 10–20 cards, max 3 copies, max 2 Legendaries. Copies are shared across decks.
- Maps (11 December 2026): the Discard is one long scrolling road with seals, in the dark, gritty look of the v0.7 Hearts map (built). Tapping an open seal travels there with no confirmation. The shop is a place on the road (one market per leg, same stock: 8 cards, one for each companion who has joined and the rest for the hero; each market opens when you beat the stage before it). Court markets will focus on that court's suit and camp is a button that is always on screen. The road ends at the toll gate. Past the gate is a world map where players pick any of the four courts and conquer them in any order.
- Cards (11 December 2026): every card in the Discard does something no other card does; Rares and up bring a new trick, not a bigger number (33 cards reworked, built). Straight upgrades may arrive with the courts, which will ramp up enough to need them.
- Difficulty (11 December 2026): fights are tuned so a steady player loses some and replays stages, mostly from stage 14 on; the Pale Deuce should take about 2 to 3 tries. Diamonds heroes meet Vesper second, because Maren's water puts out their fire.
- Harder fights (11 December 2026, Adam's choice): from stage 6 enemies disrupt the plan (shock, root, energy theft, breaking set cards, cutting the chain) instead of only having bigger numbers. Enemy cards are shown as they are played.
- Grades and play stats (11 December 2026): grading tightens from stage 5 on, so S ranks become a chase. Adam cleared the whole Discard as Diamonds, found it too easy, and wants it harder; losing the chain to Spades enemies was the part that felt good. Real play data: each finished fight is sent automatically to a private Google Sheet Adam owns (no names, can be turned off in the map menu); `tools/stats.mjs` reads the sheet's CSV download from `playerdata/`. Sending starts once Adam sets up the sheet and its web-app address goes into `SEND_URL` in data.js.
- Grade chase (11 December 2026): a playtester replayed stage 9 to turn a B into an A, so best grades now show on the map seals (S seals turn gold), the stage info says what an S needs, and the results screen shows "New best!" and how close the next grade was. Rewards for grades (shard bonus for a first S, badges for an all-S area) were discussed and left for later.
- Battle screen (12 December 2026): reworked for older eyes and easier tapping (built). The party stands in the battle scene facing the enemies, with labels that carry turn numbers matching the turn order bar, HP and status icons. The picked card shows large with its cost and the Set / Play / Use and Discard buttons; the hand is one row of six; Battle log and End turn sit at the bottom, How to play is in the ☰ menu. Status icons are now bold symbols on coloured discs drawn in code (flame, droplet, bolt, roots, crosshair), with a set card shown in the label's corner; Adam may rework them after playing with them.
- Courts: 20 stages + 2 dungeons each. Jack at stage 7, second companion at 10, Queen at 14, King at 20. First dungeon opens after the Jack (built around that court's second companion's cards); second after the Queen (repeatable farm with Legendary drops).
- Second companions: Lark (Hearts Bard), Tamsin (Diamonds Artificer), Rowan (Clubs Druid), Morrow (Spades Warlock). Names are placeholders.
- Skills unlock after the Pale Deuce: 3 branches of 3 nodes + a capstone choosing the ultimate (the Suitless gets 3 ultimate options).

## Still open
- Adam to confirm the defaults listed in the planning doc's "Decisions for Adam".
- Skill trees (planned, not built).
- The Court of Hearts as a full zone (20 stages + 2 dungeons), replacing the v0.7 beta pages. Adam wants more phone playtesting of the Discard first. For v0.8 the beta button on the title screen is commented out in index.html; `hearts.html` and `camp-beta.html` are kept until the zone replaces them (was bug B-005).
- Dungeons, second companions, the other three courts, the Joker finale.

## Playtesting
Adam is playtesting v0.8 and logging issues in `BUGS.md`. Fix in batches by priority.
