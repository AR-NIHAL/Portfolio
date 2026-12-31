# Pulse OS · Personal portfolio implementation plan

Build a personal site that feels like using a small Windows XP-era desktop. The first screen after boot is Ashikur Rahman Nihal’s Home window. A visitor should be able to view a project, start an email or download a résumé in two actions from Home. Use the [reference site](https://iqbalsurya.com/) and the supplied 3:05 recording as visual references. The recording includes browser chrome, other tabs and the host computer’s taskbar. Those are outside the site.

## Reference and acceptance targets

| Recording time | What to match | How to verify |
| --- | --- | --- |
| 00:06–00:11 | Cream CRT, BIOS progress, green glow and camera push into the screen | Reload in a fresh tab. Click or use the keyboard to skip. |
| 00:12–00:21 | Deep blue dotted waveform desktop, two columns of shortcuts, green Start, active blue window, silver hero and inset TV | Compare at about 1536 × 730 CSS pixels, excluding the browser frame. Home starts near (116, 12), about 920 px wide. |
| 00:22–00:58 | Intro, five work entries, skills gallery, tools, timeline, process, services and contact | Scroll inside Home. Check thumbnail, carousel, service, monitor and contact controls. |
| 01:02–01:34 | About, file explorer, project details, résumé prompt | Launch from the desktop and from Start. Check focus order, task buttons and both PDF options. |
| 01:36–02:05 | Desktop after closing or minimizing windows | Verify that desktop shortcuts remain available and minimized windows keep their content. |
| 02:20–03:04 | Starfield, speaker popup, Start submenus and accessories | Exercise controls by keyboard and pointer, then return to the desktop. |

## Technical choices

| Layer | Tool | Application |
| --- | --- | --- |
| UI | React 19 and strict TypeScript | Model each window by an ID, bounds, visibility and stack position. Share one set of actions between shortcuts, taskbar, Start and links. |
| Build | Vite, npm and the lockfile | Run locally with hot reload and produce a static dist/ bundle. Use Node 24 for the tested setup. |
| Startup | Three.js for the scene, Canvas 2D and Web Animations in the browser | Pre-render the desk with the CRT plane as the projection surface. Draw the BIOS and animate the view into the live wallpaper. Allow skip and reduced motion. |
| Desktop | Canvas, CSS and pre-rendered icons and controls | Render the oscilloscope, halftone dots, classic icons, window buttons, brushed metal and plastic bezels. Keep text and controls in the DOM. |
| Content | Typed data, local WebP images, SVG, PDF and Noto Sans variable fonts | Keep CV details and implementation examples easy to replace. No CMS account or API key is needed. |
| Routing and state | URL hashes, React state, browser storage | Preserve the destination through startup. Keep window changes inside the app. Remember Home and desktop language preferences. |
| Sound and extras | Web Audio, Canvas and browser APIs | Play generated audio only after an action. Keep effects, games and shutdown inside the page. |
| Quality | TypeScript build and Playwright | Check wide, short and phone layouts, window controls, navigation, downloads and keyboard use. |

## Phase-by-phase implementation

### 1. Inventory and scaffold
- Measure the site viewport in the recording. Record margin, type, hierarchy, animation and opening behavior. Separate the browser and OS borders from the page.
- Initialize React, Vite, strict TS, local fonts, an asset directory and clean scripts. Keep the lockfile under version control.
- Model the CV identity, links, project summaries, chronology and file paths in `src/data.ts`.
- Exit when the app loads on localhost, assets resolve, and the site does not need a remote data source.

### 2. Desktop foundation
- Draw the dark-to-cobalt graticule, animated green trace and noise in a standalone layer. Keep the foreground interactive during animation.
- Match 00:21–00:29 of the second recording. Track mouse, pen and touch in desktop coordinates. Bend the grid locally and send two fading waves from each beam crossing. Keep touch scrolling within open windows and desktop icon dragging intact.
- Lay out desktop shortcuts in column order. Build the taskbar, Start menu, nested choices, tray, clock and volume. Use crisp pixel-inspired icons with text labels.
- Implement a reusable window frame with focus, drag, resize, minimize, restore, maximize and close. Constrain bounds on viewport changes. Use a full-width frame on small screens.
- Exit when the user can switch between several windows without losing scroll state or trapping the title bar offscreen.

### 3. Startup and motion
- Build the computer scene in parallel with the desktop. Animate the memory check and progress segments, power the CRT and zoom through the screen.
- Follow 00:13–00:17 of the second recording. Show a BIOS screen as the page loads, then zoom through the CRT into a horizontal green line. Fade in the desktop followed by its windows. Run the sequence on every full page load and preserve direct links, including `#/desktop`. Use a short static loading screen for reduced motion. Use the same pre-rendered computer on all devices, including those without WebGL.
- Send the live BIOS, critical styles and first computer image in the HTML. Keep the app stylesheet and JavaScript out of the first paint. Check that the meter advances before the app arrives, that early taps are remembered and that the canvas stays in place when React mounts.
- Animate a single green strip underneath the segmented BIOS canvas. Keep it moving while the desktop styles and icons load. Wait for the first desktop paints before finishing the meter. Render the icon sheets, TV and window trim ahead of time to avoid expensive first-use drawing.
- Start the zoom on the same frame that the bar reaches 100%. As the trace opens, level the screen, then align the trace to 62% of the wallpaper height. Crossfade as the glass covers the viewport. Prepare the controls and wallpaper before that fade so they are ready at handoff.
- Exit when startup reliably reaches Home without interaction, can be skipped and can be replayed from Start.

### 4. Home broadcast
- Match the silver hero, centered two-line headline, short introduction, red and silver action buttons and recessed TV with the supplied coding photo, scanlines, green LED, caption and controls.
- Follow with profile notes, a blue feature lineup, a clickable gallery, tools grid, career and education timeline, process demonstration, interactive services and a final project invitation.
- Route every primary action to the same windows as the desktop. Retain ordinary scrolling inside Home.
- Exit when resizing Home reflows the content and every featured item opens the correct detail.

### 5. Projects and personal apps
- Build the Explorer toolbar, address, tasks pane, thumbnail/detail modes, selection, status area and project reader. Explain each workflow and list its tools. Link Online Exam Evaluator and BMI Buzz to the CV repositories. Label WhatsApp automation, social media marketing and point of sale as SpaGreen implementation work.
- Create the profile, experience, résumé actions, contact options, network and recycle bin. Use a mail link and copy action so there is no server to maintain.
- Exit when all five entries open, the résumé can be viewed and downloaded, and email actions use the configured address.

### 6. Accessories and interaction details
- Add the small music player, audio controls, screensaver and arcade accessory. Provide an exit from each. Keep the computer shutdown simulation reversible.
- Add working keyboard shortcuts, Start choices, hover feedback and alternate access by touch. Respect the user’s motion preference.
- Exit when menus dismiss cleanly, playback stops when closed, and the desktop can be restored from every accessory.

### 7. Validation
- Run `npm run check` and `npm run test:visual`. Review screenshots at 1536 × 730, a standard laptop size and a 390 px phone. Check cold loads, reloads, mobile tapping, rotation, keyboard skip and reduced motion. Verify that the display covers all four corners and the line lands within two CSS pixels of its target.
- Compare hero width, line breaks, silver finish, TV crop, window positions, icon spacing, wallpaper and taskbar against the footage.
- Check direct links, Back, resize bounds, Escape, tab focus, touch, menu selections, offline assets, printable PDF, lost audio and missing media. Review browser errors.
- Exit when the production build and browser checks pass. Record remaining differences in the handoff.

### 8. Personalization and publication
- Keep the identity, dates, links and résumé in sync with the supplied CV. The site uses the supplied portrait, coding photo and original illustrated covers. Review the linked PDF, email, address and phone number before enabling public access.
- Validate the mail recipient, outbound profiles, link previews and contact flow. Test on a physical phone and a second browser. Verify consent for every published quote, image and project.
- With hosting approval, connect the repository to a static host such as Cloudflare Pages, Netlify or Vercel. Use the project root, `npm ci && npm run build` and output directory `dist`. Deploy a private preview first, check deep links, then attach the domain and verify HTTPS. Keep the last deploy available for rollback.
- Exit when the owner confirms the production content and the live domain passes the same smoke checks.

### 9. Maintenance and future edits

- Keep project numbers permanent and keep workflows with their work entries. Derive metadata and the two fallback CV links from the profile.
- Test both the development server and the built site. Compare the desktop and phone screenshots with the pre-change references. Check Back and Forward, disabled storage, motion preferences and the fallback if a module fails.
- Use [the human guide](docs/human/README.md) and [the AI handoff](docs/ai/README.md) to find the owning module and the smallest set of relevant tests.
- Save a timestamped backup before changing files and verify a clean extraction before distribution.

## Historical CV and startup checks

These results predate the photo and maintainability changes. See the [current verification report](docs/human/verification.md).

| Check | Observed result |
| --- | --- |
| Production build | TypeScript and Vite passed. The SHA-256 checksum of the served résumé matches the supplied DG.pdf. |
| Chrome | 34 tests passed, covering desktop controls, touch, accessibility preferences, deep links, content, downloads, startup and wallpaper interaction. |
| WebKit and Firefox | 16 focused tests passed in each engine. These cover first paint, zoom geometry, a deliberately rounded animation clock, the CV, project navigation and responsive layouts. |
| Direct startup checks | Desktop, Pixel 7, iPhone 13 and iPad browser profiles reached the desktop. Reload, rotation, skip and reduced-motion checks passed. Five additional mobile WebKit starts reached the zoom. |
| Delayed scripts | With the first script held for 2.7 seconds, the green fill moved forward throughout the wait on desktop and phone. The reported 100% and camera start occurred on the same animation frame. |

All device profiles above use browser emulation on Windows. These checks do not predict exact frame times on a specific phone or under heavy load. To repeat the focused tests after switching browser engines, run `npm test -- tests/first-frame.spec.ts tests/zoom.spec.ts tests/profile.spec.ts tests/responsive.spec.ts tests/explorer.spec.ts`.

## Local workflow

The local implementation includes the personalized CV, pre-rendered artwork, TypeScript build and Playwright regression tests. See the [recorded demo](docs/portfolio-motion.webm), [desktop](docs/desktop.png), [phone](docs/mobile.png) and [startup](docs/startup.png) previews. Physical-device testing, release review, hosting and domain setup remain separate from the local build. The [editing guide](docs/human/README.md) lists the content files and artwork.

The tests use installed Chrome by default. To run them with Edge on Windows, set the PowerShell environment variable `$env:BROWSER_CHANNEL = "msedge"` before testing.

```sh
npm ci
npm run dev
npm run build
npm test
npm run preview
```

Use the localhost address printed by Vite. To share a project, open its viewer and copy the URL with its hash. Serve the site at a domain root because media uses root-relative paths. Build output is disposable. Make changes in src/ and public/.
