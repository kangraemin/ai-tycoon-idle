# AI Tycoon Idle

An idle game about being an AI developer: tap a code editor to write code, turn that code into computing power, collect AI models that keep coding while you are away, and job-hop from a tiny startup to founding your own company.

**[Play in the browser](https://kangraemin.github.io/ai-tycoon-idle/)** · [itch.io page](https://ramang.itch.io/ai-tycoon)

> **한국어 요약** — AI 개발자가 되어 코드를 두드리고, 모은 코드로 모델을 늘려 회사를 키우는 방치형 게임입니다.
> 프레임워크 없이 순수 JavaScript로 만들었고, 브라우저에서 바로 할 수 있습니다.
> 게임 화면은 영어입니다.

## How a run goes

1. **Write.** Tap the editor. Python or JavaScript appears a few characters at a time, with a keystroke sound for each tap.
2. **Compile.** `agent.py` turns your code into Compute, which buys upgrades. `train.js` turns it into Papers, which buy research.
3. **Research.** Ten Papers roll one of 10 models, from Chatbot to Super Intelligence. Models write code on their own.
4. **Fuse.** Two different models can merge into a stronger one (7 recipes). Duplicates merge into a level-up.
5. **Change jobs.** With enough reputation you move to the next of 8 career stages. Code, Compute, models and upgrades reset; the production multiplier goes up for good, from 1x to 50x.

Around that loop there are 13 upgrades, 5 kinds of timed coding challenge graded S to F, 12 random events, 22 achievements, a daily bonus and a 10-step tutorial.

## Worth a look in the code

**The jokes are the mechanics.** A research roll has a 5% chance to "hallucinate": you get nonsense, and your Papers back. The upgrades are named after real AI ideas and do something that fits: Quantization makes upgrades cheaper, RAG makes each compile richer, Memory extends how long you can be away.
→ [`js/research.js`](js/research.js), [`js/upgrade.js`](js/upgrade.js)

**Randomness that spares beginners.** The first research roll can never be a common model or a hallucination. Events that stop production are re-rolled until you have compiled 15 times.
→ [`js/research.js`](js/research.js), [`js/events.js`](js/events.js)

**How you play triggers bonuses.** Twenty taps without a three-second pause start "Flow State" (3x code for 20 seconds), with a meter that fills as you go. Five compiles, each within a minute of the last, start "Hot Deploy" (2x compile for 30 seconds).
→ [`js/events.js`](js/events.js)

**Sound effects without sound files.** Key clicks, level-ups and fusions are built at play time from oscillators and filtered noise through the Web Audio API. Tap pitch varies so that fast typing does not sound like one repeated sample. Only the two background tracks are audio files.
→ [`js/sound.js`](js/sound.js)

**A game improved by an AI loop, with the diary left in.** In April 2026 a shell script ran Claude repeatedly on this repository. Each round was told to compare three signals (analytics, a fresh read of the code, and an actual playtest in a browser), then pick a change, implement it and deploy it. The repository keeps 29 rounds, 24 of them marked as deployed, with their notes and playtest screenshots.
→ [log](.claude/ralph-x-runs/ai-tycoon-weekly/log.md), [iterations](.claude/ralph-x-runs/ai-tycoon-weekly/iterations)

## Run it

The web version has no build step. Open `index.html`, or serve the folder:

```bash
git clone https://github.com/kangraemin/ai-tycoon-idle.git
cd ai-tycoon-idle
python3 -m http.server 8000   # then open http://localhost:8000
```

Desktop window (Electron):

```bash
npm install
npm start
```

Android and iOS projects (Capacitor, which wraps the web page in a native app):

```bash
npm install
npm run build:web             # copies the game into www/
npx cap sync
npx cap open android          # or: npx cap open ios
```

Release builds go through [`fastlane/Fastfile`](fastlane/Fastfile) and need your own signing keys. The variable names are in [`.env.example`](.env.example).

## How it is put together

Plain HTML, CSS and JavaScript. `index.html` loads 20 scripts in order, and they share one `gameState` object. A timer ticks ten times a second, and the game saves every 30 seconds.

| Path | What it does |
|---|---|
| `js/main.js` | start-up, game loop, editor and screens |
| `js/state.js` | default state, save and load; old saves are merged field by field into the current defaults |
| `js/production.js`, `js/offline.js` | code per second, tapping, compiling, earnings while away |
| `js/model.js`, `js/research.js`, `js/fusion.js` | the 10 models, research rolls, fusion recipes |
| `js/upgrade.js`, `js/career.js` | upgrades and career resets |
| `js/challenge.js`, `js/events.js`, `js/achievements.js` | challenges, events, achievements |
| `js/debug.js` | developer panel with ready-made early, mid, late and endgame states |
| `electron/` | desktop window; writes the save to a temporary file and then renames it |
| `android/`, `ios/`, `fastlane/` | native projects and release lanes |
| `scripts/` | itch.io upload, analytics queries, keystore generation |
| `tests/` | tests that run in a browser page |

**While you are away**, models earn at 50% for up to 8 hours, plus one hour per level of the Memory upgrade.

## Tests

There is no `npm test`. Serve the folder as above and open the pages in a browser:

- `/tests/e2e.html`: 24 game-logic cases
- `/tests/ux-e2e.html`: 110 interface cases
- `/tests/step-1-state.test.html`: checks on the game state

The tests lag behind the game in at least one place: `tests/e2e.js` still expects 12 upgrades, while the game has 13, so that check fails.

## Known gaps

- **Mobile:** the app's ID has no listing on Google Play or in Apple's store lookup (checked December 2026). The ad units in `js/ads.js` are still Google's test IDs.
- **"Hallucination!" event:** its text says Auto-Compile is paused, but the game code never applies that pause.
- **Saves** stay on the device. There is no account or cloud sync.
- **Network:** the page loads web fonts, Google Analytics and Microsoft Clarity from outside.
