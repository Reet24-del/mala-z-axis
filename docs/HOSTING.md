# Hosting *Mala*

The public playable URL is **https://reet24-del.github.io/mala-z-axis/**, deployed from [https://github.com/Reet24-del/mala-z-axis](https://github.com/Reet24-del/mala-z-axis) with GitHub Pages (Actions). The live site is not password-protected.

The published build still uses **procedural stand-in meshes**. It does not claim those stand-ins were made with Meshy. After you add real GLBs under `public/models/` and push to `main`, the workflow rebuilds and redeploys.

This app is **Vite**, not Next.js. It does **not** need `output: 'export'`. `npm run build` already writes a static site to `dist/`. `vite.config.ts` sets `base: './'` so asset and `models/` URLs work on this project Pages path, in local preview, and in a `dist` zip. If you later host at a site root on Vercel or Netlify, the relative base still works.

WebXR on a physical headset needs a **secure context**. That means **HTTPS** on a public host, or **localhost** when you test on this machine. A hosted `https://` URL satisfies the headset requirement. `http://` on a LAN IP usually will not.

Google Fonts are loaded from the network, so the machine or headset must be online.

Do not put a password on the site. Judges need an open link.

## Play it on your computer first

You need Node.js 20 or newer.

1. Open a terminal in this folder (`z-axis-game`).
2. Run:

```bash
npm install
npm run dev
```

3. Open the URL Vite prints, usually `http://localhost:5173`.
4. Click **Open the stall** and play. On a headset-free desktop or phone browser you get the full 3D game. The **Enter VR** button appears only if the browser reports `immersive-vr` support.

To check the production build locally:

```bash
npm run build
npm run preview
```

Then open the preview URL Vite prints (usually `http://localhost:4173`). That is also a localhost secure context.

## Build the folder you will upload

From this folder:

```bash
npm install
npm run build
```

When it finishes you will have a `dist/` folder containing `index.html`, `assets/`, and `models/`. Upload **`dist`**, not the project root, and not `node_modules`.

After you later add Meshy GLBs to `public/models/`, run `npm run build` again and re-upload or redeploy so the models are in the public site.

## Fastest public link: Netlify Drop

This is the quickest path if you only need a public `https://` URL and do not already have a git remote set up. Netlify may ask you to sign in or create a **free account of your own** before the site stays up. That account is yours.

1. On your computer, in this folder, run `npm install` and then `npm run build`. Wait until `dist/` is written.
2. Open a browser and go to [https://app.netlify.com/drop](https://app.netlify.com/drop).
3. If Netlify asks you to log in or sign up, do that with an email or GitHub account you control. Do not use a shared or throwaway inbox you cannot recover.
4. Drag the **`dist`** folder (the folder itself, not a zip of the whole repo) onto the Drop area and wait until the upload finishes.
5. Netlify will show a URL such as `https://random-name.netlify.app`. Open it in a normal browser tab and play a full run. Confirm there is no login wall.
6. Copy that URL. Use it in your awards entry as the optional live-experience link, and in Build in Public videos.
7. If you later add GLBs, run `npm run build` again, then on the same Netlify site use **Deploys** (or drop `dist` again) so the new files replace the old ones.

Netlify Drop sites can be renamed in the site settings after you are signed in (for example `mala-yourname.netlify.app`). Renaming does not change how the game runs.

This app has no path-based routes, only `/` plus query flags such as `?shot=mid`. You do not need a redirect or rewrite file for those.

## Vercel (good if you already use GitHub)

1. Push this folder to a Git repository **you** own (GitHub is the usual choice), or install the Vercel CLI yourself later. Do not make the repo private if you want a simple public site, unless you only use Vercel’s URL and not GitHub Pages.
2. Open [https://vercel.com](https://vercel.com) and sign up or log in with an account you control (GitHub sign-in is the least friction).
3. Click **Add New…** → **Project**.
4. Import the repository that contains this folder. If the game is in a subfolder, set the **Root Directory** to that folder (`z-axis-game`).
5. Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`. Install command: `npm install`. Leave the default `base` of `/` alone.
6. Click **Deploy**. Wait until the build is green.
7. Open the production URL Vercel prints (`https://….vercel.app`). Play a full run. Confirm it is not password-protected.
8. Copy that URL into your entry and videos.
9. After you add Meshy GLBs and push, Vercel will rebuild. If you deploy from the CLI instead of git, run a new deploy after each `npm run build`.

## GitHub Pages (this is how the live site is published)

The repo `https://github.com/Reet24-del/mala-z-axis` deploys on every push to `main` via `.github/workflows/pages.yml`. The site is **https://reet24-del.github.io/mala-z-axis/**. Vite `base` is `./`, so JS, CSS, and `models/*.glb` resolve under that project path. Missing GLBs 404 and the game falls back to stand-ins.

If you need to republish by hand: **Actions** → **Deploy to GitHub Pages** → **Run workflow**. Settings → Pages is set to **GitHub Actions**.

If you create a different project repo later, keep the relative `base: './'` (or set `base: '/new-repo-name/'`) and rename the workflow/repo accordingly.

## What a headset-free visitor sees

The same complete 3D browser game as on localhost: title, endless / daily / story modes, stringing, game over, replay. The **Enter VR** button is hidden unless the browser supports `immersive-vr`. This build has not been tested on a physical headset. Hosting on HTTPS is still required before a headset browser can even try WebXR.

## If models are missing on the host

Until you put real `.glb` files in `public/models/` and rebuild, the site will show procedural stand-ins and a **Stand-ins** flag. That is expected. The game still plays. A host that rewrites missing paths to `index.html` will not break this: the game checks that each model file actually starts with the `glTF` bytes before using it.
