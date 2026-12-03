# Mala — Keep the thread going

A complete browser (and optional WebXR) game for Reet’s **Meshy Z-Axis Awards** entry, **XR track**.

You run a neighbourhood flower stall. The one verb is **string**: tap the glowing basket to place the next flower on the hanging mala. The main mode is an **endless arcade loop** in the spirit of keypad-phone Snake — orders keep coming, each one longer and a little faster, and the run ends only when patience and lives run out. There is also **Today’s stall** (the same order sequence for everyone on a given calendar date) and an optional short story mode, **Wedding Morning** (seven fixed orders with a win screen).

A typical endless run lasts about **one to two minutes** if you play carefully; a careless run can end inside the first minute. Skilled play can go much longer. The first launch opens a short, skippable **3-step tutorial** (replay it any time with **?**). The first three malas stay easy and obstacle-free. After that, stall hazards appear one type at a time (bees, a wind gust, a tangled knot, an impatient customer). Every third finished mala offers a **Blessing** — pick one charm for the rest of the run. Misses fill a **Nazar** (evil-eye) meter; at full it darkens the stall for one mala, then resets. There is no real-money or gambling layer. A wrong tap costs a life. There is a game-over screen with a hint on what to do better, and instant replay (tap, Space, or Enter). Best scores are saved in `localStorage` per mode.

This repository is ready to play **now**. Four Meshy-generated models are in `public/models/`: the hero **marigold**, the **stall**, the **basket**, and the **diya** (lives on the counter). All four were made in Reet’s Meshy account with **Meshy 6 Lite Image-to-3D** (free plan, untextured) from Meshy text-to-image concepts, then decimated and given their colour **in the game** — the colour is not a Meshy texture. The stall mesh also includes two extra buckets and a crate from the generation; those were kept. The basket is a plain bowl, coloured tan in-game. The diya is a shallow clay lamp, coloured tan-terracotta in-game: one lamp per life, with a lit flame while that life is held and a dim bowl when it is lost (the HUD lives stay as a fallback). Jasmine, rose, leaf, scissors, thread-reel, and pot are still **procedural stand-ins**. The Stand-ins flag lists only the files that are still missing. When you export more GLBs from your own Meshy account, drop them into `public/models/` (see `docs/MESHY_PROMPT_PACK.md`) and the game will load them automatically.

Nothing in this project was signed up, deployed, posted, or submitted for you.

## How to play

1. Tap **Play** on the start screen (Endless is the default). Or pick **Today’s stall** or **Wedding Morning**. The first time, a 3-step practice mala runs; skip it or replay it later with **?**.
2. The HUD always shows the goal: **String the order before the timer ends.** The dots on the slate are that customer’s order.
3. Look at **Next**, then **tap the matching glowing basket**. A shrinking ring is the perfect-timing window — tap while it is bright for a bonus.
4. A **golden bloom** is a bonus — tap its usual basket, which glows gold. A **wilted bloom** is a trap: tap **Snip** (or the glowing scissors) instead of a basket.
5. A wrong flower or a wasted snip **costs a life** and breaks your combo. Missing the timer also costs a life. You start with three lives (an Extra Diya blessing can add more, up to five). When lives run out, the stall closes.
6. Finish the mala before the gold patience bar runs out to chase that order’s **star target**. In Endless and Today’s stall, the next order starts immediately and gets harder: longer patterns, tighter timers, shuffling baskets from mala 4, look-alike decoys from mala 6. Every fifth mala is a **festival rush** (double points, faster pulse).
7. From mala 4, **barriers** can appear: **Shoo** a bee or the next stitch misses; a wind warning then shifts the timing window; **Untie** a knot with a short hold or a double-tap; an impatient customer shortens one timer. The first time each one appears, a dismissible hint explains it.
8. After every third finished mala, pick one of three **Blessings** (Slow Time, Lucky Marigold, Steady Hands, Sweet Tongue, or Extra Diya). Charms stay on the HUD and the end screen.
9. Misses and wrong picks fill the **Nazar** eye in the HUD. At full, **Nazar strikes** for one mala (a darker stall, the Next label hidden, a slightly shorter timer) and the meter resets. A perfect mala earns a short nazar-proof glow. The first three malas never fill the meter.
10. The end screen shows your score, best score, blessings, and a short hint on what to do better. Tap **One more try** or press Space / Enter — restart is instant.
11. On a headset browser that supports `immersive-vr`, an **Enter VR** button appears. This build has been tested in desktop and phone browsers, **not** on a physical headset.

Desktop and phone (touch) both work. Keyboard is optional and only used to start or restart.

## Run locally

You need Node.js 20 or newer.

```bash
cd z-axis-game
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`).

Useful scripts:

```bash
npm run typecheck
npm run lint
npm run test
npm run build
npm run preview
```

Query flags used only for screenshots and checks:

- `?shot=tutorial` — first-run practice mala, step 2 (the right basket)
- `?shot=mid` — mid-run in Endless, on a later order with decoys when possible
- `?shot=end-win` — Wedding Morning win screen
- `?shot=end-lose` — Endless game over, points short of your best, with a hint
- `?shot=end-best` — Endless game over with a new-best celebration
- `?shot=blessing` — Blessing picker after the third mala
- `?shot=barrier` — a bee on the bloom, with the Shoo button
- `?shot=nazar` — a Nazar strike (darker stall, hidden Next label)

## Public playable link

The game is published at **https://reet24-del.github.io/mala-z-axis/** (GitHub Pages, repo [https://github.com/Reet24-del/mala-z-axis](https://github.com/Reet24-del/mala-z-axis)). Open that URL on a phone or desktop browser to play. The site is not password-protected.

The live build still uses **procedural stand-in meshes** for the six models that are not in the repo yet. It does **not** claim those stand-ins were made with Meshy. When you drop real GLBs into `public/models/` and push to `main`, GitHub Actions will rebuild and deploy.

This is a **Vite** app: `npm run build` writes a static `dist/` folder. Other hosting options and headset notes are in `docs/HOSTING.md`.

A rules audit against the live Official Rules (fetched 2 December 2026) is in `docs/RULES_AUDIT.md`. The game now includes four Meshy-generated 3D assets (`marigold.glb`, `stall.glb`, `basket.glb`, `diya.glb`: Meshy 6 Lite Image-to-3D, untextured, then decimated and coloured in-game). The other six models in the pack are still procedural stand-ins, so the Stand-ins flag remains until those files are added.

## Project layout

- `src/game/logic.ts` — scoring, modes, win/lose (unit tested)
- `src/game/difficulty.ts` — endless / daily pattern generation and the difficulty curve
- `src/game/tutorial.ts` — first-run tutorial state and localStorage flag
- `src/game/festival.ts` — barriers, blessing charms, and the Nazar meter
- `src/assets/manifest.ts` — expected GLB names, scale, and pivot conventions
- `src/scene/` — React Three Fiber scene, stall, flowers, WebXR-ready canvas
- `docs/MESHY_PROMPT_PACK.md` — prompts and export checklist for your Meshy account
- `docs/ENTRY_DRAFT.md` — draft of the Z-Axis Awards entry fields
- `docs/BUILD_IN_PUBLIC.md` — video plan, captions, and compliance checklist
- `docs/DEFEND_YOUR_WORK.md` — plain-English concepts for your demo video
- `docs/HOSTING.md` — how you publish a public HTTPS link yourself
- `docs/RULES_AUDIT.md` — clause-by-clause check against the live Official Rules

## Honest limits

- Until you add GLBs, the stall and flowers are **placeholders**. A dashed flag appears on screen listing missing files. The flag disappears only when every listed GLB is present. Golden blooms and wilted flowers are material variants of those same assets, not extra files.
- Free-plan Meshy accounts often cannot download textured Meshy 7 models. Read the prompt pack before you spend credits.
- WebXR is implemented, but it has not been tested on a physical headset.
- A Google Fonts request loads Fraunces and Source Sans 3. If you want the game to work fully offline, switch to system fonts later.
- Console 404s for missing `/models/*.glb` files are expected until you add those files.
