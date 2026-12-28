export interface CaseStudyBoard {
  chapter?: string;
  aspect: string;
  image?: string;
  alt: string;
  dark?: boolean;
  label?: string;
  title?: string;
  body?: string;
  caption?: string;
  accent?: 'coral' | 'yellow' | 'blue' | 'pink' | 'cream';
  tag?: string;
  paletteSwatches?: { hex: string; name: string }[];
  stats?: { value: string; label: string }[];
}

export interface CaseStudy {
  slug: string;
  title: string;
  category: string;
  client: string;
  year: string;
  role: string;
  theme: 'light' | 'dark';
  cover: string;
  coverAlt: string;
  flickFrames: string[];
  lead: string;
  summary: string;
  boards: CaseStudyBoard[];
}

export interface ArchiveItem {
  id: string;
  title: string;
  kind: 'three' | 'image';
  threeScene?: 'cycle' | 'folders' | 'orb' | 'toy';
  image?: string;
  alt: string;
  gridArea: string;
  aspectRatio: string;
  wide?: boolean;
  bg: string;
  tag: string;
  paperclip?: boolean;
}

export const SITE = {
  name: 'Miro Sato',
  displayName: 'Miro Sat0',
  edition: '2027 . VER . 02',
  tagline: 'Visual design / Motion / 3D',
  taglineLines: ['Visual design', 'Motion', '3D'],
  location: 'Kyoto - Japan',
  email: 'hello@mirosato.design',
  siteUrl: 'https://mirosato.design',
  description:
    'Miro Sato, a visual designer and creative technologist crafting brand identities, illustration systems, motion, and playful 3D experiments.',
  socials: [
    { label: 'X', href: 'https://x.com', external: true },
    { label: 'LinkedIn', href: 'https://linkedin.com', external: true },
    { label: 'Instagram', href: 'https://instagram.com', external: true },
  ],
  about: {
    heading: 'About',
    bioParts: [
      { text: "I'm Miro Sato, a Visual Designer and Creative Technologist with 8+ years crafting " },
      { text: 'visual identities', mark: 'highlight' as const },
      { text: ', illustrations, and interactive motion. My work sits at the intersection of ' },
      { text: 'design systems', mark: 'box' as const },
      { text: ', tactile storytelling, and real-time 3D — bringing playful ideas to life with ' },
      { text: 'a quiet obsession for detail.', mark: 'highlight-fit' as const },
    ],
    links: [
      { label: 'Get in Touch', href: '/contact' },
      { label: 'View Work', href: '/work' },
      { label: 'Archive Lab', href: '/archive' },
    ],
  },
  contact: {
    heading: "Let's talk",
    note1Parts: [
      { text: 'Got a brief, a ' },
      { redact: true },
      { text: ' half-formed idea, or a question about how something was built? Write to me. I read every note and reply to all of them.' },
    ],
    note2Parts: [
      { text: "I'm open to " },
      { redact: true },
      { text: ' new work for 2027: brand identities, illustration systems, motion, and interactive WebGL sites for studios and product teams everywhere.' },
    ],
  },
  peelNotes: [
    'Stop\npeeling.\nRude.',
    'Nothing\nhere. Go\nhire me.',
    'Warranty\nvoid.\nCongrats.',
    'Again?\nGet a\nhobby.',
    'I saw\nthat. Put\nit back.',
    'Nosy: 10\nManners:\nzero.',
    '3 hrs to\nmake. 3s\nto ruin.',
    'The glue\ncost more\nthan you.',
    'Kerning:\nchecked.\nYour CV?',
    'Sticky\ncursor.\nEw.',
    'Not a\nbug. A\nvibe.',
    'Error 418\nI am a\nsticker.',
    'Ver 02\nwill be\nmeaner.',
    'No refund\non\ncuriosity',
    'Stop it.\nI am\nticklish.',
    'Pixel-\nperfect.\nYou: not.',
  ],
  receipt: {
    title: 'A STUDY IN FORM',
    barcodeDigits: '948968 816052',
    thanks: 'Thank you!\nPlease visit again',
    lines: [
      { label: 'OBSERVATION', value: '01' },
      { label: 'EXPLORATION', value: '12' },
      { label: 'COMPOSITION', value: '04' },
      { label: 'ART DIRECTION', value: '01' },
      { label: 'REFINEMENT', value: '∞' },
      { label: 'UNNECESSARY DETAIL', value: '-17' },
    ],
    totals: [
      { label: 'SUBTOTAL', value: 'TIME & INTENTION' },
      { label: 'TOTAL', value: 'ONE CLEAR DIRECTION' },
    ],
    footnote: 'EVERY DETAIL HAS A REASON.',
    metaLeft: 'SYSTEM ARCHIVE 02',
    metaRight: 'VISUAL PROCESSING',
    footerTags: ['STATIC', 'STATE', 'TYPE', 'EXPORTS', 'PRINTS'],
  },
};

export const WORK_ITEMS: CaseStudy[] = [
  {
    slug: 'kairo-merch',
    title: 'Kairo Studio Merch',
    category: 'Merch design',
    client: 'Kairo Audio Labs',
    year: '2026',
    role: 'Art Direction · Apparel · Packaging',
    theme: 'light',
    cover: '/images/work/kairo-cover.jpg',
    coverAlt: 'Fisheye lookbook photograph of a cream heavyweight tee reading Kairo in cobalt and coral',
    flickFrames: ['/images/work/kairo-board.jpg', '/images/archive/archive-kinetic-poster.jpg'],
    lead: 'Loud type, quiet cotton.',
    summary:
      'A limited launch drop celebrating voice-first tools — combining stacked vintage display lettering, coiled-cord motifs, woven coral labels, and peelable die-cut vinyl packs.',
    boards: [
      {
        chapter: '01 — Concept & Lookbook',
        aspect: '1200 / 700',
        image: '/images/work/kairo-cover.jpg',
        alt: 'Kairo merch fisheye lookbook tee',
        tag: '01 / 03',
      },
      {
        chapter: '02 — Tactile Packaging',
        aspect: '1200 / 720',
        image: '/images/work/kairo-board.jpg',
        alt: 'Kairo packaging flat-lay with coral woven tags and vinyl stickers',
        label: 'System',
        title: 'From hang-tag to sticker sheet',
        body: 'Every shipment opens like a small studio zine: matte cream mailers stamped with monospace edition codes, woven coral neck labels, and reusable die-cut stickers.',
        tag: '02 / 03',
      },
      {
        chapter: '03 — Color & Print Notes',
        aspect: '1200 / 500',
        alt: 'Kairo swatch board',
        label: 'Production Spec',
        title: 'Two-ink screenprint economy',
        body: 'Restricting the garment print to cobalt and coral kept the cotton breathable while letting halftone cord shadows carry all the tonal depth.',
        paletteSwatches: [
          { hex: '#ff7e4d', name: 'Signal Coral' },
          { hex: '#1d4ed8', name: 'Electric Cobalt' },
          { hex: '#fffefa', name: 'Unbleached Cotton' },
          { hex: '#000000', name: 'Carbon Ink' },
        ],
        stats: [
          { value: '400', label: 'Numbered Tees' },
          { value: '02', label: 'Spot Pantone Inks' },
          { value: '48h', label: 'First Drop Sellout' },
        ],
        tag: '03 / 03',
      },
    ],
  },
  {
    slug: 'ledger-visual-system',
    title: 'Ledger Visual System',
    category: 'Illustration system',
    client: 'Ledger North',
    year: '2026',
    role: 'Illustration · Design System',
    theme: 'light',
    cover: '/images/work/ledger-cover.svg',
    coverAlt: 'Smartphone displaying a dark fintech dashboard card resting on denim over a cobalt chair',
    flickFrames: ['/images/work/ledger-iso.svg', '/images/work/tempo-detail.svg'],
    lead: 'Calm geometry for complex money.',
    summary:
      'An isometric illustration grammar and spot-icon language turning abstract portfolio tools into tangible miniature spaces users can read at a glance.',
    boards: [
      {
        chapter: '01 — Product Surface',
        aspect: '1200 / 700',
        image: '/images/work/ledger-cover.svg',
        alt: 'Ledger mobile app resting on cobalt chair',
        tag: '01 / 03',
      },
      {
        chapter: '02 — Isometric World',
        aspect: '1200 / 720',
        image: '/images/work/ledger-iso.svg',
        alt: 'Isometric pastel mint architectural fintech illustration system',
        label: 'Architecture',
        title: 'One grid, forty scenes',
        body: 'Built strictly on a 30° isometric module with shared stroke weights, rounded glass blocks, and mint/slate shading so new product pages assemble in hours.',
        tag: '02 / 03',
      },
      {
        chapter: '03 — System Metrics',
        aspect: '1200 / 500',
        alt: 'Ledger system stats board',
        label: 'Outcomes',
        title: 'Lightweight, reusable assets',
        body: 'Every illustration ships as layered vector components paired with clean dark-mode accent swaps.',
        stats: [
          { value: '42', label: 'Modular Scenes' },
          { value: '120+', label: 'Spot Components' },
          { value: '3.2x', label: 'Faster Launch Prep' },
        ],
        paletteSwatches: [
          { hex: '#b9ebd4', name: 'Mint Glass' },
          { hex: '#1e3a8a', name: 'Deep Cobalt' },
          { hex: '#fff5b5', name: 'Warm Highlight' },
          { hex: '#111111', name: 'Slate Ink' },
        ],
        tag: '03 / 03',
      },
    ],
  },
  {
    slug: 'yuzu-brand-identity',
    title: 'Yuzu Brand Identity',
    category: 'Brand identity',
    client: 'Yuzu Tea House',
    year: '2026',
    role: 'Brand Identity · Packaging · Illustration',
    theme: 'light',
    cover: '/images/work/yuzu-cover.jpg',
    coverAlt: 'Hands opening a white cylindrical tea tin wrapped in a pastel postage-stamp landscape',
    flickFrames: ['/images/work/yuzu-stickers.svg', '/images/archive/archive-kinetic-poster.jpg'],
    lead: 'Small tins, wide horizons.',
    summary:
      'A botanical identity built around scalloped postage stamps, quiet ink emblems, and soft pastel landscapes wrapped around refillable cylindrical tea tins.',
    boards: [
      {
        chapter: '01 — Tin Packaging',
        aspect: '1200 / 700',
        image: '/images/work/yuzu-cover.jpg',
        alt: 'Hands opening illustrated pastel tea tin',
        tag: '01 / 03',
      },
      {
        chapter: '02 — Ephemera & Stickers',
        aspect: '1200 / 720',
        image: '/images/work/yuzu-stickers.svg',
        alt: 'Scalloped postage-stamp labels and color swatch cards',
        label: 'Identity Kit',
        title: 'Collectible flavor stamps',
        body: 'Each harvest carries its own perforated stamp illustration, pairing pastel horizon bands with fine black botanical linework and embossed foil batch codes.',
        tag: '02 / 03',
      },
      {
        chapter: '03 — Palette & Tone',
        aspect: '1200 / 480',
        alt: 'Yuzu pastel color board',
        label: 'Direction',
        title: 'Soft enough to keep on the shelf',
        body: 'Zero glossy coatings — only uncoated matte paper labels engineered to age gently beside ceramics and morning steam.',
        paletteSwatches: [
          { hex: '#ffd6ec', name: 'Blush Paper' },
          { hex: '#cae5f0', name: 'Morning Sky' },
          { hex: '#b8cf7a', name: 'Matcha Hill' },
          { hex: '#ff7e4d', name: 'Yuzu Sun' },
        ],
        tag: '03 / 03',
      },
    ],
  },
  {
    slug: 'tempo-landing',
    title: 'Tempo Landing',
    category: 'Product visual',
    client: 'Tempo Finance',
    year: '2025',
    role: 'Web Direction · Spot Illustrations',
    theme: 'light',
    cover: '/images/work/tempo-cover.svg',
    coverAlt: 'Silver laptop on beige linen sofa displaying the Tempo clean landing page',
    flickFrames: ['/images/work/tempo-detail.svg', '/images/work/ledger-iso.svg'],
    lead: 'Airy grids with a human line.',
    summary:
      'Hero composition, responsive spot-illustration grid, and visual pacing for a flagship product launch page focused on clarity over hype.',
    boards: [
      {
        chapter: '01 — Hero Presentation',
        aspect: '1200 / 700',
        image: '/images/work/tempo-cover.svg',
        alt: 'Tempo landing page shown on laptop',
        tag: '01 / 03',
      },
      {
        chapter: '02 — Modular Spot Library',
        aspect: '1200 / 720',
        image: '/images/work/tempo-detail.svg',
        alt: '3x2 grid of geometric ink-outline UI spot illustrations',
        label: 'Icon System',
        title: 'Six symbols that anchor the story',
        body: 'Hourglasses, balance scales, paper planes, and compasses drawn with uniform stroke weight keep every feature card cohesive at mobile and billboard scales.',
        tag: '02 / 03',
      },
      {
        chapter: '03 — Performance Notes',
        aspect: '1200 / 480',
        alt: 'Tempo launch results',
        label: 'Craft',
        title: 'Built to ship fast',
        body: 'Lightweight vector assets replaced heavy raster hero banners, trimming above-the-fold payload without losing tactile warmth.',
        stats: [
          { value: '0.8s', label: 'First Paint' },
          { value: '68kb', label: 'Full Spot Pack' },
          { value: '+29%', label: 'Signup Clarity' },
        ],
        tag: '03 / 03',
      },
    ],
  },
  {
    slug: 'arcana-year-in-review',
    title: "Arcana '26",
    category: 'Campaign illustration',
    client: 'Northstar App',
    year: '2026',
    role: 'Campaign Direction · Tarot System',
    theme: 'dark',
    cover: '/images/work/arcana-cards.jpg',
    coverAlt: 'Five fanned minimalist modern tarot cards on matte black background',
    flickFrames: ['/images/work/arcana-cover.svg', '/images/work/kairo-cover.jpg'],
    lead: 'A year, read like tarot.',
    summary:
      'A nocturnal year-in-review campaign translated into a collector-grade deck of modern geometric tarot cards — symbols, archetypes, and crisp risograph contrast on pure black.',
    boards: [
      {
        chapter: '01 — Key Visual',
        aspect: '1200 / 680',
        image: '/images/work/arcana-cover.svg',
        alt: 'Arcana tarot pyramid of eyes on black',
        dark: true,
        tag: '01 / 03',
      },
      {
        chapter: '02 — The Deck',
        aspect: '1200 / 720',
        image: '/images/work/arcana-cards.jpg',
        alt: 'Five fanned minimalist modern tarot cards on matte black',
        dark: true,
        label: 'Archetypes',
        title: 'Five cards for every habit',
        body: 'Each card compresses a year of activity into one iconic silhouette — The Sun, The Ladder, The Compass, The Moon, and The Hourglass — printed in matte coral, cream, yellow, and powder blue.',
        tag: '02 / 03',
      },
      {
        chapter: '03 — Night Palette',
        aspect: '1200 / 480',
        alt: 'Arcana dark palette board',
        dark: true,
        label: 'Contrast',
        title: 'Zero mud, pure ink signal',
        body: 'Eliminating gradients forced every form to succeed purely through negative space, rhythm, and crisp border ratios.',
        paletteSwatches: [
          { hex: '#000000', name: 'Void Ground' },
          { hex: '#fffefa', name: 'Bone Cream' },
          { hex: '#ff7e4d', name: 'Arcana Coral' },
          { hex: '#cae5f0', name: 'Lunar Blue' },
        ],
        stats: [
          { value: '18', label: 'Unique Cards' },
          { value: '1.4M', label: 'Shares Generated' },
          { value: '04', label: 'Flat Ink Colors' },
        ],
        tag: '03 / 03',
      },
    ],
  },
  {
    slug: 'solis-pay',
    title: 'Solis Pay',
    category: 'Product design',
    client: 'Solis Systems',
    year: '2025',
    role: 'Visual Identity · Card System · UI',
    theme: 'light',
    cover: '/images/work/solis-cover.svg',
    coverAlt: 'Fanned matte coral, butter yellow, and black tactile payment cards on cream paper',
    flickFrames: ['/images/work/solis-states.svg', '/images/work/kairo-board.jpg'],
    lead: 'Color-coded clarity at checkout.',
    summary:
      'Playful matte physical cards paired with crisp state screens that turn routine transfers into immediate, unmistakable moments of color.',
    boards: [
      {
        chapter: '01 — Physical Cards',
        aspect: '1200 / 700',
        image: '/images/work/solis-cover.svg',
        alt: 'Solis Pay matte tactile payment cards',
        tag: '01 / 03',
      },
      {
        chapter: '02 — Transaction States',
        aspect: '1200 / 720',
        image: '/images/work/solis-states.svg',
        alt: 'Three angled phone mockups showing yellow, blue, and coral payment states',
        label: 'Motion & UI',
        title: 'Instant mood recognition',
        body: 'Sent flashes butter yellow, pending rests in calm powder blue, and split lights up coral — reducing double-check taps and making receipts actually fun to read.',
        tag: '02 / 03',
      },
      {
        chapter: '03 — Specs',
        aspect: '1200 / 480',
        alt: 'Solis Pay specs panel',
        label: 'Materiality',
        title: 'Bead-blasted matte finishes',
        body: 'Every physical surface mirrors the same ink-on-paper restraint used inside the app UI.',
        paletteSwatches: [
          { hex: '#ff7e4d', name: 'Split Coral' },
          { hex: '#fff5b5', name: 'Sent Yellow' },
          { hex: '#cae5f0', name: 'Pending Blue' },
          { hex: '#000000', name: 'Stealth Black' },
        ],
        tag: '03 / 03',
      },
    ],
  },
];

export const ARCHIVE_ITEMS: ArchiveItem[] = [
  {
    id: 'img-chair',
    title: 'Botanical Chair Study',
    kind: 'image',
    image: '/images/archive/archive-chair.jpg',
    alt: 'Sculptural cobalt modern garden chair wrapped in creeping green vines and pink blossoms on coral red',
    gridArea: '1 / 1 / span 7 / span 5',
    aspectRatio: '5 / 7',
    wide: true,
    bg: '#ff3b47',
    tag: '3D Editorial · 2026',
  },
  {
    id: 'three-cycle',
    title: 'Kinetic Loop Rider',
    kind: 'three',
    threeScene: 'cycle',
    alt: 'Interactive 3D stylized minimalist bicycle cruising beneath a golden sun and drifting clouds',
    gridArea: '1 / 6 / span 7 / span 7',
    aspectRatio: '7 / 7',
    wide: true,
    bg: '#b8cf7a',
    tag: 'Three.js · Hover to speed',
    paperclip: true,
  },
  {
    id: 'three-toy',
    title: 'Block Buddy 3D',
    kind: 'three',
    threeScene: 'toy',
    alt: 'Interactive 3D toon-shaded geometric desk buddy turning toward the cursor on powder blue',
    gridArea: '8 / 1 / span 5 / span 4',
    aspectRatio: '4 / 5',
    bg: '#cae5f0',
    tag: 'Three.js · Move cursor',
  },
  {
    id: 'three-folders',
    title: 'Floating Folder Deck',
    kind: 'three',
    threeScene: 'folders',
    alt: 'Interactive 3D isometric stacked pastel folders floating with crisp black ink outlines',
    gridArea: '8 / 5 / span 5 / span 8',
    aspectRatio: '8 / 5',
    wide: true,
    bg: '#fffefa',
    tag: 'Three.js · Hover to fan',
  },
  {
    id: 'img-kinetic-poster',
    title: 'Bauhaus Arc Print',
    kind: 'image',
    image: '/images/archive/archive-kinetic-poster.jpg',
    alt: 'Flat risograph geometric Bauhaus arcs and checkerboard poster print',
    gridArea: '13 / 1 / span 6 / span 6',
    aspectRatio: '1 / 1',
    bg: '#fff5b5',
    tag: 'Risograph · 2026',
    paperclip: true,
  },
  {
    id: 'three-orb',
    title: 'Halftone Orbital Field',
    kind: 'three',
    threeScene: 'orb',
    alt: 'Interactive 3D dotted halftone sphere with sweeping orbital rings and coral satellite',
    gridArea: '13 / 7 / span 6 / span 6',
    aspectRatio: '1 / 1',
    bg: '#f5f5f5',
    tag: 'Three.js · Interactive',
  },
];
