# Verification report

Checked locally on Windows with Node.js 24.16.0. The project runs entirely from static files. Test scripts start their own loopback server or open the local HTML directly. No email was sent and the test clipboard is isolated from the operating system.

## Application

| Check | Evidence and coverage |
| --- | --- |
| TypeScript and production build | `npm run build` passes strict type checking, rebuilds licenses and produces a relative-path Vite bundle. |
| Unit tests | All six tests in [unit.test.mjs](../tests/unit.test.mjs) pass. They cover all chapters, both aspect ratios, reversible camera samples, posed geometry, cleanup, Kepler’s equation, independent rhythm steps and shortest paths including unreachable goals. |
| Browser engines | [browser.mjs](../tests/browser.mjs) exercises Chromium, Firefox and WebKit via Playwright. The suite collects uncaught errors, HTTP errors and requests to external hosts. |
| Keyboard and pointer | Main navigation, project skip link, Page Up and Page Down, deep links, history, return to top, focus return, dialog cancellation, model preset buttons, drag and zoom. During a transition, hidden controls leave the focus order. |
| Mobile layouts | Emulated touch at 390 × 844, rotation to 844 × 390 and compact layout at 320 × 568. Checked menu focus, closing, a project interaction, rotation continuity, the suit viewer and landscape controls. Also inspected 1024 × 768, 1280 × 720, 1366 × 768 and 1440 × 900 desktop captures. |
| Demos | After loading the production page, the test browser disconnects before opening any demo. It checks Orbit speed and reset, transport controls, Pulse grid editing, arrow keys, tempo and playback, Atlas walls, movable endpoint, path length and resets. Audio contexts close when leaving a demo. |
| Accessibility | Ten automated Chromium axe checks using WCAG A and AA tags reported zero violations. These checks supplement keyboard and focus tests. They do not establish full conformance or substitute for a screen reader review. |
| Contact | Both email links point to `mailto:arnihal.cs@gmail.com`. Clipboard tests cover success and denial with selection fallback. Sending depends on the visitor’s mail app. |
| Fallbacks | Tested reduced motion at start and after toggling, unavailable WebGL, loss of the active WebGL context, still viewer, corrupt opening image, browser without Web Audio and sound off on first load. With JavaScript disabled, the name and mail link remained visible. |
| Privacy | The optimized closing portrait and public email are part of the site. The input photograph, video frames, private data files and test browser profiles are excluded. Assets are served locally. |

## Visual review

The reference study used public preview frames from [the linked video](https://www.youtube.com/watch?v=H2a3PpniX-c). Camera timing was reconstructed from those frames. The garment, material details, code, typography, portraits and sound design are specific to this project.

| Scene | Result |
| --- | --- |
| [Home](preview/home.jpg) | Amber visor, gold name, role and an explicit scroll invitation on black. |
| [About](preview/about.jpg) | A side view with cooler lighting leaves room for the practice statement. |
| [Projects](preview/projects.jpg) | A live 3D pilot, drifting debris and fog frame three working demos. |
| [Contact](preview/contact.jpg) | The bright final portrait uses the supplied face reference. The contact details stay in HTML. |

The 20-second, 1440 × 900 WebM uses 600 frames from the production page at 30 fps. The capture script paces the browser animation clock, so this recording demonstrates composition and sequencing. It is not a benchmark. The file was opened in Chromium, decoded and inspected at 24 time positions in both directions. The soundtrack is silent. Site visitors can opt into the synthesized ambience.

## Rendering and model

- Vite reports about 84 kB of compressed entry JavaScript and 9 kB of compressed CSS. The 3D code and studio lighting are separate. WebGL is initialized only after the initial screen appears. The inspector’s controls load on demand.
- Precomputing the studio environment removed a per-visit lighting pass. In representative local Chromium runs the main 3D initialization task went from roughly 610 ms to 130–160 ms. These figures vary with machine load and graphics drivers.
- Stationary views reuse text and image layout. Ambient draws are capped near 30 fps at rest. The scene stops behind a dialog and when the document is hidden. Motion reduction uses static chapter views. The live model can still be opened deliberately.
- In the local 1440 × 900 Chromium motion check, precompiling the shaders reduced the longest observed first-pass frame interval from 266 ms to 34 ms. The ten-second run averaged 58 fps, with a 17 ms median and 18 ms 95th percentile. The stage registered zero idle DOM mutations and no WebGL errors. Run `npm run test:motion` to repeat on another machine. This sample does not guarantee a frame rate on other devices.
- `npm run model` exports the actual pilot as a glTF 2.0 binary with **24 meshes, 92,516 triangles, a 2.022 m bounding height and a 4.425 s loop**. The check reloads it with GLTFLoader, compares geometry totals, samples the right forearm midway through the reach and confirms it returns to rest.
- The exported paint uses a tangent-space normal map for compatibility. The exported model was rendered after import. Independent Khronos glTF Validator results were **0 errors, 0 warnings and 0 informational findings**.

## Delivery checks

1. Each ZIP was decompressed and every entry was compared with its input. Inspection confirmed that the source package omits dependencies, caches, temporary folders, private paths and the original photograph.
2. The two archives were extracted to separate directories in a new temporary folder. From the extracted source, `npm ci`, `npm test` and `npm run package` succeeded. All 17 production files and the single-file HTML matched the original build byte for byte.
3. The deployment ZIP was served from a local `/nihal/` subdirectory. The full Chromium browser suite passed, including deep links, interaction tests, resource containment and ten accessibility scans.
4. The portable HTML passed Chromium’s browser checks and ten accessibility scans directly using a `file:///` URL. This is the version for opening the site without a web server.
5. The combined ZIP includes the editable source tree, the portable page, the WebM walkthrough, the GLB, the static deployment ZIP and a short opening guide. The kit script compares every entry with the original bytes after decompression.

## Scope

The three projects were created for this portfolio. The personal introduction and descriptions are editable drafts based on those demos. The animated pilot is an original character design. The high-detail portraits and uncovered face are still images used alongside the live model. Tests used desktop browser engines and emulated phone sizes, without physical iPhone or Android hardware. Nothing was published to a public host.

See the [handoff guide](../README.md) for commands, prerequisites, browser selection, folder layout and customization.
