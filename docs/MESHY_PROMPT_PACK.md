# Meshy prompt pack for *Mala*

Use this in **your own** Meshy account. This project cannot call the Meshy API, and it must not pretend that the procedural stand-ins were made with Meshy.

When a GLB is present under `public/models/`, the game loads it. When it is missing, the game falls back to a simple stand-in and shows the on-screen **Placeholder assets** flag.

## Before you generate

1. Sign in at [meshy.ai](https://www.meshy.ai) and open the [Z-Axis Awards](https://www.meshy.ai/z-axis-awards) page.
2. Claim the **1,000 Meshy credits** offered to entrants, if they are still available. Confirm the live terms on the page.
3. **Download limits matter more than credits.** On the Free plan you only get **10 downloads a month**, and only for **untextured Meshy 6 Lite** models. You cannot download Meshy 6 / 7 / T2.5 models, or textured models, on Free. Extra credits do not unlock downloads. See [What is included on the Free plan](https://help.meshy.ai/en/articles/15696428-what-is-included-on-the-free-plan).
4. To get textured, game-ready GLBs into this project you will likely need **Starter** (if India is offered on the pricing page; official docs say it exists in some countries, about $10 / ₹850 in third-party listings, 20 downloads of Meshy 6/7, probably no API) or **Pro** (₹1,699/month or $20, 1,000 credits, unlimited downloads, API, private licence). **You decide whether to pay.** The contest does not require a paid plan. New users often get 50% off the first month. A yearly Black Friday offer was listed through 2 Dec 2026 — check whether it is still live.
5. Use **meshy-7.1** (the `latest` model). Do **not** use retiring `meshy-7` for 3D generation (it is listed as retiring 31 Dec 2026).
6. Keep screenshots of your prompts, settings, and the Meshy asset page. You will need them for the tools declaration and Build in Public videos.
7. Export **GLB**, then remesh to the triangle targets below. Credit Meshy if you remain on the Free plan (CC BY 4.0). Paid plans use a private licence — still mention Meshy in the entry.

## Shared Image-to-3D settings

- **AI model:** meshy-7.1 / `latest` (not `meshy-7`)
- **Path:** concept image first (Text to Image in Meshy or any image tool), then **Image to 3D**. Multi-image helps if you have 2–4 views.
- **Texture:** 2K is enough for this game. 4K is wasted on a mobile browser.
- **Remesh:** target the triangle counts below. In the web app, remesh is listed as 0 credits; on the API it is 5 credits.
- **Export:** GLB. Place the file at the path in the table, using that exact file name.
- **Pivot and scale:** follow the convention in each section. If a model sits wrong in the game, fix the pivot in Blender (origin at the documented point, +Y up) rather than inventing a one-off scale in code unless you have to.
- **Budget:** a textured meshy-7.1 Image-to-3D is about 20–30 credits per attempt, plus retries. Be deliberate. Failed generations should not be charged.

## Assets (hero + 9 props)

Drop all files in `public/models/`.

| File | Role | Target triangles | Target height | Pivot |
| --- | --- | ---: | ---: | --- |
| `marigold.glb` | **Hero** flower | 4,000 | 0.12 m | Origin at the calyx / stem top, bloom facing +Y, stem toward −Y |
| `jasmine.glb` | Prop flower | 2,500 | 0.08 m | Origin at the calyx, bloom facing +Y |
| `rose.glb` | Prop flower | 3,500 | 0.11 m | Origin at the calyx, bloom facing +Y |
| `leaf.glb` | Prop leaf | 1,500 | 0.14 m | Origin at the stem, blade along +Y |
| `basket.glb` | Prop | 3,000 | 0.22 m | Origin at the centre of the base |
| `stall.glb` | Prop / set | 8,000 | 2.2 m | Origin at ground centre, counter along +X, front facing +Z |
| `diya.glb` | Prop (lives) | 2,000 | 0.045 m | Origin at the centre of the base, opening +Y |
| `scissors.glb` | Prop | 2,000 | 0.18 m | Origin at the pivot screw, closed, along +X |
| `thread-reel.glb` | Prop | 1,800 | 0.10 m | Origin at the centre of the reel |
| `pot.glb` | Prop | 2,000 | 0.28 m | Origin at the centre of the base |

The game auto-fits height from the bounding box, but a clean pivot still looks better.

## Concept-image prompts

Iterate on these. Keep objects centred, on a plain background, lit softly, no logos, no watermark, no other brands.

### marigold.glb (hero)

> A single fresh Indian marigold (genda) flower, dense ruffled orange-yellow petals, a short green calyx, isolated on a seamless warm grey background, studio softbox lighting, photoreal, no vase, no hand, no text.

### jasmine.glb

> A small cluster of white mogra / jasmine flowers with tiny yellow centres and a short green stem, delicate, isolated on a seamless pale background, studio lighting, photoreal, no pot, no text.

### rose.glb

> A small tight rose bud in a deep dusty pink, a few opening petals, short green calyx, isolated on a seamless pale background, studio lighting, photoreal, no bouquet, no ribbon, no text.

### leaf.glb

> A single fresh mango leaf, elongated, smooth green with a visible midrib, short stem, isolated on a seamless pale background, studio lighting, photoreal, no branch, no text.

### basket.glb

> A small empty round Indian cane / bamboo basket, natural tan weave, low sides, isolated on a seamless pale background, three-quarter view, studio lighting, photoreal, no flowers inside, no logo, no text.

### stall.glb

> A small wooden street-side flower stall from an Indian neighbourhood: worn teak counter, four posts, a faded rust-red cloth awning with mustard stripes, a back board, no signage, no brand names, no readable text, no people, isolated, three-quarter front view, warm morning light, photoreal.

### scissors.glb

> A pair of closed cloth-cutting shears with dark wooden finger loops and short steel blades, lying closed, isolated on a seamless pale background, studio lighting, photoreal, no logo, no text.

### thread-reel.glb

> A small wooden spool wound with cream cotton thread, isolated on a seamless pale background, studio lighting, photoreal, no brand, no paper label, no text.

### pot.glb

> A small unglazed Indian clay water pot (matka), round body, short neck, isolated on a seamless pale background, studio lighting, photoreal, no painting, no logo, no text.

## Current Meshy files in this repo

- `public/models/marigold.glb` — hero marigold. Generated by Reet in Meshy 6 Lite Image-to-3D (free plan, untextured) from a Meshy text-to-image concept. The raw 34.5 MB / ~1.9M-triangle export is kept outside the repo in `/workspace/meshy-raw/`. The shipped file was welded, simplified to about 4,000 triangles, pivoted (calyx at the origin, bloom +Y), and quantized with `KHR_mesh_quantization`. Colour is applied in-game (orange-gold, green calyx), because the Meshy download had no texture.
- `public/models/stall.glb` — same Meshy 6 Lite untextured route. Raw ~4.5 MB / 252k faces in `/workspace/meshy-raw/`. Shipped at about 8,000 triangles, origin at ground centre, front along +Z. Colour in-game: teak body, rust awning (by height). The mesh includes two buckets and a crate that were not in the prompt; that geometry was kept.
- `public/models/basket.glb` — same route. Raw ~1.7 MB / 94k faces in `/workspace/meshy-raw/`. Shipped at about 3,000 triangles, origin at the centre of the base, opening +Y. It is a plain bowl; tan colour is applied in-game.
- `public/models/diya.glb` — same Meshy 6 Lite untextured route. Raw ~1.16 MB / 64k faces in `/workspace/meshy-raw/`. Shipped at about 2,000 triangles, origin at the centre of the base, opening +Y. Tan-terracotta colour is applied in-game. The mesh is used as the stall’s lives: one lamp per life, with a small procedural flame while that life is held and a dim bowl when it is lost.
- Jasmine, rose, leaf, scissors, thread-reel, and pot are still missing; the game shows stand-ins for those only.

## After export, in this repo

1. Remesh to the triangle target. Keep textures at 1024 or 2K. If a file is heavy, run glTF-transform / meshopt, and consider WebP or 1024 maps, as in the Giant Ojol Wash write-up — the whole game should stay roughly **under 5–10 MB**.
2. Copy the GLB to the exact path above.
3. Run `npm run dev` and confirm the placeholder flag shrinks, then disappears when all ten files are present.
4. Check scale: flowers should sit in the baskets and on the thread without exploding or vanishing.
5. Keep the generation screenshots for `docs/ENTRY_DRAFT.md`.

## What not to do

- Do not upload someone else’s copyrighted character, brand, or logo.
- Do not say Meshy made an asset until you have actually generated and dropped in that file.
- Do not leave unused high-poly raw exports in `public/` — they will bloat the Vercel deploy.


## Special blooms (no extra Meshy files)

Golden blooms and wilted blooms are **material and lighting variants** of the four flower GLBs already listed (`marigold.glb`, `jasmine.glb`, `rose.glb`, `leaf.glb`). Do not spend credits on separate golden or wilted models unless you want to. The game already tints, droops, or glows those meshes in the scene.
