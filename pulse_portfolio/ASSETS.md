# Portfolio artwork and source material

## Profile and CV

Ashikur Rahman Nihal supplied DG.pdf. The original file is served as [resume.pdf](public/resume.pdf). Its text and embedded links provided the information for [data.ts](src/data.ts). The two development projects and the three product areas supported at SpaGreen Creative have separate labels. The diagrams explain the work in the CV. They contain no client data or performance claims.

## Current photos

| Site placement | File | What controls it |
| --- | --- | --- |
| Byline, About and Start menu | [User-supplied suit portrait](public/art/profile.png) | `profile.portrait` in [data.ts](src/data.ts) and the shared `.avatar` crop in [desktop.css](src/desktop.css) |
| First TV channel | [User-supplied coding photo](public/art/coding.png) | `profile.tvPhoto` and `profile.tvAlt` in [data.ts](src/data.ts). The frame uses `object-fit: cover`. |
| Project TV channels and covers | [Illustrations](public/art/) | Each entry in `projects` supplies its own image. The illustrations represent the subject and do not contain screenshots of client systems. |

Both photos are independent of the artwork generator. Keep the original source files in a private backup. The project image paths use forward slashes starting at the domain root.

## Artwork

The desktop and CRT presentation draw inspiration from [Iqbal Surya’s portfolio](https://iqbalsurya.com/) and the two supplied recordings. All the visual assets needed by the site are local. No remote requests for the reference site are required.

| Command | Files and purpose |
| --- | --- |
| `npm run render:art` | [scripts/art.mjs](scripts/art.mjs) regenerates seven illustrative covers in [public/art/](public/art/) and the earlier monogram and skyline. The two PNG photos are untouched. |
| `npm run render:computer` | [scripts/computer.ts](scripts/computer.ts) and [scripts/render-computer.mjs](scripts/render-computer.mjs) render the desk, computer and keyboard using Three.js. The browser uses the landscape and portrait WebP files in public/ plus the small inline [preview](src/preview.webp). |
| `npm run render:icons` | [scripts/render-icons.mjs](scripts/render-icons.mjs) renders the icon artwork into transparent PNG sheets at three pixel densities in [public/icon-skin/](public/icon-skin/). |
| `npm run render:skins` | [scripts/render-skins.mjs](scripts/render-skins.mjs) renders static surfaces from the original styles into [public/skins/](public/skins/) and updates the coordinates in [src/skins.css](src/skins.css). The TV buttons, window controls, captions and text remain interactive HTML. |

Generated assets ship with the source. These optional commands use local Chrome after `npm ci`. Run the relevant command after editing the artwork or source styles and before rebuilding. The 240 × 180 [brushed metal tile](public/brushed-metal.webp) adds grain to Home. Noto Sans and Noto Sans Mono are bundled locally through Fontsource.
