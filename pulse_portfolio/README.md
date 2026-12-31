# Ashikur Rahman Nihal · Pulse OS

A React and TypeScript portfolio styled like a Windows XP desktop. The original interactive wallpaper, CRT startup, artwork and windows draw inspiration from [Iqbal Surya’s site](https://iqbalsurya.com/). This is a static site with no database or application server.

**Start here** · [বাংলায় শুরু করুন](docs/human/bangla.md) · [Editing guide](docs/human/README.md) · [Architecture](docs/human/architecture.md) · [Testing and recovery](docs/human/testing.md) · [AI handoff](AGENTS.md)

![Portfolio desktop](docs/desktop.png)

## Open the project

Use the folder containing `package.json`. Install Node.js 24 with npm. Chrome is used for the default browser checks. In a new copy, run these commands in order.

```sh
npm ci
npm run dev
```

Open the address Vite prints, usually [Home](http://127.0.0.1:5192/) or [the desktop](http://127.0.0.1:5192/#/desktop). On later visits, run only `npm run dev`. If a preview is already running for this project, open its address. Stop your server with Ctrl+C in its terminal. On PowerShell you can use `npm.cmd` in place of `npm`.

## Make a safe change

| When | Action |
| --- | --- |
| Before editing | Run `npm run backup` to create a timestamped source ZIP in `delivery/`. Save a copy somewhere private. |
| Edit content | Open [src/data.ts](src/data.ts). This includes both photos, work entries, links, CV path and skills. Keep existing project IDs. |
| While developing | Run `npm run test:smoke` for quick desktop and touch checks. |
| Before delivery | Run `npm run check` for type, asset, documentation, build and production browser checks. |
| Check appearance | Run `npm run test:visual` separately on Windows Chrome. Review any diffs using the [test guide](docs/human/testing.md). |
| Share a new copy | Run `npm run package` to rebuild and verify both ZIP files. Old ZIPs do not update when you save code. |

**Privacy.** Both archives contain the original CV, phone number, email and photos. The source archive also contains screenshots and developer guides. Review personal details before sharing. The contact form opens a draft in the visitor’s email app.

## Which folder do I need?

- **Edit on another computer** — extract `delivery/pulse-portfolio-source.zip`, open the folder in an editor and follow the setup steps above.
- **Preview a release** — run `npm run build` and `npm run preview`. Open the printed HTTP address.
- **Host the site** — use only the contents of `dist/` or `delivery/pulse-portfolio-static.zip` at the domain root. Hash links need no backend routing. The generated build uses absolute asset paths.

## Explore the desktop

- Sweep the pointer across the green line to send ripples in both directions. The grid bends near the pointer and gradually returns to rest. On phones, minimize Home and tap or swipe the wallpaper. Dragging an icon still moves it.
- Click a shortcut to launch it. Drag across the wallpaper to select several icons and drag them together. Drag a title bar or the bottom-right corner to rearrange a window. Double-click the bar to maximize or restore.
- Use the taskbar to minimize or restore windows. Ctrl+Enter opens Start. Escape closes a menu, overlay or window.
- In Portfolio, select a thumbnail and use **Open project**, double-click, press Enter, or tap once on a phone. Switch to Details to sort. A permanent project link looks like `#/project/1`.
- Use the buttons under the coding photo to change channels and power the TV off and on. The gallery supports the left and right arrow keys.
- Start → Accessories contains the player, starfield and arcade game. The tray controls the music volume. Start → Shut Down → Restart replays the boot sequence. The power controls affect only this page.

## Project references

[Phone preview](docs/mobile.png) · [Wallpaper](docs/ripples.png) · [Startup](docs/startup.png) · [Original plan](PLAN.md) · [Media and generators](ASSETS.md) · [Verification report](docs/human/verification.md)

The [earlier desktop recording](docs/portfolio-motion.webm) and [earlier phone recording](docs/phone-startup.webm) document the interactions before the two photo replacements. For the current appearance see the [visual references](visual/baseline/).
