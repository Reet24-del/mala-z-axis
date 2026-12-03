# Z-Axis Awards entry draft — *Mala*

Track: **XR**

Submit on the official form at [meshy.ai/z-axis-awards](https://www.meshy.ai/z-axis-awards). You will need a free Meshy account. **Do not copy a sentence below that claims Meshy made an asset unless you actually generated that asset.** Anything marked `[FILL IN]` is something only you can truthfully complete.

Official rules require: a title, the track, a cover image, your name, a demo video (YouTube / Vimeo / Bilibili) or images, a description of the work, how it is used or experienced, your creative workflow, where AI and 3D were used, and a declaration of AI and creative tools. A public link to the live experience is optional but strongly recommended.

## Title

Mala

Alternative if you want it more personal: `[FILL IN, for example: Mala — The Wedding Thread]`

## Track

XR

This is an explorable, playable browser experience with optional WebXR. It is a complete game, not a single model. The main mode is an endless arcade loop; there is also a daily challenge and a short story mode. After a gentle opening, stall hazards, a Blessing you pick every third mala, and a Nazar (evil-eye) meter add risk and reward without real money or gambling. If you later prefer the Gaming track, you may only enter the work in **one** track — pick before you submit.

## Cover image

`[FILL IN: a still of the stall and a finished mala, shot from the live site or a screenshot. No placeholder-flag if you can hide it by finishing the GLBs, or crop it out.]`

## Entrant

`[FILL IN: your name as you want it published]`

Solo / team: solo, unless `[FILL IN]`.

## Demo video

`[FILL IN: public YouTube, Vimeo, or Bilibili link, 2–4 minutes, narrated in your own voice. Show the playable loop, then a short making-of of the Meshy assets if you made them. Do not read this draft word for word.]`

Also record a Build in Public video separately; see `docs/BUILD_IN_PUBLIC.md`.

## Link to experience

https://reet24-del.github.io/mala-z-axis/ — `[FILL IN: replace or add a Vercel URL if you also host there.]`

## Description of the work

*Mala* is a browser and optional WebXR game set at a neighbourhood flower stall. You string festival garlands, one flower at a time. The only verb is **string**: choose the next marigold, jasmine, rose, or mango leaf and place it on the thread. The main mode is endless — orders keep coming, each one longer and faster, until you run out of lives. A patience bar stands in for the customer. Golden blooms are bonuses; wilted blooms must be snipped off the thread. Every fifth mala is a festival rush, with doubled scores.

The 3D stall, flowers, baskets, and thread are the core of the experience, not decoration around a 2D game. A typical run is about one to two minutes, with a short tutorial, a rising difficulty curve, a game-over screen, and instant replay. There is also a daily-seeded “Today’s stall” (the same sequence for a given date) and an optional short story mode, Wedding Morning, with seven fixed orders and a win state. Best scores are saved on the device, per mode.

`[FILL IN: one or two sentences in your own words about why this stall, this festival morning, or this neighbourhood feels like yours.]`

## How it is used or experienced

Open the public link on a desktop or phone browser. Click **Open the stall** for Endless, or choose Today’s stall or Wedding Morning. Tap or click the glowing basket to string the next flower. On game over, tap **One more try** or press Space / Enter to restart instantly. No account is required. Keyboard is optional.

If the browser supports an `immersive-vr` WebXR session, an **Enter VR** button is shown. On a headset you can play the same loop in immersive VR. **This project was tested in desktop and phone browsers. It has not been tested on a physical headset.** `[FILL IN: change this sentence if you later test on a Quest or similar.]`

## Creative workflow

1. The game idea and rules were designed as a complete XR-track work: one verb, a culturally grounded stall, an endless arcade loop plus a daily challenge and a short story mode, stall barriers, Blessings, a Nazar meter, game over, instant replay, and a score chase.
2. The playable build is a Vite + TypeScript + React Three Fiber / drei scene, with `@react-three/xr` for an optional `immersive-vr` session. Sound is generated in the browser with the Web Audio API (no copyrighted music or sample packs).
3. Three models were generated in Reet’s own Meshy account on the **free plan**, with **Meshy 6 Lite Image-to-3D** from Meshy **text-to-image** concept images. The downloads are the **untextured** (grey) Meshy 6 Lite GLBs — the free plan does not allow textured or Meshy 6/7/7.1 downloads. The raw marigold was about 34.5 MB and ~1.9 million triangles; the stall was about 4.5 MB / 252k faces; the basket about 1.7 MB / 94k faces. Each was then decimated with glTF-Transform (marigold ~4,000 triangles, stall ~8,000, basket ~3,000), pivoted, and coloured **in the game**, not as a Meshy texture: orange-gold marigold (green calyx), teak stall with a rust awning, tan basket. The stall mesh also includes two buckets and a crate that were not in the prompt; that geometry was kept. The basket is a plain bowl. `[FILL IN: screenshots of your Meshy asset pages / prompts and settings, if you have them, to attach as supporting material.]`
4. `[FILL IN: what you directed by hand — pattern design, timing, writing, lighting, the decision to string in order, anything you rejected.]`
5. Assets are loaded from `public/models/` when present, and otherwise from procedural stand-ins, so the game is playable before every model is replaced.

## Where AI and 3D were used

**3D is the core:** the player is always looking at and placing 3D flowers on a 3D thread in a 3D stall.

**AI for key 3D assets — only write what is true:**

- The hero marigold (`marigold.glb`), the stall (`stall.glb`), and the basket (`basket.glb`) were generated in Meshy with **Meshy 6 Lite Image-to-3D** (free plan, untextured) from Meshy text-to-image concepts. They were decimated afterward (about 4,000 / 8,000 / 3,000 triangles) and coloured in-game (orange-gold marigold, teak stall with a rust awning, tan basket). They are not Meshy-textured downloads. The stall keeps two extra buckets and a crate from the generation.
- These models are still procedural stand-ins: jasmine, rose, leaf, scissors, thread-reel, and pot. `[FILL IN: update this list if you later generate any of them.]`
- Code-assistance tools, if you used them, helped with implementation. That is not the same thing as AI creating a key 3D asset. The official rules ask for AI on a model, texture, rig, or animation. Be precise.

Do not claim a minimum percentage of AI. Handmade work plus AI is allowed and encouraged.

## Tools declaration

List every tool that actually touched the work. Proof (screenshots of the Meshy history, Blender, the repo) can be uploaded as supporting material.

- **Game and web:** Vite, TypeScript, React, Three.js, React Three Fiber, @react-three/drei, @react-three/xr
- **Audio:** Web Audio API, original procedural sounds (no licensed tracks)
- **Hosting:** GitHub Pages at https://reet24-del.github.io/mala-z-axis/ (repo https://github.com/Reet24-del/mala-z-axis). `[FILL IN: add Vercel or another host only if you also publish there.]`
- **3D / AI:** Meshy 6 Lite Image-to-3D (free plan, untextured) for the hero marigold, stall, and basket, from Meshy text-to-image concepts; glTF-Transform for weld / simplify / prune / quantize; in-game material colour (not a Meshy texture). `[FILL IN: Blender, or other tools, only if you used them.]`
- **Other:** `[FILL IN: Cursor or other assistants, CapCut, PixVerse, Manus — only if you used them]`

Free versions count. Paid use gives no judging advantage.

## Names, licence, and safety

- Original idea and writing: `[FILL IN: you]`
- No unlicensed franchises, brands, or logos.
- Mainstream-safe: no sexual, hateful, or graphic violent content.
- You keep ownership of the work. By submitting, you grant Meshy and partners the licence in the official rules to show and promote the entry.

## Checklist before you press submit

- [ ] India is available on the entry form
- [ ] Live link works on a phone over https
- [ ] Demo video is public and narrated by you
- [ ] Tools declaration matches reality
- [ ] Placeholder flag is gone, or you have honestly disclosed remaining stand-ins
- [ ] Build in Public links, if any, are pasted into the entry’s Build in Public step
