# Concepts to understand before you record

Judges score Creativity (40%), Craft (30%), and AI Innovation (30%). Social views do not affect track judging. You should be able to explain this work in your own words, without reading a script off the screen.

## What the game is, in one breath

*Mala* is a 3D game in the browser. You stand at a flower stall and **string** a garland. The 3D objects are the game, not a backdrop. I made `[REET WRITES THIS: the Meshy assets / the rules / the feel — one short sentence in your own words]`. The main mode is endless — orders keep coming until lives run out — with a daily challenge and a short Wedding Morning story mode. A first-run tutorial teaches the order, the right basket, timing, and snipping. The first three malas stay easy. After that, stall hazards (bees, wind, a knot, an impatient customer), a Blessing picker every third mala, and a Nazar (evil-eye) meter give the stall a culturally rooted risk and reward layer — no real money, no gambling. A typical careful run is a minute or two; a careless one can end inside the first minute. Game over, a hint on what to do better, and instant replay.

## React Three Fiber and the scene graph

Three.js is a library that draws 3D in a canvas. A **scene graph** is a tree of objects: a stall group contains posts, a counter, baskets; each basket contains a flower. Moving the parent moves the children.

**React Three Fiber (R3F)** lets me describe that tree with React components instead of writing raw Three.js setup. `@react-three/drei` adds helpers (camera, environment, GLB loading). `@react-three/xr` starts an optional `immersive-vr` session so the same scene can be entered on a headset browser.

The game loop still runs every frame. R3F’s `useFrame` is used for small motions (a pulsing slot, a basket that lifts when it is the next flower). The **rules** of the game — score, time, lives — live in plain TypeScript in `src/game/logic.ts`, so they can be tested without the graphics.

## The game loop

Each frame, or several times a second:

1. Time on the current order counts down (it is frozen during the practice tutorial).
2. If time hits zero, that order fails and you lose a life. On the last life, the game ends immediately.
3. If you place the correct next flower (or snip a wilted one), the slot fills, score and combo go up, and particles and sound play. A fast placement also pays a perfect-timing bonus. A golden bloom pays extra.
4. A wrong basket or a wasted snip costs a life and breaks the combo. That is how a careless player can lose inside the first minute.
5. If the pattern is complete, you get a mala bonus (more if you had time left, more still if you made no mistakes). Beat that customer’s star target and you earn a star. Then the next order starts — longer and a little faster. From mala 4 the baskets shuffle; from mala 6 look-alike jasmine/rose decoys appear and the layout can shuffle mid-order. Every fifth arcade mala is a festival rush with double points. Combo is kept across malas and only breaks on a mistake or a failed order.
6. In Endless and Today’s stall there is no final win: you are chasing a high score until lives run out. Wedding Morning still ends in a win after seven fixed orders.

Combo is a streak of correct actions. It multiplies the points for each placement, caps at 6×, and is risky to lose. The chime pitches up with the combo, and a quiet procedural pulse speeds up as orders get harder.

Today’s stall uses a seed taken from the player’s local calendar date, so everyone who plays on the same day gets the same sequence. Best scores are stored separately for Endless, Today, and Wedding Morning.

## GLB, polycount, and remesh

A **GLB** is a compact 3D file: mesh, materials, and textures in one package. The browser loads it and R3F puts it in the scene.

**Polycount** (or triangle count) is how many triangles make up the surface. A raw AI model can have tens or hundreds of thousands of triangles, which will stutter on a phone. **Remesh** rebuilds the surface with fewer, cleaner triangles. This project aims for roughly 1,500–8,000 triangles per asset so the whole experience stays light (a few megabytes) and close to 60 frames a second on a mid-range phone.

If a Meshy file is still too heavy, compress it (meshopt, smaller textures). The game also works with procedural stand-ins so I could finish the loop before every model was ready.

## How the main interaction works

You can only string the **next empty slot**, left to right along the sagging thread. That is the “one verb.” The needed flower’s basket glows and lifts. A tap or click on that basket (or a pointer/grab in WebXR) calls `placeFlower` with that flower type.

- Correct type: the flower is stored in the `filled` array, a score popup appears, a short Web Audio chime plays (higher as the combo grows), and a burst of particles pops at the slot.
- Golden bloom: same basket as that flower, but it glows gold and pays a bonus.
- Wilted bloom: you must tap Snip (or the scissors), not a flower basket. Stringing it is a mistake.
- Wrong type: the slot stays empty, combo returns to zero, a little time is cut from the patience bar, and you lose a life. On later orders a faint ring on a look-alike basket is a decoy — only the bright ring is safe.

The patience bar is the customer. It is not just decoration; it is the lose condition for that order.

## What AI did, and what I did

Say only what is true.

- **AI / Meshy:** The hero marigold, the stall, the basket, and the diya were generated in Reet’s Meshy account with Meshy 6 Lite Image-to-3D (free plan, untextured) from Meshy text-to-image concepts. The raw files were too heavy for a phone; they were decimated (about 4,000 / 8,000 / 3,000 / 2,000 triangles) and coloured in the game (the downloads had no texture). The diya is the lives display on the counter (lit flame or dim). Jasmine, rose, leaf, scissors, the reel, and the pot are still procedural stand-ins. `[REET WRITES THIS: attach screenshots of the Meshy pages if you have them.]`
- **Code:** The game code was written with AI coding assistants (Grok Bot and similar tools). That is implementation help. It is not, on its own, the “AI on a key 3D asset” the rules ask for — Meshy on the four GLBs is that part.
- **Not enough, on its own:** “ChatGPT wrote some Three.js.” The rules want AI on a key **3D asset** (model, texture, rig, or animation).
- **Human decisions:** the stall as a living neighbourhood workshop, stringing in order, the first-run tutorial, the endless difficulty curve (easy first malas, a wall around mala 6 for casual play), special blooms, decoys, shuffling baskets, the daily seed, the scoring, the writing, the lighting, which generations you threw away.

If judges ask for project files or proof, you should be able to show the Meshy history, this repo, and the live site.

## Things you should be ready to answer

- Why is this XR, not just a website? (You are in a 3D space, placing 3D objects; WebXR is offered when the device can do it.)
- Why isn’t it a copy of another entry? (Different verb, different setting; name what is yours.)
- Why did you use placeholders first? (So the game was complete and testable; Meshy models replace stand-ins without changing the rules.)
- Did you test on a headset? (Honestly: not unless you later do.)
- What happens if I play badly? (A wrong tap or a missed timer costs a life. Misses also fill a Nazar meter; at full, the stall darkens for one mala and the Next label is hidden, then the meter resets. A perfect mala earns a short nazar-proof glow. Game over shows your score, best, blessings, and a hint such as “watch Next and tap only that basket.” Instant replay. You should play a dying run, a blessing pick, a barrier, a Nazar strike, and a new-best run once on video so you can talk about the hook.)
- What is unique about the risk and reward? (Blessings are roguelite charms you pick after every third mala. Barriers are stall problems you can see and hear: shoo a bee, ride a wind gust, untie a knot, or serve an impatient customer. Nazar is a readable penalty that lasts one mala, not a spiral of punishment.)
