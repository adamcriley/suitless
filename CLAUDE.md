# Suitless

A single-player, story-driven deck-building card RPG for the browser, made by Adam to share with friends (not commercial). Dark high fantasy tied to playing-card suits: the player is the Suitless, cast out by the four courts, fighting the Joker's cult. Turn-based party battles (hero + up to 2 companions, each with their own deck) in the spirit of the early-2000s Naruto CCG, Yu-Gi-Oh, MTG and Baten Kaitos.

Adam is new to coding and learning as the build goes: explain changes in plain words, keep code readable, and make design decisions with him rather than for him. He prefers one question at a time, with options and a recommendation.

## Version
The game is **v0.8** and stays labelled v0.8 until Adam says to change it. He'll push it to friends as one big update. Don't bump version labels on your own.

## Files
Game files sit at the repo root next to the docs (GitHub Pages serves them at `<user>.github.io/<repo>/`).
- `index.html`: title screen, character creation (boy/girl, name, starting suit), the Discard map: one long painted road (`art/map/discard.webp`, 768×4198) with a seal per stage, four Market seals and a camp button that stays in the corner. Tapping an open seal walks the party there and opens the battle info beside it. Positions are the `BENDS`, `SPOTS`, `MARKETS` and `LEGNAME` lists, in map pixels.
- `shop.html`: the market (cards, packs). Reached by walking to a Market seal on the map.
- `battle.html`: the battle screen. `battle.html#stage-N` runs stage N from the save; no hash runs the old Court of Hearts beta fight.
- `camp.html`: party picker, Cards tab (three sections: in the deck, available, not found yet; adding a card opens a "take one out?" strip, `UI.swap`; deck drawer, card pop-up, combo hints, recommended build, saved decks, sort/filter), Skills tab (planned trees, locked until stage 20).
- `data.js`: shared data and logic for all pages: cards (name, suit, type, cost, rarity, text, art), suits, companions, enemies, stages, rewards (drops, shards, shop, packs), save/load, and `cardFace()`, which prints cost, type icon, name and text onto the framed card art.
- `hearts.html`, `camp-beta.html`: leftovers from the v0.7 beta. The title-screen button to them is commented out in index.html for v0.8; they go when the Court of Hearts is built (see HANDOFF.md).
- `art/`: game-ready WebP art. `art/cards/<id>.webp` are framed illustrations with no text. The art pipeline folder makes these; don't hand-edit them.
- `logo.webp`: title logo.
- `fonts/`: the card fonts (Cinzel, Crimson Text) bundled locally, loaded by `fonts/fonts.css`, so the game works offline.
- `tools/playtest.mjs` (+ `tools/playtest/`): headless playtester that plays thousands of fights and reports issues (see Testing).
- `tools/stats.mjs`: reads the play stats files friends send (put them in `playerdata/`, git-ignored) and writes `reports/players.md`: first-try wins, tries, grades, parties, cards and what beats people. Prefer this over the playtester's guesses when there are enough real fights.
- `tools/sim.mjs`: the older balance bot, which plays in a real browser (see Testing).
- `bugs/`: screenshots for bug entries, named by id (`bugs/B-012.png`).
- `BUGS.md` (repo root): the bug log. `HANDOFF.md`: where the project stands and what's decided.
- `README.md`: the public page friends see on GitHub.
- `suitless-art-gen/`: the art-generation folder (with `manifest.csv`) and its own `CLAUDE.md` for Ludo generation. It's in `.gitignore` and stays local; copy finished WebPs into `art/`.

## How things fit
- Plain HTML, CSS and JavaScript. No build step, no framework. Each page loads `data.js` with a `<script>` tag.
- **Cards live in two places:** `data.js` `CARDS` holds what players see (text, rarity, art). `battle.html` `C` holds battle mechanics (dmg, el, ap, bonus, rx, aoe…) with the same ids. Adding or changing a card means updating both and keeping the text identical. `ULT` in battle.html holds ultimates.
- **Save:** `localStorage` key `suitless.save`, `ver: 1`. `load()` runs `fix()` to fill fields older saves lack. `at` is where the party stands on the map (a stage index or `m0`–`m3` for a market) and `lit` is how far the road has lit up. Never break existing saves: add fields through `fix()`, and bump `VER` with a migration only if a change can't be patched.
- **Rewards:** `winRewards()` in data.js: the stage's first-clear card, a random drop weighted by grade (`ODDS`), Card Shards, a pack on first clear of elite/boss stages. The shop (`stock()`) holds 8 cards, one in the suit of each recruited companion and the rest for the hero, and restocks when `cleared` changes.
- **Enemy plans:** from stage `WILY` (6) enemies use their `late` deck (shock, root, steal energy, break set cards, cut the chain) and `foeWorth()` in battle.html aims those at whoever must keep the chain going. `cut` on an enemy card or reaction shortens the party's chain.
- **Enemy cards on screen:** `runAI` shows each card with `showPlay()` and what it did (`changes()`); "Last cards" looks back over `S.recap`. Reactions are only ever shown as a card back until they trigger. A new kind of effect should show up in `changes()`.
- **Difficulty:** `TOUGH` (enemy HP multiplier) and `FIERCE` (extra damage per enemy hit) in data.js hold one number per Discard stage. Tune fights there, not in the card numbers.
- **Grades:** `GRADING` in data.js holds, per stage, the free rounds and the damage per point lost. S is meant to be normal early and a chase later (about 1 win in 4 or 5 from stage 14 on). Retune it whenever fights get harder. The save keeps the best grade per stage (`best`, filled in from the play log for older saves; `noteBest()`), shown on map seals (S seals gold with a halo and glint). `sNeeds(i)` in data.js says what an S asks for, and must match `scoreNow()` in battle.html if the score formula changes. The results screen shows "New best!" and how close the next grade was (`nearMiss()`).
- **Play stats:** `fightStart/fightSave/fightEnd` in data.js note every Discard fight in `localStorage` key `suitless.log` (separate from the save, kept when the save is deleted, no names). Each finished fight is also sent to Adam's private Google Sheet (`SEND_URL` in data.js; the sheet's script is `tools/sheet/fights-sheet.gs`). Players are told on the creation screen (existing players get a one-time notice) and can turn it off in the map ⋯ menu (`suitless.send`). A fight only counts as sent when the sheet answers "ok"; unsent fights wait on the phone and the sheet ignores repeats. Nothing is sent from localhost or 127.0.0.1 (Live Server), so test fights stay out of the sheet. "Share play stats" stays as a backup. For reports, download the sheet as CSV into `playerdata/`. A balance code is stamped on each fight and changes by itself when cards, enemies or difficulty change.
- **Companion order:** `recruitOrder` sets it by suit; `recruitAt(s, k)` is who joins next in a given save. Use `recruitAt` in pages, so older saves keep the companions they've already met.
- **Card design:** no card may be a straight upgrade of another in the Discard; Rares and up bring a new trick. The playtester flags breaches. (Court cards may include upgrades later.)
- **Statuses:** Soaked (water), Burning (fire), Rooted (earth), Shocked (lightning), Marked (physical). Amplifiers: lightning on Soaked = Conducted; fire on Rooted = Wildfire. Rooted and Shocked cancel each other, as do Soaked and Burning. Every status is listed once in `STATUS` in battle.html (name, tag text, time left, `good:true` for helpful ones); the tile tags and the pop-up you get by tapping a party tile or an enemy both read it (an enemy's set card stays secret). A new status needs a line there, its effect in the battle code and a `KEYWORDS` entry.
- **Keywords:** `KEYWORDS` in data.js holds the definitions players see when they tap a gold word in a zoomed card (camp pop-up, battle reward zoom). Change a status or reaction rule in battle.html and its definition there, and the Rules panel in battle.html, together.
- **Card text wording:** self reactions start "When attacked:", party-wide reactions "If enemy attacks:". Keep rules text to two lines on the card face (the suit symbols sit under a third line).
- **Hand taps:** tapping a card only picks it up. Reactions, no-target cards and ultimates act only through the Set / Play / Use button above the raised card (`#actBtn`), so a double tap can't set or fire anything. A tap on the raised card where a card to its right normally shows goes to that card.
- **Layout:** phone first (test at 390px wide), 44px touch targets, dark felt theme, gold for what's live or chosen.

## Testing
- Run a local server from the repo root: `npx serve -l 8765 .` (or the VS Code "Live Server" extension on `index.html`), then open http://localhost:8765.
- **Headless playtester:** `node tools/playtest.mjs` (about 3 minutes; `--quick` about 45 seconds). No server, no installs: it runs the real `data.js`, `battle.html` and `camp.html` code in Node. It writes `reports/playtest.md` (git-ignored) with crashes, stuck fights, rule slips, card text that disagrees with the battle, win rates per stage and suit for three players (casual, steady, careful; steady is the best guess at a friend, so the limits are judged on it), full 20-stage campaigns, card power, and cards that make another card pointless. Any problem comes with a `--replay` command that prints that exact fight. Options are listed at the top of the file; the limits for what counts as a problem are in `LIMITS`.
- It can't see layout, art, taps or animation, so still check changed screens in a browser. If it stops with "Tester setup: expected to find…", a line it hooks into was moved: update `tools/playtest/engine.mjs`. A new card mechanic needs a line in `bots.mjs` (so the careful player understands it) and `audit.mjs` (so it's compared fairly).
- The browser bot (`tools/sim.mjs`) needs Playwright once: `npm i -D playwright` then `npx playwright install chromium` (node_modules and package files are git-ignored). A server keeps saves and paths behaving like the hosted game.
- After any battle or balance change, run `node tools/playtest.mjs` before and after and report both sets of numbers. Baseline (11 December 2026, after stages 14–19 were made tougher; full campaigns where the deck grows; first-try wins for the steady player): stages 1–5 80–100%, 6–10 49–65%, 11–13 48–59%, 14–19 35–46%, the Pale Deuce 26–38% across runs (about 3.5 tries; 2.3 for the careful player). Expect about ±10 points of luck between runs. Replays are intended. The browser bot (`node tools/sim.mjs H 10 1-20`) is only needed to double-check something in a real page.
- Check every changed screen at 390px wide and on a laptop width.
- `window.SLB` in battle.html exposes battle state for the bot; `window.SLFAST = true` skips animation delays.

## Bug log workflow
- Read `BUGS.md` at the start of a bug-fixing session. Adam may ask for a batch, e.g. "fix the P2 UI bugs".
- One commit per bug where practical, message starting with the id: `B-014: centre card text on Spades Epic frames`.
- After fixing, move the entry to **Fixed** with the commit and a one-line note, and update "Next number" when adding bugs.
- If you notice a bug while working on something else, add it to `BUGS.md` rather than fixing it silently.
- Adam pushes with GitHub Desktop. Don't push for him unless he asks.
