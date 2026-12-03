# Z-Axis Awards entry draft — *Mala*

Track: **XR**

Submit on the official form at [meshy.ai/z-axis-awards](https://www.meshy.ai/z-axis-awards). You will need a free Meshy account. **Do not copy a sentence below that claims Meshy made an asset unless you actually generated that asset.** Anything marked `[REET WRITES THIS]` is something only you can truthfully complete. Do not invent a personal claim for those lines.

Official rules require: a title, the track, a cover image, your name, a demo video (YouTube / Vimeo / Bilibili) or images, a description of the work, how it is used or experienced, your creative workflow, where AI and 3D were used, and a declaration of AI and creative tools. A public link to the live experience is optional but strongly recommended.

## Title

Mala

Alternative if you want it more personal: `[REET WRITES THIS: a more personal title if you want one, for example: Mala — The Wedding Thread]`

## Track

XR

This is an explorable, playable browser experience with optional WebXR. It is a complete game, not a single model. The main mode is an endless arcade loop; there is also a daily challenge and a short story mode. After a gentle opening, stall hazards, a Blessing you pick every third mala, and a Nazar (evil-eye) meter add risk and reward without real money or gambling. If you later prefer the Gaming track, you may only enter the work in **one** track — pick before you submit.

## Cover image

A 16:9 cover (1920×1080) of the live stall, with a finished mala and lit diyas and the Stand-ins chip hidden, is at `/workspace/mala-cover-v2.png`. A vertical poster still is at `/workspace/mala-cover.png`. Upload the 16:9 file, or a crop you prefer, on the form.

## Entrant

Reet Singh

Solo / team: solo.

## Demo video

`[REET WRITES THIS: public YouTube, Vimeo, or Bilibili URL after you upload a demo.]`

Two captures exist from the live game:

- `/workspace/mala-demo.mp4` — captions only, no audio (also in this repo).
- `/workspace/mala-demo-vo.mp4` — the same gameplay with a **synthetic** voiceover, also captioned (also in this repo if under 20 MB). The voice is **not a human recording**. It was generated with Microsoft Edge neural TTS via the `edge-tts` 7.4.2 library, voice `en-IN-NeerjaExpressiveNeural`. Declare this as a synthetic / AI voice on the form. There is no music bed. If the form prefers a video narrated in your own voice, record or add that yourself.

Also record a Build in Public video separately; see `docs/BUILD_IN_PUBLIC.md`.

## Link to experience

https://reet24-del.github.io/mala-z-axis/ — hosted only on GitHub Pages (no other host at the time of this draft).

## Description of the work

*Mala* is a browser and optional WebXR game set at a neighbourhood flower stall. You string festival garlands, one flower at a time. The only verb is **string**: choose the next marigold, jasmine, rose, or mango leaf and place it on the thread. The main mode is endless — orders keep coming, each one longer and faster, until you run out of lives. A patience bar stands in for the customer. Golden blooms are bonuses; wilted blooms must be snipped off the thread. Every fifth mala is a festival rush, with doubled scores.

The 3D stall, flowers, baskets, and thread are the core of the experience, not decoration around a 2D game. Lives are shown as clay diyas on the counter — one lamp per life, lit while that life is held and dim when it is lost — with the HUD lives kept as a fallback. A typical run is about one to two minutes, with a short tutorial, a rising difficulty curve, a game-over screen, and instant replay. There is also a daily-seeded “Today’s stall” (the same sequence for a given date) and an optional short story mode, Wedding Morning, with seven fixed orders and a win state. Best scores are saved on the device, per mode.

`[REET WRITES THIS: one or two sentences in your own words about why this stall, this festival morning, or this neighbourhood feels like yours.]`

## How it is used or experienced

Open the public link on a desktop or phone browser. Click **Open the stall** for Endless, or choose Today’s stall or Wedding Morning. Tap or click the glowing basket to string the next flower. On game over, tap **One more try** or press Space / Enter to restart instantly. No account is required. Keyboard is optional.

If the browser supports an `immersive-vr` WebXR session, an **Enter VR** button is shown. On a headset you can play the same loop in immersive VR. **This project was tested in desktop and phone browsers. It has not been tested on a physical headset.** `[REET WRITES THIS: change the headset sentence only if you later test on a Quest or similar.]`

## Creative workflow

1. The game idea and rules were designed as a complete XR-track work: one verb, a culturally grounded stall, an endless arcade loop plus a daily challenge and a short story mode, stall barriers, Blessings, a Nazar meter, game over, instant replay, and a score chase.
2. The playable build is a Vite + TypeScript + React Three Fiber / drei scene, with `@react-three/xr` for an optional `immersive-vr` session. Sound is generated in the browser with the Web Audio API (no copyrighted music or sample packs).
3. Four models were generated in Reet’s own Meshy account on the **free plan**, with **Meshy 6 Lite Image-to-3D** from Meshy **text-to-image** concept images. The downloads are the **untextured** (grey) Meshy 6 Lite GLBs — the free plan does not allow textured or Meshy 6/7/7.1 downloads. The raw marigold was about 34.5 MB and ~1.9 million triangles; the stall was about 4.5 MB / 252k faces; the basket about 1.7 MB / 94k faces; the diya about 1.16 MB / 64k faces. Each was then decimated with glTF-Transform (marigold ~4,000 triangles, stall ~8,000, basket ~3,000, diya ~2,000), pivoted, and coloured **in the game**, not as a Meshy texture: orange-gold marigold (green calyx), teak stall with a rust awning, tan basket, tan-terracotta diya. The stall mesh also includes two buckets and a crate that were not in the prompt; that geometry was kept. The basket is a plain bowl. The diya is used as the lives display on the counter. `[REET WRITES THIS: screenshots of your Meshy asset pages / prompts and settings, if you have them, to attach as supporting material.]`
4. `[REET WRITES THIS: what you directed by hand — pattern design, timing, writing, lighting, the decision to string in order, anything you rejected.]`
5. Assets are loaded from `public/models/` when present, and otherwise from procedural stand-ins, so the game is playable before every model is replaced.

## Where AI and 3D were used

**3D is the core:** the player is always looking at and placing 3D flowers on a 3D thread in a 3D stall.

**AI for key 3D assets — only write what is true:**

- The hero marigold (`marigold.glb`), the stall (`stall.glb`), the basket (`basket.glb`), and the diya (`diya.glb`) were generated in Meshy with **Meshy 6 Lite Image-to-3D** (free plan, untextured) from Meshy text-to-image concepts. They were decimated afterward (about 4,000 / 8,000 / 3,000 / 2,000 triangles) and coloured in-game (orange-gold marigold, teak stall with a rust awning, tan basket, tan-terracotta diya). They are not Meshy-textured downloads. The stall keeps two extra buckets and a crate from the generation. The diya is the lives display: one lamp per life, lit or dim.
- These models are still procedural stand-ins: jasmine, rose, leaf, scissors, thread-reel, and pot. `[REET WRITES THIS: update this list if you later generate any of them.]`
- The game code was written with AI coding assistants (Grok Bot and similar tools). That is implementation help, not the same thing as AI creating a key 3D asset. The official rules ask for AI on a model, texture, rig, or animation. Be precise.

Do not claim a minimum percentage of AI. Handmade work plus AI is allowed and encouraged.

## Tools declaration

List every tool that actually touched the work. Proof (screenshots of the Meshy history, Blender, the repo) can be uploaded as supporting material.

- **Game and web:** Vite, TypeScript, React, Three.js, React Three Fiber, @react-three/drei, @react-three/xr
- **Audio:** Web Audio API, original procedural sounds (no licensed tracks)
- **Hosting:** GitHub Pages only, at https://reet24-del.github.io/mala-z-axis/ (repo https://github.com/Reet24-del/mala-z-axis). No other host at the time of this draft.
- **3D / AI:** Meshy 6 Lite Image-to-3D (free plan, untextured) for the hero marigold, stall, basket, and diya, from Meshy text-to-image concepts; glTF-Transform for weld / simplify / prune / quantize; in-game material colour (not a Meshy texture). Blender was not used.
- **Other:** Grok Bot and other AI coding assistants for the game code (the project is AI-assisted); Playwright for the captioned demo capture from the live site; Microsoft Edge neural TTS via `edge-tts` 7.4.2, voice `en-IN-NeerjaExpressiveNeural`, for a **synthetic** (not human) voiceover on the demo; ffmpeg for mixing, loudness normalisation, and burned-in captions. `[REET WRITES THIS: final review of this tools list — add or remove anything that does not match what you actually used, including a video editor if you later cut or narrate the demo.]`

Free versions count. Paid use gives no judging advantage.

## Names, licence, and safety

- Original idea and writing: `[REET WRITES THIS: confirm original idea and writing in your own words.]`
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
