# Nihal · Software Engineer

A four-scene portfolio built with React, TypeScript, Vite and Three.js. Scroll from a close portrait of the Aster 01 pilot through the side view and the project landscape. The armor breaks into gold fragments to reveal a portrait generated from Nihal’s photo.

[Production plan](PLAN.md) · [Verification report](docs/VERIFICATION.md) · [Image sources and prompts](docs/artwork.json)

![Opening screen with Nihal and the Aster 01 pilot](docs/preview/home.jpg)

## Open the portfolio

- **Complete download** — extract `Nihal-Complete.zip` first. The HTML, model, film and deployment ZIP are at the top level. The editable application and this guide are in `Source/`.
- **On your computer** — open `delivery/Nihal-Portfolio.html` in a modern browser. The file contains the application, fonts, artwork, lighting and licenses, so it also works without a network connection.
- **From the source archive** — extract `Nihal-Source.zip` into a folder, open a terminal there and run the commands below. The source includes the artwork and precomputed studio lighting.
- **On a static host** — publish the extracted contents of `Nihal-Deploy.zip`, with `index.html` at the site root. A subdirectory works too. The build uses relative URLs and hash navigation.

### Local setup

Use Node.js 22.18 or newer with npm. The project was tested with Node.js 24.16. On Windows, `npm.cmd` works in PowerShell if script execution is restricted.

```sh
npm ci
npm run dev
```

Open [the development server](http://127.0.0.1:5173/). Stop the server with Ctrl+C. For a production preview, run the following commands and open [the preview server](http://127.0.0.1:4173/).

```sh
npm run build
npm run preview
```

### Explore

- Scroll or swipe in either direction. Page Up and Page Down move by chapter. The navigation and the four footer markers link to `#home`, `#about`, `#projects` and `#contact`.
- Choose **Inspect suit** to orbit the actual model. Drag to turn it, scroll or pinch to zoom, or choose a camera preset. Escape returns to the same chapter.
- Open **Orbit** to adjust a planet’s launch speed and tilt its orbit. **Pulse** plays a pattern of four synthesized sounds. **Atlas** finds a shortest route around walls you draw. Each demo includes a reset and a keyboard path.
- Audio starts off. The control beside it toggles reduced motion. Both the interface and rendering loop respect the operating system’s motion preference.
- **Let’s talk** opens the visitor’s email app with **arnihal.cs@gmail.com** as the recipient. The contact scene also offers a copy button. If clipboard access is unavailable, the address is selected for manual copying. Nothing is submitted to a server.

| About | Projects | Contact |
| --- | --- | --- |
| ![Helmet in profile](docs/preview/about.jpg) | ![Pilot in the project landscape](docs/preview/projects.jpg) | ![Nihal's portrait and email](docs/preview/contact.jpg) |

## Customize

| File | What to change |
| --- | --- |
| [src/content.ts](src/content.ts) | Name, role, public email, intro, short bio, navigation and three project descriptions. |
| [index.html](index.html) | Title, search and social metadata, preload and the no-JavaScript message. Update this alongside changes to the profile. Set an absolute social image URL when the final domain is known. |
| [src/projects/](src/projects/) | Live demos and their math. Keep the IDs in sync with the dispatcher in `index.tsx` when replacing a project. |
| [src/App.tsx](src/App.tsx) and [src/Overlay.tsx](src/Overlay.tsx) | Headings, contact behavior, navigation, camera presets and project dialogs. |
| [src/styles.css](src/styles.css) and [src/responsive.css](src/responsive.css) | Color, typography, cropping and placement for desktop, tablet, phone and short landscape screens. |
| [src/scene/timeline.ts](src/scene/timeline.ts) | Camera path and portrait alignment, in units of one chapter. Edit the wide and portrait branches together. |
| [src/scene/pilot/](src/scene/pilot/) | Procedural armor shapes, materials, wear, joint hierarchy and pose. The model uses millimetres internally with a single scale transform into metres. |
| [public/media/](public/media/) | Optimized WebP images. `reveal.webp` contains the generated likeness. When replacing an image preserve the aspect ratio, subject placement and background, then check the transitions. |
| [src/audio.ts](src/audio.ts) | Synthesized ambience and its chapter changes. |

**Editorial choices.** Nihal supplied the name, job title, email and portrait. The project descriptions and short first-person introduction describe the three interactive examples built for this portfolio. No client credits, employers, production metrics, résumé, social profiles or external project links were supplied. Review the wording before public use. The original uploaded photo is excluded. Both the personalized reveal and public email are visible to anyone with the delivered site.

## Visual implementation

[Devini’s video](https://www.youtube.com/watch?v=H2a3PpniX-c) guided the composition and pacing. The reference study used public one-second previews, so the continuous motion and soundtrack are original interpretations. Aster 01 is an original design with a panoramic amber visor. The site contains no video frames or franchise character assets.

The scroll sequence combines detailed portrait stills with an articulated 3D model. The moving camera, full-body view, flying debris, fog, surface erosion, glowing fragments and suit inspector use Three.js. The final uncovered face is an AI-generated still in the scene. The separate glTF contains the helmeted suit and its movement, without the face, background, typography or web-only dissolve shader.

The visible HTML appears first. A capable browser then loads the renderer and its prefiltered lighting. When WebGL 2 is unavailable, four compositions remain navigable and the inspector shows a still gallery. Web Audio is optional. JavaScript is required for the interactive experience. With scripts disabled, visitors still see the name, role and contact link.

## Build and verify

```sh
npm test
npm run build
npm run test:browser
npm run package
```

The browser suite automatically tries Playwright Chromium, then installed Chrome or Edge. To install isolated test browsers when needed, run `npx playwright install chromium firefox webkit`. Set `TEST_ENGINE` to `firefox` or `webkit` to select another engine. Use `PORTFOLIO_BROWSER` for a specific Chromium executable. The suite starts and stops its own local production server. For another deployment, set `PORTFOLIO_URL` to its complete base URL, including the trailing slash for a directory, or to a local `file:///` URL for the portable HTML.

| Command | Result |
| --- | --- |
| `npm run check` | Strict TypeScript validation. |
| `npm test` | Unit tests for the timeline, mesh, poses and demos. |
| `npm run build` | Type check, license generation and static production files under `dist/`. |
| `npm run test:browser` | Integration checks and screenshots in `.qa/`. Chromium also runs axe accessibility scans. |
| `npm run test:motion` | Timed forward and reverse scroll in Chromium, with idle updates, frame-time samples, chapter coverage and WebGL error checks. Run after building. |
| `npm run portable` | A fresh single-file page in `delivery/`. |
| `npm run package` | Rebuilds the site, portable HTML, source ZIP and deployment ZIP. Reopens and compares every archived file. |
| `npm run model` | Optional GLB export with a looping reach animation. Requires Chromium. Loads the export back, verifies the geometry, checks animation and renders a sample when WebGL is available. |
| `npm run lighting` | Optional regeneration of `src/scene/studio.b64` from Three.js RoomEnvironment in a WebGL 2 browser. Only needed when changing the studio environment or its format. |
| `npm run film` | Optional 20-second silent walkthrough of the production build. Requires Chromium with WebGL 2 and FFmpeg with MJPEG input and VP9 output. Set `PORTFOLIO_FFMPEG` to the executable if it is outside PATH. This also refreshes the desktop previews in this guide. |
| `npm run kit` | Optional rebuild of all five artifacts and a complete ZIP, including a directly editable source directory. Requires the model and film prerequisites. |

## Deployment and credits

Upload the static files only. No backend, build service, runtime tokens, external fonts or CDN are required. Keep the generated `assets` and `media` directories beside `index.html`. Serve WebP, WOFF2, CSS and JavaScript with their normal MIME types. Use HTTPS for the clipboard API. Publish the new assets before replacing the HTML to keep existing sessions working during updates.

[Third-party notices](public/THIRD-PARTY.txt) cover the runtime libraries, Inter and IBM Plex Mono. They are included in the hosted and offline builds. The portfolio artwork was made with the built-in image generation tool. Paths and generation prompts are recorded in [docs/artwork.json](docs/artwork.json). The separate model, video and archive outputs are generated locally and are excluded from the editable source ZIP.
