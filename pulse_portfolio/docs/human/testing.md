# Testing, backups and recovery

[Editing guide](README.md) · [বাংলা](bangla.md) · [Architecture](architecture.md) · [Last verification](verification.md)

Run these commands in the folder with [package.json](../../package.json). Use Node 24, npm and an installed Chrome browser. A fresh copy needs `npm ci` first. In Windows PowerShell use `npm.cmd` and `npx.cmd` if scripts are blocked. Keep dependencies installed while a local server is in use.

## A normal change

1. Run `npm run backup` before editing. Save a known working copy separately.
2. Use `npm run dev` to see edits and `npm run test:smoke` in a second terminal for a short desktop and phone check.
3. Run `npm run check`. It stops at the first unsuccessful stage. A successful run checks the production files in a browser.
4. Run `npm run test:visual` on the reference setup. Review any image differences below.
5. When you need fresh ZIPs, run `npm run package`. This rebuilds and verifies both archives. It does not repeat the browser checks.

### What each command covers

| Command | Purpose |
| --- | --- |
| `npm run typecheck` | TypeScript checks for the app, configuration, typed scripts and tests. |
| `npm run validate` | Check required data, links, project IDs, filenames including case, local assets and the résumé PDF signature. External destinations are not contacted. |
| `npm run check:docs` | Check local Markdown paths and npm script names in the guides. |
| `npm run build` | Type checking, content validation and Vite output in `dist/`. |
| `npm test` | All behavior tests on the development server. |
| `npm run test:built` | All behavior tests on the current contents of `dist/`. Build first whenever the source changes. |
| `npm run check` | Build, documentation validation and the complete production behavior suite. |
| `npm run test:visual` | Fresh build plus a separate Windows Chrome comparison with 16 reference images. |

The [development configuration](../../playwright.config.ts) uses a running project on port 5192 or starts one. When Vite reports an existing process, use the address already printed. Confirm it serves this folder before testing. A different application on that port can produce misleading results. The [production configuration](../../playwright.build.config.ts) uses a separate preview on 5193 and refuses an occupied port. Run the production and visual commands one after the other. To stop a server you started, use Ctrl+C in its own terminal.

### Run only the affected tests

Use a file path after `--`, for example `npm test -- tests/explorer.spec.ts tests/model.spec.ts`. Replace `npm test` with `npm run test:built` to target a fresh build.

| Concern | Tests in [tests/](../../tests/) |
| --- | --- |
| Both photos, touch, channels, preferences, history and blocked storage | [smoke](../../tests/smoke.spec.ts) |
| Window bounds, permanent routes, menus and desktop interactions | [model](../../tests/model.spec.ts) and [desktop](../../tests/desktop.spec.ts) |
| Project folder, details, ordering and reader | [explorer](../../tests/explorer.spec.ts) |
| CV, employer details and contact information | [profile](../../tests/profile.spec.ts) |
| Portrait, landscape, small dialogs, menus and text clipping | [responsive](../../tests/responsive.spec.ts) |
| First paint, progress continuity, zoom, wallpaper and touch | [first-frame](../../tests/first-frame.spec.ts), [zoom](../../tests/zoom.spec.ts) and [motion](../../tests/motion.spec.ts) |
| Optional apps | [extras](../../tests/extras.spec.ts) |
| Failed first script or desktop download, retry and JavaScript turned off | [recovery](../../tests/recovery.spec.ts) |

Some checks intentionally assert specific facts from the owner’s CV. For a real CV change, verify the new facts independently before updating these assertions. Keep the project ID and existing URL when a title changes.

## Browser and phone checks

The default is installed Chrome, with one worker to reduce memory pressure. To exercise other engines, install the Playwright builds once and run them separately. Example for PowerShell after a build follows.

```powershell
npx playwright install firefox webkit
$env:BROWSER_CHANNEL = 'firefox'
npm run test:built
$env:BROWSER_CHANNEL = 'webkit'
npm run test:built
Remove-Item Env:BROWSER_CHANNEL
```

Installed Edge uses `msedge`. The visual comparison always uses Chrome. The continuous touch injection test uses the Chromium protocol. Refer to the run summary for any skipped checks. Emulation covers touch, viewport changes and rotation. A WebKit run on Windows does not establish that the site was tested on an iPhone.

For a device check before publication, use a private preview available to the device. Open a new session, wait through startup, tap a project, use Back and Forward, rotate with a window open, test the wallpaper with a swipe, and verify the CV can be opened. Check one keyboard-only journey and the reduced motion setting. Check Contact without sending an email.

## Review a visual difference

The [visual spec](../../visual/portfolio.spec.ts) fixes the clock, locale, time zone, pixel ratio and motion settings. [Reference PNGs](../../visual/baseline/) cover Home, About, Portfolio, project 1, Contact and Start on desktop and phone, plus the TV and profile byline on both. The reference sizes are 1536 × 730 and 390 × 844. The reference comes from the site before the maintenance changes. See [versions and results](verification.md).

1. Check the expected, actual and diff files under `test-results/visual/`. Copy any evidence you need before the next run. Chromium, fonts, GPU drivers and operating systems can change how text or shadows render.
2. Confirm the requested change explains the difference. Check cropping, spacing, wrapping and overflow on both layouts. Fix accidental changes in the source. The comparison permits zero differing pixels after color comparison. Only Start uses a color threshold of 0.005 for tiny variations in the avatar shadow observed on the original site.
3. For an approved Home change, first run `npm run test:visual -- --grep "home"`. Back up the old references. When the visible change is intentional and reviewed, run `npm run test:visual -- --grep "home" --update-snapshots=all` on the reference setup. This updates the Home, TV and byline captures. Review the changed PNGs and rerun the full comparison. Keep unrelated references unchanged.

## If a test fails

- Start with the first failure and the full command output. Inspect `test-results/dev/` or `test-results/built/` before running again. For a local trace use `npm test -- tests/smoke.spec.ts --trace on` and `npx playwright show-trace "path/to/trace.zip"`. Traces and screenshots may include personal information.
- Run the same test alone and then with the full suite. For an intermittent failure, add `--repeat-each=3`. A passing retry alone cannot establish a fix. Check for stale output, blocked browser installation, unavailable ports and memory pressure.
- For a loader issue, inspect the document and first paint before the desktop mounts. If a deployed site shows the retry link, check that the HTML and the hashed JS files come from the same build and that the server responds with JavaScript at those asset URLs. Other UI tests use [visit](../../tests/helpers.ts) to wait for the interactive desktop. Preserve this distinction.
- For a missing image, check filename capitalization and the leading slash. If the build fails, correct the reported source file. A previously built preview may still show old content.

## Optional local Git history

A ZIP is useful for moving computers. A local Git commit also records which lines changed. Run `git status --short` first. A file marked `??` is untracked and will be absent from `git diff`. Check that you are inside this project's own repository before staging any files. If your extracted ZIP has no repository, you can initialize one with `git init` in its root.

After checking the files for private drafts or secrets, stage only the files you intend to save. Review `git diff --cached --stat` and `git diff --cached` before making a local commit. For the first revision, include the source, assets, lockfile, configuration, guides and tests. A commit does not upload your work. The [ignore list](../../.gitignore) excludes dependencies, builds, private environment files, test output and delivery archives. [Git attributes](../../.gitattributes) preserve the exact bytes of the photos, screenshots and PDF across platforms.

## Restore without losing work

`npm run backup` creates `delivery/source-<UTC timestamp>.zip` without building. It can capture a broken edit for diagnosis. Use a known working backup for restoration. The [archive script](../../scripts/package.mjs) lists root files explicitly and includes `src/`, `public/`, `scripts/`, `tests/`, `visual/` and `docs/`. Review that list when adding a new root file or directory. Hidden files and symbolic links in the included directories stop packaging for review. Dependencies, generated builds, Git history, local test output and earlier archives are excluded.

1. Save the current working folder and any untracked files. Keep the backup outside the working folder too.
2. Extract the **source** ZIP into a new, empty folder. Find `package.json` there. A static ZIP is for hosting and cannot restore the editable source.
3. Run `npm ci`, then `npm run check` with the other preview on 5193 stopped. Run the visual comparison on the reference machine.
4. Open the restored site. Copy back only the files you meant to recover or continue working in the restored folder. Retain the previous folder until all personal edits are accounted for.

The archived CV and photos are private. Share only with the owner’s permission. A local ZIP on the same drive alone cannot protect against a lost computer.
