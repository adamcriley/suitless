# Suitless on itch.io: page draft and settings

Draft for Adam to edit, then paste into the itch.io project page. Part 1 is what players read; part 2 is the settings to pick on itch's "Edit game" screen.

---

## Part 1: the page text

**Title:** Suitless

**Short description** (the one line under the title in itch's lists, 100 characters at most):
> A story-driven deck-building card RPG. The four courts cast you out. Now stop the Joker.

**Description:**

> The courts have cast you out. The Joker is reshuffling the realm.
>
> You wake in a ditch with a sword and a blank card. Nobody will say your name, and when you try to write it, the ink burns off the page. You are the **Suitless**, thrown into the Discard by the four suit courts, and a cult that serves the Joker seems to know exactly who you are.
>
> **Suitless** is a turn-based, story-driven deck-building RPG for your browser, made for phones first.
>
> - **Lead a party of three**, each with their own deck, sharing one pool of energy each round.
> - **Build chains.** Every card played in a row makes the next one hit harder, and fills a shared meter for your ultimate. Lose the chain and you lose the bonus.
> - **Play the elements.** Soak an enemy, then shock them. Root them, then set them on fire. Set face-down cards that spring when you're attacked.
> - **Four courts, a hundred stages**, eight dungeons with their own bosses and boons, and a finale with three endings. The third has to be earned.
> - **A story told on the battlefield**, with a journal that fills in as you learn who you used to be. The suit you pick at the start turns out to matter.
> - **Skill trees, foil cards, outfits, a daily challenge**, and grades from S to D on every win.
>
> **Saves:** your progress is kept in this browser. Pick a save name and PIN when you make a character and you can carry on from another phone or computer.
>
> **Privacy:** after each fight the game sends a short result (stage, party, win or loss, no names) to help me balance it, plus a note if something crashes. You can turn this off in the ⋯ menu on the map.
>
> **How it was made:** I designed Suitless, wrote and directed its story, balanced it, and playtested it with friends. The code was written with an AI coding assistant (Claude Code), and the art, music and sound effects were generated with an AI tool (Ludo) and chosen by me, piece by piece. I wrote about how that worked in my devlog: https://adamcriley.github.io/devlog/suitless/ai.html
>
> Free, no ads, no purchases. Made by Adam Riley.
> If you enjoy it, you can buy me a coffee: https://buymeacoffee.com/adamcriley

**Screenshots** (itch shows 3 to 5 beside the description; phone screenshots work well):
1. A battle (the hand, the chain, three heroes against a boss)
2. A story scene on the battlefield
3. The world map
4. A court road
5. The camp journal or skill tree

**Cover image:** `itch/cover.png` (Adam picked the fan of cards, 22 December 2026): the logo over the Pale Deuce's hall with five cards fanned, one per suit. 1260 × 1000, twice itch's 630 × 500, so it stays sharp. Remake it with `node tools/cover.mjs` (card ids can be passed: `node tools/cover.mjs coupdegrace,stolenheart,wildcard,heist,timber`).

**Clip:** `itch/clip.gif` (2 MB, 10 seconds, silent): Maren soaks the Pale Deuce, the Suitless's lightning takes the chain to ×5 and fills the meter, and Ash's Inferno lands with the flash and shake. Put it first in the screenshots and near the top of the description. Remake it with a local server running and `node tools/clip.mjs` (`--still` saves a few PNGs to check the staging); it needs `npm i -D gifenc jpeg-js` once.

---

## Part 2: settings on itch's "Edit game" screen

- **Kind of project:** HTML
- **Uploads:** `itch/suitless-itch.zip` (made by `node tools/itch.mjs`). Tick **This file will be played in the browser**.
- **Embed options:**
  - Viewport: 480 × 854 (a phone shape)
  - **Mobile friendly:** on, orientation **portrait**
  - **Fullscreen button:** on
  - **Automatically start on page load:** off (players tap to start, which also lets the music play)
  - **Enable scrollbars:** off
- **Release status:** In development until 1.0, then Released
- **Pricing:** No payments
- **Genre:** Card Game. **Tags:** deck-building, card game, rpg, turn-based, fantasy, story-rich, singleplayer, mobile, browser
- **AI generation disclosure:** yes, AI is used for **graphics**, **sound** and **code** (add **text** too if you count the drafts you rewrote)
- **Community:** comments on
- **Visibility:** **Draft** while testing (only you can see it). Use **Restricted** with a secret link for friends who test it. **Public** on launch day, then submit to the festival.
