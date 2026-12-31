# Maintenance verification

[How to repeat these checks](testing.md) · [Editing guide](README.md) · [Visual references](../../visual/baseline/)

Checks started on 24 December 2026 UTC with Playwright 1.66.1. The reference was captured on Windows 11 using Chrome 159.0.8154.110, Node 24.16.0 and npm 11.17.0. The 16 images cover the original Home, TV, byline, About, Portfolio, project 1, Contact and Start at desktop and phone sizes. Existing photos and CV belong to the owner.

## Reproduced before the changes

- Denying access to local storage could leave the page blank. The site now uses in-memory defaults if a preference cannot be read or saved.
- Back from Portfolio could lose the Forward destination. Browser history restoration now avoids adding a new entry.
- The Portfolio check sometimes counted tiles while the app was loading. Interaction tests now wait for the desktop to become usable. The first-paint tests still observe the loader before React runs.
- A blocked first JavaScript request left the original loader waiting without a way to retry. A failed second download could drop the shared URL on retry. Both requests now have separate regression checks.

## Scope

Mobile tests use browser emulation. Physical phones, email delivery, live external services, hosting and domain setup are outside this local check. The recordings in the root README predate the two photo changes. The screenshot references show the current photos.
