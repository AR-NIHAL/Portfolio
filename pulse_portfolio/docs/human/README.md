# Editing Pulse OS

[বাংলা নির্দেশিকা](bangla.md) · [Architecture](architecture.md) · [Testing and recovery](testing.md) · [AI instructions](../../AGENTS.md)

## First five minutes

1. Open the folder that contains [package.json](../../package.json). Use Node 24 and a terminal there. A new computer needs `npm ci` once. That command re-creates `node_modules/` from the lockfile.
2. Run `npm run dev`. Open the URL it prints, normally [127.0.0.1:5192](http://127.0.0.1:5192/). Leave this terminal running.
3. In a second terminal, run `npm run backup`. Copy the new `delivery/source-<timestamp>.zip` to a private location. If you use Git, inspect `git status --short` and save a known working revision before editing.
4. Make one change. Save it and check both a wide screen and a narrow one. Run `npm run test:smoke` with Chrome installed.
5. Run `npm run check` for the full release checks. Compare the design with `npm run test:visual` on the reference setup. For intentional content edits, see [reviewing differences](testing.md).

The editing copy, static build and archives are separate. Saving a source file changes the live development preview. Recreate the shareable ZIPs with `npm run package`.

## Find the right file

| I want to change | Start here | Check next |
| --- | --- | --- |
| Name, role, location, time zone and bio | `profile` and `city` in [data.ts](../../src/data.ts) | Home, About, Start, browser tab and BIOS. Review the two paragraphs in `letter` for matching details. |
| Phone, email or social links | `profile.phone`, `email` and `links` | [Personal.tsx](../../src/Personal.tsx) supplies Contact and Network. A local number beginning with 0 currently gets Bangladesh’s +880 prefix when dialed. |
| Shared portrait | `profile.portrait` → [profile.png](../../public/art/profile.png) | [desktop.css](../../src/desktop.css) controls the close crop on `.avatar`. Check About, Start and the Home byline. |
| First TV picture | `profile.tvPhoto` → [coding.png](../../public/art/coding.png) and `tvAlt` | [Home.tsx](../../src/Home.tsx) shows channel zero. Use a wide photo and keep the lower third clear for captions. |
| Résumé | Replace [resume.pdf](../../public/resume.pdf) with a valid PDF at the same path | Verify About download, both options in the résumé dialog and the no-JavaScript link. |
| Employers, education, competencies | `experience`, `education`, `skills`, `tools` and `letter` | The first education row supplies the degree in About. Home shows the timeline in the order given. |
| Portfolio contents | `projects` in [data.ts](../../src/data.ts) | See the project recipe below. |
| Gallery, process and services | `gallery`, `steps` and `services` | Verify lightbox navigation, Notepad, preview images, touch and keyboard. |
| Home spacing or typography | [home.css](../../src/home.css) and [Home.tsx](../../src/Home.tsx) | Resize the window inside the desktop too. Content uses the window width. |
| Desktop labels, shortcut list, new windows | [windows.ts](../../src/windows.ts), [Desktop.tsx](../../src/Desktop.tsx), [StartMenu.tsx](../../src/StartMenu.tsx) | Read the [architecture notes](architecture.md) before changing window logic. |
| Startup or moving background | [bios.ts](../../src/bios.ts), [boot.css](../../src/boot.css), [Wallpaper.tsx](../../src/Wallpaper.tsx), [ripples.ts](../../src/ripples.ts) | Keep startup, reduced motion and pointer tests green. |
| Artwork and XP controls | [ASSETS.md](../../ASSETS.md) | The last stylesheet, [skins.css](../../src/skins.css), uses pre-rendered images. |

## A small edit

To change the professional summary, edit only the quoted value of `profile.bio`. Keep the comma at the end of the line. If your sentence contains an apostrophe, enclose the string in double quotes. Save and inspect the first paragraph of Home and About. The shorter search description uses `profile.summary`.

No text editor changes the content of the PDF. Update the PDF separately if your actual CV changes.

## Adding or reordering a project

1. Place an image under `public/art/` with a simple lowercase filename. For `public/art/example.webp`, use the URL `/art/example.webp`. Match capitalization exactly.
2. In [data.ts](../../src/data.ts), copy a complete personal project object within `projects`. For a work implementation, start with the matching implementation shape in [content.ts](../../src/content.ts). Only reuse the shared `spaGreen` fields if that is the correct employer, period and role.
3. Assign the new entry an unused positive integer `id`. Keep existing IDs even if you change the display order. Never reuse a retired ID for different work.
4. Update the title, date, category, image, tools, description, detail and workflow. A workflow step is a pair of a short title and an explanation. Keep at least one step and one tool. Use the real GitHub URL or an empty string for a private project. Implementation entries have an employer and no repository link.
5. Save and open the new hash URL. For example, ID 6 is `#/project/6`. Verify the Home card, TV channel, folder, reader, Next, Back and Forward. The positions of cards and channels follow array order. The URL uses the stable ID.
6. Run `npm run validate`, then `npm test -- tests/explorer.spec.ts tests/model.spec.ts`. The checks for the existing CV deliberately protect its public URLs and employers. Change their expected facts only after verifying an intentional update.

The two work counts in `figures` follow the project list. The experience number and prose are editorial content and need manual review. The separate gallery and services collections do not automatically grow when a project is added.

## Before sharing

The source archive contains the photos, CV and screenshots. The static archive includes everything in `public/`, even unreferenced files. Keep personal drafts and other confidential material outside those folders. Test the new archive in an empty directory before relying on it as your only backup.
