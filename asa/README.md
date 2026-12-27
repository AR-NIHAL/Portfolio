# Ashikur Rahman Nihal

An interactive portfolio with an original Three.js workstation and a small browser-based machine learning experiment. See [PLAN.md](./PLAN.md) for the design brief and delivery checklist.

## Run locally

Node 24.16 and npm 11.17 were used here. In PowerShell, run these commands from the project folder. On a fresh copy install the locked dependencies once.

```powershell
npm.cmd ci
npm.cmd run dev -- --host 127.0.0.1
```

The usual URL is [http://127.0.0.1:5173/](http://127.0.0.1:5173/). Use the URL Vite prints if that port is busy. Press Ctrl+C to stop the dev server.

## Build and check

```powershell
npm.cmd run build
npm.cmd test
```

The build checks TypeScript and writes a static site to `dist/`. The smoke test starts a temporary local preview of that build and uses installed Chrome through Playwright. Set `$env:BROWSER='msedge'` to use Edge, or set `$env:SITE_URL` to test a running local server. Review screenshots in `tmp/qa/`. Tests verify link destinations against the CV without contacting external accounts or sending mail.

For manual production preview run `npm.cmd run preview -- --host 127.0.0.1`. Serve the folder over HTTP at the domain root. Opening a file directly in Explorer does not provide a module server.

## What to edit

| File | Purpose |
| --- | --- |
| `src/App.tsx` | Intro, navigation, skills, education, timeline and contact |
| `src/Projects.tsx` | Repository links and custom SVG concept illustrations |
| `src/style.css` | Palette, typography and responsive layout |
| `src/Workspace.tsx` | Motion controls, keyboard handling, dialog and hotspot destinations |
| `src/room/studio.ts` | Room construction, mesh batching, material assignments and lighting |
| `src/room/chair.ts`, `tower.ts`, `decor.ts` | Upholstery, wheels, PC internals, headphones, plants and desk accessories |
| `src/room/graphics.ts` and `city.ts` | Procedural surfaces, screens, logo and window view |
| `src/room/effects.ts` | Rain, light pulses, reflections and the monitor overlays |
| `src/room/Scene.tsx` | Perspective camera, desk close-up, motion and visibility |
| `src/Lab.tsx` | K-nearest neighbors on two classes of synthetic data |
| `scripts/make_resume.py` | Rebuild the one-page public CV using Python and ReportLab |

## Working on the studio

Open the expanded view and use the magnifier to move between the whole room and the desk. The three plus signs appear on hover or in the expanded view. Tab through them with a keyboard, use the arrows to orbit and press Home to reset. Pause stops the window, fans and monitor animations. Reduced motion also disables the camera tween.

The 3D assets are built in Three.js. The checked-in maps work without installing a 3D editor. After changing the model, use this order to refresh the assets.

1. Update the simplified shadow casters and area lights in `scripts/bake.mjs` if you move furniture. The room and the lighting script share world coordinates.
2. Run `npm.cmd run bake` to recalculate the five light maps in `public/lights` and draw the larger textures in `public/surfaces`. Both scripts use local Chrome. Only the output images are required at runtime.
3. With the dev server on port 5173, run `npm.cmd run poster` to refresh the transparent WebP preview from the live camera.
4. Build and run the browser tests again.

The demo runs locally. Samples stay in memory until reset or reload. Project artwork illustrates the applications. The public CV contains an email address and professional links. Keep the original private CV out of the public directory.

Only the contents of `dist/` belong on a static host. The project has no API keys, tracking, database or server-side dependencies.
