# Suitless

A single-player, story-driven deck-building card RPG for the browser, made by Adam to share with friends (not commercial). Dark high fantasy tied to playing-card suits: the player is the Suitless, cast out by the four courts, fighting the Joker's cult. Turn-based party battles (hero + up to 2 companions, each with their own deck) in the spirit of the early-2000s Naruto CCG, Yu-Gi-Oh, MTG and Baten Kaitos.

Adam is new to coding and learning as the build goes: explain changes in plain words, keep code readable, and make design decisions with him rather than for him. He prefers one question at a time, with options and a recommendation.

## Version
The game is **v0.8** and stays labelled v0.8 until Adam says to change it. He'll push it to friends as one big update. Don't bump version labels on your own.

## Files
Game files sit at the repo root next to the docs (GitHub Pages serves them at `<user>.github.io/<repo>/`).
- `index.html`: title screen, character creation (boy/girl, name, starting suit), the Discard starter-zone map (20 stages in 4 legs of 5).
- `battle.html`: the battle screen. `battle.html#stage-N` runs stage N from the save; no hash runs the old Court of Hearts beta fight.
- `camp.html`: party picker, Cards tab (collection catalog + deck drawer, card pop-up, combo hints, recommended build, saved decks, sort/filter), Shop tab (cards, packs, shards), Skills tab (planned trees, locked until stage 20).
- `data.js`: shared data and logic for all pages: cards (name, suit, type, cost, rarity, text, art), suits, companions, enemies, stages, rewards (drops, shards, shop, packs), save/load, and `cardFace()`, which prints cost, type icon, name and text onto the framed card art.
- `hearts.html`, `camp-beta.html`: leftovers from the v0.7 beta. The title-screen button to them is commented out in index.html for v0.8; they go when the Court of Hearts is built (see HANDOFF.md).
- `art/`: game-ready WebP art. `art/cards/<id>.webp` are framed illustrations with no text. The art pipeline folder makes these; don't hand-edit them.
- `logo.webp`: title logo.
- `fonts/`: the card fonts (Cinzel, Crimson Text) bundled locally, loaded by `fonts/fonts.css`, so the game works offline.
- `tools/sim.mjs`: balance bot (see Testing).
- `bugs/`: screenshots for bug entries, named by id (`bugs/B-012.png`).
- `BUGS.md` (repo root): the bug log. `HANDOFF.md`: where the project stands and what's decided.
- `README.md`: the public page friends see on GitHub.
- `suitless-art-gen/`: the art-generation folder (with `manifest.csv`) and its own `CLAUDE.md` for Ludo generation. It's in `.gitignore` and stays local; copy finished WebPs into `art/`.

## How things fit
- Plain HTML, CSS and JavaScript. No build step, no framework. Each page loads `data.js` with a `<script>` tag.
- **Cards live in two places:** `data.js` `CARDS` holds what players see (text, rarity, art). `battle.html` `C` holds battle mechanics (dmg, el, ap, bonus, rx, aoe…) with the same ids. Adding or changing a card means updating both and keeping the text identical. `ULT` in battle.html holds ultimates.
- **Save:** `localStorage` key `suitless.save`, `ver: 1`. `load()` runs `fix()` to fill fields older saves lack. Never break existing saves: add fields through `fix()`, and bump `VER` with a migration only if a change can't be patched.
- **Rewards:** `winRewards()` in data.js: the stage's first-clear card, a random drop weighted by grade (`ODDS`), Card Shards, a pack on first clear of elite/boss stages. The shop restocks when `cleared` changes.
- **Statuses:** Soaked (water), Burning (fire), Rooted (earth), Shocked (lightning), Marked (physical). Amplifiers: lightning on Soaked = Conducted; fire on Rooted = Wildfire. Rooted and Shocked cancel each other, as do Soaked and Burning.
- **Keywords:** `KEYWORDS` in data.js holds the definitions players see when they tap a gold word in a zoomed card (camp pop-up, battle reward zoom). Change a status or reaction rule in battle.html and its definition there, and the Rules panel in battle.html, together.
- **Card text wording:** self reactions start "When attacked:", party-wide reactions "If enemy attacks:". Keep rules text to two lines on the card face (the suit symbols sit under a third line).
- **Layout:** phone first (test at 390px wide), 44px touch targets, dark felt theme, gold for what's live or chosen.

## Testing
- Run a local server from the repo root: `npx serve -l 8765 .` (or the VS Code "Live Server" extension on `index.html`), then open http://localhost:8765.
- The bot needs Playwright once: `npm i -D playwright` then `npx playwright install chromium` (node_modules and package files are git-ignored). A server keeps saves and paths behaving like the hosted game.
- After any battle or balance change, run the bot for at least two suits: `node tools/sim.mjs H 10 1-20` and `node tools/sim.mjs S 10 1-20`. Current baseline: stages 5–20 win 75–100%, solo stages 1–4 win 40–85% (the bot plays without combos, so real players do better). Report the before/after numbers.
- Check every changed screen at 390px wide and on a laptop width.
- `window.SLB` in battle.html exposes battle state for the bot; `window.SLFAST = true` skips animation delays.

## Bug log workflow
- Read `BUGS.md` at the start of a bug-fixing session. Adam may ask for a batch, e.g. "fix the P2 UI bugs".
- One commit per bug where practical, message starting with the id: `B-014: centre card text on Spades Epic frames`.
- After fixing, move the entry to **Fixed** with the commit and a one-line note, and update "Next number" when adding bugs.
- If you notice a bug while working on something else, add it to `BUGS.md` rather than fixing it silently.
- Adam pushes with GitHub Desktop. Don't push for him unless he asks.
