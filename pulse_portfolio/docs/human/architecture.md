# How Pulse OS works

[Editing guide](README.md) · [Test guide](testing.md) · [AI map](../ai/README.md)

The website runs in the browser. React owns the windows and controls. Vite serves the development site and produces static HTML, CSS, JavaScript, fonts and media. There is no database. Only the Home preference and desktop language are written to local storage. The contact form builds a mail draft. No message is stored on a server.

## Follow one visit

```text
index.html + vite.config.ts
  ├─ embedded boot.css, preview.webp and bios.ts → <pulse-loader>
  └─ main.tsx → first paint → import mount.tsx → React Desktop
        ├─ Wallpaper + Shortcuts + window frames
        ├─ taskbar + StartMenu + clock and volume
        └─ Boot → desktop-ready → meter completes → zoom and fade
                 ← pulse-finished → desktop controls enabled
```

1. [vite.config.ts](../../vite.config.ts) fills the HTML placeholders for the initial title, description, résumé links, preview and BIOS. It transpiles [bios.ts](../../src/bios.ts) as a standalone script. No React, fonts or external assets are needed for that first response.
2. [main.tsx](../../src/main.tsx) waits for first paint before fetching [mount.tsx](../../src/mount.tsx). There is a fallback for engines without paint timing. The entry marks `#load-error` with `data-entry` before `DOMContentLoaded`. If the entry download failed, the inline script exposes the retry link and the PDF at that point. A failed desktop import shows the same message. Retry preserves the full hash. JavaScript-disabled visitors get a direct résumé link.
3. [Desktop.tsx](../../src/Desktop.tsx) begins in boot mode. [Boot.tsx](../../src/Boot.tsx) reuses the initial loader. On simulated restart it creates a new one. The startup CSS keeps controls nearly transparent while the browser prepares them. Removing that paint work can push a stall into the transition.
4. The BIOS percentage tracks the animation timeline. It is independent of the number of bytes downloaded. A transformed green strip shows through cutouts in the BIOS canvas. The final part waits for desktop paints. Completion starts the camera on the same frame. The beam lands 62% down the wallpaper area above the taskbar. This ratio also appears in CSS, the ripple model and the zoom tests.
5. The finish event unmounts the loader and removes `inert` from the desktop and taskbar. An early skip waits for a real desktop. Reduced motion uses a static card and still wallpaper.

## Window and navigation model

| Responsibility | Owner |
| --- | --- |
| App IDs, English and Bengali labels, shortcut order, dialog sizes and bounds | [windows.ts](../../src/windows.ts) |
| Stable public hash and project ID ↔ array position | [navigation.ts](../../src/navigation.ts) |
| Frame array, active frame, focus, drag, resize, minimize, close and browser history | [useWindows.ts](../../src/useWindows.ts) |
| Rendering, power modes, taskbar, keyboard shortcuts and volume | [Desktop.tsx](../../src/Desktop.tsx) |
| Start, nested menus and language choices | [StartMenu.tsx](../../src/StartMenu.tsx) |
| Icon selection, multi-drag and touch distinction | [Shortcuts.tsx](../../src/Shortcuts.tsx) |
| Safe reads and writes for `showHome` and `desktopLanguage` | [preferences.ts](../../src/preferences.ts) |

Each frame holds an ID, bounds, two flags and stacking order `z`. The highest visible frame is active. Launch restores an existing frame or appends one. Minimizing keeps internal form and scroll state. Closing removes it. Navigating to a different project remounts the reader, so its scroll and chapter reset.

| URL fragment | Destination |
| --- | --- |
| Empty | Home unless `showHome` is `no` |
| `#/desktop` | Desktop with no visible windows |
| `#/home`, `#/about`, `#/work` | Home, About Me and Portfolio |
| `#/project/1` | Work entry with ID 1. Unknown numbers fall back to the first card. |
| `#/resume`, `#/contact`, `#/network`, `#/trash` | PDF prompt, Contact, Network and Recycle Bin |
| `#/info`, `#/shutdown`, `#/winamp`, `#/arcade` | About this site, simulated shutdown, player and arcade |

An ordinary launch pushes a history entry. Focus and hide can replace it. Back and Forward restore without writing another entry. The screen saver is an overlay and preserves the active window. The simulated power controls affect only the page.

## Page content

[Data](../../src/data.ts) and [content types](../../src/content.ts) define the editable profile, work and timeline. [Home](../../src/Home.tsx) supplies the TV, gallery, timeline, process demo and contact section. [Personal](../../src/Personal.tsx) provides shared identity, social links, contact form, individual profile apps and dialogs. [Explorer](../../src/Explorer.tsx) owns the folder, selection and sorting. [Project](../../src/Project.tsx) owns the reader. Its four sections match the order of the chapter buttons. The listing sorts an array of positions so the original data remains stable.

## Rendering and input

- [desktop.css](../../src/desktop.css) sets global layout. At 720 CSS pixels and below, sizable apps fill the work area. The taskbar changes from 30 to 48 CSS pixels. Phone dialogs remain centered. [windows.ts](../../src/windows.ts) uses the same thresholds. Home, Personal and Explorer also use container queries, so try resizing a window inside a large desktop.
- [skins.css](../../src/skins.css) loads last. Small bitmap sheets reproduce complex controls during the first paint. [Icon.tsx](../../src/Icon.tsx) shares sheet coordinates with the icon renderer. See [the artwork guide](../../ASSETS.md) when a CSS edit appears to have no effect.
- [Wallpaper.tsx](../../src/Wallpaper.tsx) caches the pixel grid on resize. [ripples.ts](../../src/ripples.ts) models normalized positions and elapsed milliseconds. React does not rerender on every pointer event. Moving the mouse across the trace and touching open wallpaper should both work. Touching a shortcut can also begin a drag.
- [Extras.tsx](../../src/Extras.tsx) contains the player, screen saver and arcade. Keep input handlers, timers, audio resources and animation frames scoped to their owning components. The game pauses when inactive. Avoid changing unrelated accessories during a content edit.

## Adding a desktop app

Register the ID and title in `windows.ts`, add its initial size and decide whether it is a dialog. Choose explicitly whether to list it in Start or the desktop. Supply its renderer in `Desktop.tsx` or the appropriate personal app. Check its icon mapping, translated label and keyboard focus. Test direct entry, Back and Forward, taskbar restore, close, small screens, rotation and cleanup. Update this route table and any affected appearance references.
