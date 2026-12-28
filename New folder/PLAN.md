# Tactile Folder-Index Portfolio — Implementation Plan

> Inspired by the editorial, tactile paper-folder aesthetic and interaction design of `https://anishdesignn.com/`, rebuilt cleanly from scratch with original code, original artwork, modern tooling, and targeted **Three.js** WebGL enhancements.

---

## 1. Reference Site Analysis (`anishdesignn.com`)

After fetching and inspecting the HTML, CSS, JS, sitemap, and headless Chrome screenshots (`1280×832`) of every core route:

### Core Architecture
- **Reference Stack:** Astro v7.4.0 static site, `ClientRouter` (native View Transitions), `motion`, `Martian Mono Variable` typography, SVG `#ink-bleed` / `#ink-bleed-marked` filters, Canvas 2D sticker-peel loader, Web Audio sound toggle, proportional canvas scaling (`--px: calc(100cqw / 1280); --py: min(var(--px), 100cqh / 832)`).
- **Pages:** 5 core routes (`/`, `/work`, `/archive`, `/about`, `/contact`) + case study detail routes (`/work/[slug]`, supporting both light and dark editorial themes).

### Design System & Tokens
| Token | Value | Usage |
| :--- | :--- | :--- |
| `--light-gray` | `#f5f5f5` | Desk background & frame ground |
| `--cream` | `#fffefa` | Interior folder paper sheets |
| `--pure-black` | `#000000` | Primary ink & dark case-study sheets |
| `--white` | `#ffffff` | Artboard surface & highlights |
| `--coral-orange` | `#ff7e4d` | `01 WORK` tab, cursor grab tags, active home pill |
| `--butter-yellow` | `#fff5b5` | `02 ARCHIVE` tab, highlighter marker swipes |
| `--powder-blue` | `#cae5f0` | `03 ABOUT` tab |
| `--pastel-pink` | `#ffd6ec` | `04 CONTACT` tab & printable receipt |
| `--lilac-accent` | `#afaEff` | Sound toggle starburst & About pill sticker |
| `--lime-accent` | `#b8ff6b` | Animated badge starburst |
| `--font-mono` | `Martian Mono Variable` | Tight uppercase headings (`-0.05em`), wide meta (`+0.1em`), slashed zeros (`"zero" 1`) |

### Signature Visual & Motion Details
1. **SVG Ink-Bleed Filter (`#ink-bleed` & `#ink-bleed-marked`):** Subtle `feTurbulence` displacement + soft halo blur giving digital monospace type the tactile warmth of ink soaked into paper.
2. **Proportional Stage + Mobile Adaptation:** Desktop locks harmoniously to `1280×832` container units (`cqw`/`cqh`); mobile (`≤ 767px`) switches seamlessly to a `390px` stacked layout with touch-friendly hit targets.
3. **Stacked Folder Bands & View Transitions:** 4 full-width organic-curved folder bands overlapping in z-order on Home; clicking a band drops/rises the paper sheet smoothly into the section view with the active colored pill home button and overlapping folder tabs along the top edge.
4. **Tactile Micro-Interactions:**
   - **Sticker-Peel Loader** (Canvas 2D curling stickers piling up and popping away)
   - **Peelable / Foldable Corner Physics** (both on Home's `PORTFOLIO INDEX` label revealing witty lines underneath, and Contact's sliding pastel-pink receipt with barcode & live reference/timestamp)
   - **Cursor Grab Tags** (`Peel`, `01 / 06`, project titles in coral orange with spring pop scale)
   - **Text Scramble** on headings & **Typewriter** on tagline
   - **Brush Underline & Yellow Highlighter Swipes**
   - **Work Card Hover Flick-Frames** (rapid flipbook preview of project frames on hover)
   - **Procedural Web Audio Foley** (muted by default; spiky purple toggle unlocks paper rustles, tab clicks, typewriter ticks, and camera shutter sounds)
   - **Live Animated Favicon** (tiny orbiting globe icon in the browser tab)
   - **Vertical Edition Stamp** (`2027 . VER . 02` rotated on sheet bottom-right)
   - **Reduced Motion Support** (`prefers-reduced-motion: reduce` disables heavy loops/transitions cleanly)

> **Originality Note:** We will NOT copy Anish Soni's personal identity, contact info, portraits, or client artwork (Groww, Sairoo, Ringg AI). Every brand name, bio, case study, sticker, photograph, and illustration will be cleanly authored/generated and driven from a single editable data config (`src/data/site.ts`) so the user can swap personal details in minutes.

---

## 2. Recommended Target Tech Stack

*(Confirmed/adjusted based on user preferences before scaffolding)*

- **Framework:** **Astro 5/6 + React 19 Islands** *(Recommended — mirrors the reference site's instant MPA/View Transitions speed while using React for interactive Three.js canvases & stateful physics)* — *or* **Vite + React 19 SPA** if preferred.
- **Language:** TypeScript (strict mode)
- **3D & Shaders:** **Three.js** (`three` + `@types/three` — lightweight vanilla Three.js mounted inside clean React/Astro islands for zero React-reconciler bloat and ultra-fast builds)
  - Interactive 3D wireframe + toon-shaded **Globe Badge** on Home (`01 Work` folder) with drag/hover inertia & ink outline
  - **3 Live Interactive 3D Archive Lab Canvases** on `/archive` matching the risograph/paper palette (toon shading + inverted-hull ink outlines):
    1. *Botanical Sculptural Chair* (procedural twisted-frame chair + orbiting floating petals & shadow plane)
    2. *Kinetic Toy / Paper-Plane Loop* (tactile oscillating Bauhaus mechanism with cursor parallax)
    3. *Stacked Floating Folder Prism* (draggable 3D isometric folder deck with spring tilt)
  - Subtle **3D Pointer Tilt & Lighting Sheen** on Work cards & peelable surfaces
- **Animation:** **Motion** (`motion` / Framer Motion vanilla) + CSS View Transitions (`ClientRouter`) + custom 2D corner-fold geometry engine with razor-sharp DOM typography
- **Audio:** Zero-dependency **Web Audio API** procedural foley synthesizer (`paperRustle`, `tabClick`, `cardTick`, `shutterFlash`, `typeTick`, `popExit`)
- **Typography:** `@fontsource-variable/martian-mono` (self-hosted, zero layout shift, instant load)
- **Styling:** Vanilla CSS Design System with custom properties, container query units (`cqw`/`cqh`), and scoped component styles (faithful to the precision coordinate stage)

---

## 3. Multi-Agent Execution Plan

Once customization details are confirmed, work executes in parallel phases:

### Phase 1 — Foundation & Design System *(Main Agent)*
- Initialize project in workspace, install dependencies (`three`, `@types/three`, `motion`, `@fontsource-variable/martian-mono`, framework packages).
- Build centralized editable config `src/data/site.ts` (identity, socials, location, bio, witty peel lines, receipt rows, 6–8 original case studies, archive items).
- Implement global CSS tokens (`tokens.css`, `global.css`), `#ink-bleed` / `#ink-bleed-marked` SVG filters, View Transitions keyframes (`sheet-drop` / `sheet-rise` / `tab-bounce`), and reusable core utilities:
  - `src/scripts/sound.ts` — Web Audio procedural foley engine
  - `src/scripts/effects.ts` — text scramble, typewriter, highlighter swipe, cursor grab-tag spring follower, oval-draw, animated favicon globe
  - `src/scripts/fold.ts` — interactive multi-polygon corner-peel & fold physics engine with keyboard-accessible corner buttons & dynamic fold shadows

### Phase 2 — Original Visual Assets *(Parallel `image-generator` Subagents)*
Generate cohesive, editorial/risograph visual assets matching the tactile analog aesthetic:
- **Work Project Covers & Board Frames** (6–8 cohesive original projects: *Kinetic Brand Identity*, *Botanical Packaging System*, *Fintech Visual Language*, *Editorial Tarot Deck*, *Streetwear Merch Drop*, *3D Audio Visualizer*) — clean photography/illustration mockups saved under `public/images/work/`.
- **About Collage & Home Slide-Mount Portrait** — monochrome risograph-styled portrait frame + duct-tape/paperclip textures under `public/images/about/`.
- **Hand-drawn Textures** — ink brush underline, yellow highlighter swipe mask, subtle crumpled paper grain, handwritten margin scribble notes.

### Phase 3 — Pages, Interactive Collages & Three.js *(Parallel Builder Subagents)*
- **Subagent A — Three.js & Canvas 2D Lab (`self`):**
  - `src/scripts/loader.ts` — Canvas 2D curling sticker-pile loader (pops away once assets are ready; 1.8s max fast reveal + skip on reduced motion)
  - `src/scripts/three-globe.ts` — interactive cel-shaded/ink-outlined 3D rotating globe badge
  - `src/scripts/three-archive.ts` — 3 interactive Three.js WebGL Archive experiments (toon + ink-outline shader, pointer-reactive, visibility-paused via `IntersectionObserver` for 60fps performance)
- **Main Agent — Core Pages & Shared Shell:**
  - `FolderNav.astro` / `FolderNav.tsx` — top pill home button + overlapping organic folder tabs
  - `BaseLayout` & `SectionLayout` — shared ink filters, persistent sound state across View Transitions, vertical `VER . 02` stamp, footer
  - `/` **Home** — Masthead, peelable `PORTFOLIO INDEX` sticker, 4 overlapping organic folder bands with animated stickers (flipping process prints + paperclip, starburst + Three.js 3D Globe, peeling label + arrow chase, taped slide-mount slideshow + galloping emblem, two-heads badge + perforated postal stamps with fluttering flag), location + drawn oval
  - `/work` **Selected Work** — Blueprint guides, highlighted header, 2-column grid of rounded-30px cards with paperclip accent & hover flick-frame previews
  - `/work/[slug]` **Case Study Detail** — Light & dark themes, cursor progress tags (`01 / 06`), chaptered artboards, overview with highlighter mark, hand-drawn squiggle rule, mobile stacked notes, and Next Project card
  - `/archive` **Archive** — 12-column asymmetric bento grid combining the 3 live interactive Three.js WebGL experiments with generated visual loop plates & paperclip overlays
  - `/about` **About** — Taped torn-paper portrait collage, highlighted bio with drawn oval box, action links (`Get in Touch ↗`, `View Work ↗`, `Resume ↗`), and live session/local visit counter badge
  - `/contact` **Contact** — Sliding pastel-pink receipt with barcode, dynamic reference code & live date/time, itemized studio manifesto, corner-fold drag physics, editorial notes with redaction bars, click-to-copy email & socials

### Phase 4 — Integration, Verification & Visual QA *(Main Agent)*
- Run typecheck (`tsc --noEmit` / `astro check`) and production build (`npm run build`).
- Serve built app locally and run headless Chrome screenshots across:
  - Desktop (`1280×832`): `/`, `/work`, `/work/<slug-light>`, `/work/<slug-dark>`, `/archive`, `/about`, `/contact`
  - Mobile (`390×844`): `/`, `/work`, `/archive`, `/about`, `/contact`
- Visually inspect every screenshot with `read_file` to verify alignment, typography, contrast, folder-tab overlap, Three.js rendering, mobile wrapping, and zero clipping/overlap.
- Check console errors, WebGL context count, font loading, keyboard focus states, and `prefers-reduced-motion` behavior.
- Remove any temporary scratch/verification scripts from the project folder and deliver the finished app with run instructions.

---

## 4. Directory Blueprint

```text
/
├── PLAN.md
├── public/
│   ├── images/
│   │   ├── work/         # Original generated covers & case study plates
│   │   ├── about/        # Monochrome portrait, paper & tape collage assets
│   │   ├── archive/      # Generated experiment stills
│   │   └── textures/     # Brush underline, highlighter mask, grain
│   └── stickers/         # Custom crisp geometric SVG stickers
├── src/
│   ├── data/
│   │   └── site.ts       # Single source of truth (identity, projects, archive, copy)
│   ├── layouts/
│   │   ├── BaseLayout.astro
│   │   └── SectionLayout.astro
│   ├── components/
│   │   ├── FolderNav.astro
│   │   ├── SoundToggle.astro
│   │   ├── Footer.astro
│   │   ├── PeelSticker.astro
│   │   ├── Receipt.astro
│   │   └── ThreeCanvas.astro
│   ├── pages/
│   │   ├── index.astro
│   │   ├── work/
│   │   │   ├── index.astro
│   │   │   └── [slug].astro
│   │   ├── archive.astro
│   │   ├── about.astro
│   │   └── contact.astro
│   ├── scripts/
│   │   ├── sound.ts
│   │   ├── effects.ts
│   │   ├── fold.ts
│   │   ├── loader.ts
│   │   ├── three-globe.ts
│   │   └── three-archive.ts
│   └── styles/
│       ├── tokens.css
│       └── global.css
└── package.json
```

---

## 5. Open Customization Questions

Before scaffolding and generating artwork, confirm:
1. **Identity & Content:** Your name, role tagline, location, email, and social links (or use a clean sample persona editable in `src/data/site.ts`)?
2. **Framework Choice:** Astro + React/Three.js islands *(Recommended)*, Vite + React 19 SPA, or Next.js?
3. **3D / Three.js Level:** Tactile cel-shaded Three.js globe + 3 interactive 3D Archive experiments *(Recommended)*, heavier full-screen 3D desk/folders, or minimal 2D/SVG only?
4. **Artwork Strategy:** Generate original cohesive artwork for all projects, stickers, and portrait *(Recommended)*, or use clean placeholder graphics while you drop in your own files?
