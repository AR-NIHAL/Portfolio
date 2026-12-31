# Pulse OS · AI codebase map

Read [AGENTS.md](../../AGENTS.md) first. For exact behavior use the current source and tests. [PLAN.md](../../PLAN.md) describes the original design and contains historical results. An old demo can show the former skyline.

## Smallest useful context by request

Paths below are relative to the repository root. Tests in the right column are relative to `tests/`.

| Request | Read / edit | Focused checks |
| --- | --- | --- |
| Identity, professional history, projects or photos | `src/data.ts`, `src/content.ts`, `public/art/`, `public/resume.pdf` | `profile.spec.ts`, `smoke.spec.ts`, `explorer.spec.ts` |
| Home TV, gallery or timeline | `src/Home.tsx`, `src/home.css`, `src/skins.css` | `desktop.spec.ts`, `responsive.spec.ts`, visual Home, TV and byline |
| Folder and project reader | `src/Explorer.tsx`, `src/Project.tsx`, `src/explorer.css`, `src/navigation.ts` | `explorer.spec.ts`, `model.spec.ts`, `smoke.spec.ts` |
| Contact, About, Network, dialogs | `src/Personal.tsx`, `src/personal.css`, `src/windows.ts` | `profile.spec.ts`, `desktop.spec.ts`, `responsive.spec.ts` |
| Startup or initial HTML | `index.html`, `vite.config.ts`, `src/bios.ts`, `src/boot.css`, `src/main.tsx`, `src/mount.tsx`, `src/Boot.tsx`, `src/startup.css` | `first-frame.spec.ts`, `zoom.spec.ts`, `recovery.spec.ts` on dev and production |
| Window lifecycle, focus, history | `src/Desktop.tsx`, `src/useWindows.ts`, `src/navigation.ts`, `src/windows.ts` | `model.spec.ts`, `desktop.spec.ts`, `smoke.spec.ts` |
| Shortcuts, Start, preferences | `src/Shortcuts.tsx`, `src/StartMenu.tsx`, `src/Icon.tsx`, `src/preferences.ts`, `src/desktop.css` | `desktop.spec.ts`, `smoke.spec.ts`, `responsive.spec.ts` |
| Wallpaper, touch, reduced motion | `src/Wallpaper.tsx`, `src/ripples.ts`, `src/Shortcuts.tsx` | `motion.spec.ts`, `zoom.spec.ts`, desktop group drag |
| Player, arcade or screen saver | `src/Extras.tsx`, `src/extras.css`, `src/Desktop.tsx` | `extras.spec.ts` |
| Tooling and archives | `package.json`, lockfile, `*.config.ts`, `tsconfig*.json`, `scripts/` | Fresh extraction, `npm ci`, `npm run check`, `npm run package` |

## Contracts that cross files

- The first HTML carries an inline preview and a standalone custom element. Keep `bios.ts` free of imports. The initial module sets the `data-entry` marker before `DOMContentLoaded`. A missing marker triggers recovery. React signals `desktop-ready`. The loader emits `pulse-finished`. Preserve early skip, the fallback PDF, reduced motion and the 62% beam alignment.
- Public project numbers are permanent. Inside React, `index` is the array position. Convert only at the URL boundary. Browser history traversal restores state without pushing a new entry. Home at the bare root honors `showHome`. Explicit hashes override it.
- Keep `.desktop` and `.taskbar` siblings. `.desktop.booting + .taskbar` participates in the reveal. A minimized app remains mounted. A closed app releases effects. A project change remounts the reader with its new key.
- The shared avatar and first TV photo are separate PNGs. Keep the site owner’s original files. The artwork generator writes WebPs. The skin generator writes both image tiles and matching CSS coordinates. Check [ASSETS.md](../../ASSETS.md) before regenerating anything.
- CSS containers follow window width. Touch users get one-tap project opening. Pointer dragging and keyboard selection are distinct interactions. A layout change needs wide, narrow and rotated checks.
- A change to the owner’s real contacts, CV or work attribution is a content decision. Preserve the distinction between personal repositories and employer implementations. Confirm unclear facts with the owner.

## Verification and handoff

Run `npm run test:smoke` for the short loop. For a focused check, use a command such as `npm test -- tests/first-frame.spec.ts tests/zoom.spec.ts`. Finish with `npm run check`. The separate screenshot command uses a specific Windows and Chrome reference. Inspect actual, expected and diff images. Never approve a change by simply regenerating baselines.

Report changed files and behavior, how the owner can repeat the edit, tests run and known limits. When changing workflow or file locations, update the matching guide and run `npm run check:docs`. If adding a new top-level file or directory needed by the source ZIP, update [the packaging manifest](../../scripts/package.mjs). Local QA folders and installed modules are disposable.

## Reusable request for a new chat

> Read AGENTS.md and docs/ai/README.md in this project. I want to change [one thing]. Keep [specific screens, links or behaviors] unchanged. Inspect current work first and preserve my edits. Make the smallest coherent change. Verify the affected desktop and phone flows, run the project checks, and tell me what changed, what passed and what you could not verify.
