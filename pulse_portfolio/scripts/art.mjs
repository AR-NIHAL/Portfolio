// Draw the portfolio artwork locally, without a server or external images.
// Run from the repository root with node scripts/art.mjs.
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'

const navy = '#101d43'
const ivory = '#fff8e4'
const repeated = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
const group = (transform, content) => `<g transform="${transform}">${content}</g>`
const line = (stroke, width) => (stroke ? ` stroke="${stroke}" stroke-width="${width}"` : '')
const box = (x, y, w, h, fill, r = 0, stroke, width = 8) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${line(stroke, width)}/>`
const path = (d, fill, stroke, width = 8) => `<path d="${d}" fill="${fill}"${line(stroke, width)}/>`
const wire = (d, color = navy, weight = 8) => path(d, 'none', color, weight)
const circle = (x, y, r, fill, stroke, width = 8) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${line(stroke, width)}/>`
const gradient = (id, colors, angle = 0) =>
  `<linearGradient id="${id}" x2="${angle}%" y2="100%">${colors
    .map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`)
    .join('')}</linearGradient>`
const svg = (w, h, defs, content, scale = 1) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w / scale} ${h / scale}" stroke-linecap="round" stroke-linejoin="round"><defs>${defs}</defs>${content}</svg>`
const spark = (x, y, r, color = ivory) =>
  group(
    `translate(${x} ${y}) scale(${r / 20})`,
    path('M0 -22 Q1 -2 19 0 Q1 2 0 22 Q-1 2 -19 0 Q-1 -2 0 -22Z', color),
  )
const stamp = (x, y, r, color) =>
  circle(x, y, r, color, navy) +
  wire(`M${x - r * 0.46} ${y}l${r * 0.31} ${r * 0.3}l${r * 0.66} -${r * 0.67}`, navy, Math.max(6, r / 5))

// A hand-set, nine-row alphabet reused in the taskbar avatar and sky.
function monogram(cx, top, size) {
  const letters = [
    [0x3c, 0x7e, 0xe7, 0xc3, 0xc3, 0xff, 0xff, 0xc3, 0xc3],
    [0xfe, 0xff, 0xc3, 0xc3, 0xfe, 0xfc, 0xde, 0xcf, 0xc7],
    [0xc3, 0xe3, 0xf3, 0xfb, 0xdb, 0xdf, 0xcf, 0xc7, 0xc3],
  ]
  let d = ''
  letters.forEach((letter, l) =>
    letter.forEach((row, y) => {
      for (let x = 0; x < 8; x++) if (row & (128 >> x)) d += `M${x + l * 9} ${y}h1v1h-1z`
    }),
  )
  return group(
    `translate(${cx - 13 * size} ${top}) scale(${size})`,
    group('translate(.34 1.18)', path(d, '#14214d', '#14214d', 0.4)) +
      group('translate(0 .85)', path(d, '#136e98', '#15274f', 0.36)) +
      group('translate(0 .44)', path(d, '#43d8d4')) +
      path(d, 'url(#letters)'),
  )
}
const letters = gradient('letters', ['#fffffc', '#fff8c3', '#ffda82'])
function avatar() {
  return svg(
    512,
    512,
    letters + gradient('base', ['#187aff', '#1641cb', '#10175a'], 60),
    box(0, 0, 512, 512, 'url(#base)') +
      repeated(7, (i) => wire(`M-20 ${210 - i * 29}l550 -230`, '#88edff32', 14)) +
      circle(400, 440, 205, '#035dde') +
      circle(400, 440, 168, '#1a31a4') +
      box(18, 18, 476, 476, 'none', 30, '#bdeaffb0', 5) +
      spark(114, 96, 38) +
      spark(390, 401, 43, '#ffde68') +
      spark(337, 431, 14) +
      spark(413, 100, 22, '#5dffee') +
      monogram(256, 171, 16),
  )
}

function dhaka() {
  let seed = 321
  function random(n) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return Math.floor((seed / 4294967296) * n)
  }
  const defs =
    letters +
    gradient('sky', ['#080f37', '#162462', '#224081', '#3968a1', '#9c6c9d', '#fb8770', '#ffcc79']) +
    gradient('water', ['#163f65', '#122952', '#081335', '#060c27']) +
    '<radialGradient id="sun"><stop stop-color="#fff4a9"/><stop offset=".3" stop-color="#ffb643" stop-opacity=".68"/><stop offset="1" stop-color="#ff6881" stop-opacity="0"/></radialGradient>'
  const pixel = (x, y, c, w = 1, h = 1) => box(x, y, w, h, c)
  const star = (x, y, c) => pixel(x - 2, y, c, 5) + pixel(x, y - 2, c, 1, 5)
  let out = pixel(0, 0, 'url(#sky)', 300, 109) + circle(170, 99, 64, 'url(#sun)')
  for (let i = 0; i < 164; i++) {
    const x = random(300),
      y = random(76)
    if (x > 85 && x < 215 && y > 27) continue
    out += pixel(x, y, random(6) ? '#97dffe80' : '#f8e8ca')
  }
  out +=
    star(87, 23, '#f5dfac') + star(220, 46, '#fffeb1') + star(181, 14, '#98edff') + star(41, 45, '#80d7ff')
  for (let y = -9; y <= 9; y++)
    for (let x = -9; x <= 9; x++) {
      if (x * x + y * y <= 79 && (x - 4) ** 2 + (y + 3) ** 2 > 67) out += pixel(x + 61, y + 25, '#fffaca')
    }
  for (let i = 0; i < 3; i++) {
    const x = [202, 116, 237][i],
      y = [7, 13, 31][i]
    for (let j = 0; j < 8; j++) out += pixel(x - j * 2, y + j, '#99dfff' + (32 + j * 23).toString(16), 2)
  }
  // Evening cloud banks, each built from short flat runs.
  for (let i = 0; i < 134; i++) {
    const y = 49 + random(45),
      x = random(326) - 39
    if (x > 60 && x < 209 && y < 78) continue
    const c = y > 80 ? '#ffc698ad' : y > 66 ? '#fb9b9694' : '#5a97bf8f'
    out += pixel(x, y, c, random(27) + 3, random(2) + 1)
  }
  out += circle(171, 99, 17, '#ffe9a1')
  for (let i = 0; i < 4; i++) out += pixel(151, 91 + i * 3, '#ff9873', 40)
  const ink = '#0a1741'
  function city(bottom, baseHeight, c, lite, win) {
    let band = ''
    for (let x = -5; x < 300;) {
      const w = 7 + random(12),
        y = bottom - 6 - random(baseHeight) - Math.floor((Math.abs(x - 150) * baseHeight) / 245)
      band += pixel(x, y, c, w, bottom - y) + pixel(x + w - 3, y, lite, 3, bottom - y)
      if (random(3)) band += pixel(x + 2, y - 2, c, w - 5, 2)
      if (random(2)) band += pixel(x + 3, y - 4 - random(4), c, 1, 8)
      for (let i = 2; i < w - 3; i += 3)
        for (let j = y + 2; j < bottom - 1; j += 3) {
          if (random(4)) band += pixel(x + i, j, win[random(win.length)], 2)
        }
      x += w
    }
    return band
  }
  out +=
    city(112, 16, '#785681', '#bd6a79', ['#ffbe81', '#ad668a', '#8c6288']) +
    city(119, 21, '#3e426e', '#684579', ['#ffb679', '#5f5b8c', '#877093'])
  // Stepped roofs, roof tanks and antennas.
  const tower = (x, y, w, h, face, shade) => {
    let str =
      pixel(x, y, face, w, h) +
      pixel(x + w - 4, y, shade, 4, h) +
      pixel(x - 1, y, ink, w + 2, 2) +
      pixel(x + 2, y - 3, face, w - 6, 3)
    for (let j = 4; j < h - 1; j += 4) {
      for (let i = 2; i < w - 4; i += 3)
        str += pixel(x + i, y + j, ['#57acc3', '#f9b66d', '#184371', '#226189', '#fbd580'][random(5)], 2, 2)
      str += pixel(x, y + j + 2, ink, w - 4)
    }
    return str
  }
  out += tower(229, 75, 14, 45, '#11375a', '#172249') + tower(46, 79, 21, 41, '#133356', '#152452')
  out += pixel(49, 68, ink, 1, 12) + pixel(56, 72, ink, 7, 5) + pixel(50, 68, '#ffc06c')
  // A mosque dome and the paired minarets against the warm horizon.
  out += circle(87, 106, 11, '#253461') + path('M78 100L87 91L96 100Z', '#253461') + pixel(87, 89, ink, 1, 6)
  for (const x of [71, 100]) {
    out += pixel(x, 87, ink, 4, 32) + pixel(x - 1, 86, '#222f53', 6, 2) + pixel(x - 1, 93, '#18284e', 6, 2)
    out += pixel(x + 1, 87, '#e9b671', 1, 7) + pixel(x + 1, 79, ink, 1, 6) + pixel(x, 83, ink, 3, 3)
  }
  // A rooftop communications mast.
  for (let i = 0; i < 82; i++) {
    const s = Math.floor(i * 0.087)
    out += pixel(259 - s, 25 + i, ink) + pixel(259 + s, 25 + i, ink)
    if (i % 9 === 0) out += pixel(259 - s, 25 + i, ink, 2 * s + 1)
    if (s > 1) out += pixel(259 - s + Math.round((2 * s * (i % 9)) / 8), 25 + i, ink)
  }
  for (const y of [35, 54, 62, 70]) out += pixel(252, y, ink, 15, 2) + pixel(253, y, '#d76075', 2)
  out += pixel(259, 16, ink, 1, 10) + pixel(258, 16, '#ff7082', 3, 2) + pixel(259, 15, '#fee680')
  out += city(126, 16, '#102346', '#1a3963', ['#327693', '#fbb46e', '#10b5bc', '#184b77'])
  out +=
    tower(6, 62, 19, 65, ink, '#121e39') +
    tower(26, 89, 17, 38, '#142c4b', ink) +
    tower(279, 49, 22, 78, ink, '#121a36')
  // Bridge cables and spot reflections along the lake.
  out += pixel(0, 127, 'url(#water)', 300, 66)
  for (let x = 0; x < 300; x++) if (random(4)) out += pixel(x, 126, random(2) ? '#fca658' : '#42b0af', 2)
  for (let i = 0; i < 560; i++) {
    const x = random(300),
      y = 128 + random(48)
    out += pixel(x, y, ['#4692a647', '#27356288', '#ffaa7066', '#182e5666'][random(4)], 1 + random(7))
  }
  for (let i = 0; i <= 100; i++) {
    const h = Math.round(23 * Math.sin((Math.PI * i) / 100))
    out += pixel(105 + i, 135 - h, '#3bfbda', 1, 2)
    if (i % 6 === 2 && h > 1) out += pixel(105 + i, 136 - h, '#5fb6ab', 1, h)
  }
  out += pixel(66, 135, ink, 169, 4) + pixel(66, 135, '#f9b16c', 169)
  out += repeated(10, (i) => pixel(75 + i * 17, 138, ink, 2, 5))
  out += pixel(0, 127, 'url(#water)', 300, 66).replace('<rect', '<rect opacity=".48"')
  for (let i = 0; i < 100; i++) {
    out += pixel(i, Math.floor(41 + i * 0.75 - i * i * 0.0028), ink)
    out += pixel(300 - i, Math.floor(67 + i * 0.79 - i * i * 0.0038), ink)
  }
  out +=
    pixel(31, 49, ink, 2, 54) +
    pixel(25, 56, ink, 15, 2) +
    pixel(26, 54, ink, 2, 3) +
    pixel(36, 54, ink, 2, 3)
  out += monogram(150, 33, 4) + star(108, 32, '#fffde2') + star(187, 59, '#fffde2')
  return svg(1200, 770, defs, `<g shape-rendering="crispEdges">${out}</g>`, 4)
}

// Covers share a 620px-wide central crop and inked, offset silhouettes.
function cover(colors, accent, background, subject) {
  const dots =
    '<pattern id="dots" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="2.5" fill="' +
    accent +
    '" opacity=".52"/></pattern>'
  const defs =
    dots +
    gradient('bg', colors, 80) +
    gradient('paper', ['#fffff7', '#ffebc9']) +
    gradient('steel', ['#f1fbff', '#97c0ef']) +
    gradient('face', ['#25375c', '#102040'])
  return svg(960, 620, defs, box(0, 0, 960, 620, 'url(#bg)') + background + subject)
}

function exam() {
  const backdrop =
    circle(490, 310, 340, '#91deff') +
    circle(490, 310, 300, 'url(#dots)') +
    path('M0 0H206L0 273ZM960 328L731 620H960Z', '#173797') +
    spark(190, 220, 34) +
    spark(736, 404, 36) +
    spark(777, 380, 12)
  let quiz =
    box(278, 118, 407, 423, navy, 30) +
    box(264, 103, 407, 423, '#4267fc', 26, navy) +
    box(272, 109, 391, 42, '#6d9bff', 20) +
    box(277, 156, 380, 356, 'url(#paper)', 14, navy, 6)
  for (let i = 0; i < 3; i++) {
    quiz += circle(301 + 29 * i, 130, 8, ['#ff795e', '#ffd16d', '#95ff94'][i], navy, 3)
    const y = 231 + i * 76
    quiz += box(316, y, 46, 46, i < 2 ? '#66e2ae' : 'white', 7, navy, 5)
    if (i < 2) quiz += wire(`M326 ${y + 18}l15 14 31 -38`, navy, 9)
    quiz +=
      box(388, y + 5, [192, 161, 202][i], 11, navy, 5) + box(388, y + 28, [119, 206, 132][i], 9, '#869ac4', 5)
  }
  quiz += box(316, 185, 280, 13, '#a9b4cb', 6) + box(316, 185, 186, 13, '#3267fe', 6)
  quiz += box(317, 456, 85, 23, '#8fbfff', 9, navy, 4) + box(491, 450, 130, 34, '#ffd641', 10, navy, 5)
  const clip =
    path(
      'M403 111V95Q403 84 416 84H447Q450 57 475 57Q502 57 504 84H536Q546 84 546 95V125H403Z',
      '#ffd45f',
      navy,
      7,
    ) + circle(475, 81, 8, ivory, navy, 4)
  const cursor = path('M568 356L697 424L641 437L678 505L645 522L610 452L572 493Z', ivory, navy, 10)
  return cover(
    ['#1756d3', '#518aff', '#2349c0'],
    '#1766d5',
    backdrop,
    group('rotate(-7 480 310)', quiz + clip) + stamp(666, 173, 67, '#b2f454') + cursor,
  )
}

function bmi() {
  const backdrop =
    path('M0 0H700L290 620H0Z', '#0f755f') +
    circle(476, 308, 278, '#12bba3') +
    circle(466, 292, 264, 'url(#dots)') +
    wire('M0 319H150L191 253L250 407L292 320H668L700 238L739 358L773 320H960', '#baffce', 6) +
    spark(229, 130, 28) +
    spark(723, 456, 34)
  let phone =
    box(369, 84, 242, 470, navy, 42, navy) +
    box(356, 72, 242, 470, '#b3edc7', 42, navy) +
    box(367, 84, 220, 446, ivory, 32, navy, 5) +
    box(440, 97, 74, 16, navy, 9) +
    box(401, 148, 152, 14, navy, 7) +
    box(418, 174, 120, 9, '#7b9eaf', 7)
  for (let i = 0; i < 2; i++)
    phone +=
      box(401, 395 + i * 36, 154, 6, '#bbcdce', 4) +
      circle(446 + i * 62, 398 + i * 36, 12, '#64dcb7', navy, 4)
  phone += box(402, 468, 151, 33, '#137569', 14, navy, 4)
  phone += box(302, 218, 363, 154, navy, 23) + box(293, 210, 363, 154, '#e7ffeb', 23, navy, 7)
  const cx = 474,
    cy = 332
  for (let i = 0; i < 16; i++) {
    const color = ['#50a4fc', '#2fce98', '#ffc74f', '#ff724a'][Math.floor(i / 4)]
    phone += group(`rotate(${i * 11 - 82.5} ${cx} ${cy})`, box(cx - 7, 235, 14, 29, color, 3))
  }
  phone += path('M460 330L538 261L485 344Z', navy) + circle(cx, cy, 17, '#ffe765', navy, 6)
  return cover(['#05534c', '#17a48e', '#075454'], '#005d57', backdrop, group('rotate(7 476 300)', phone))
}

function messaging() {
  let backdrop =
    path('M-40 574L542 -34H737L85 656Z', '#c9ffdd') +
    path('M633 620L960 280V620Z', '#4eb692') +
    circle(474, 310, 287, 'url(#dots)')
  let chain = wire('M0 340H227V147H720V467H960M263 340V492H493', navy, 6)
  for (const [x, y] of [
    [227, 340],
    [227, 147],
    [720, 147],
    [720, 467],
    [263, 492],
    [493, 492],
  ]) {
    chain += box(x - 17, y - 17, 34, 34, '#ffbf49', 8, navy, 5)
  }
  const bubble = 'M0 48Q0 0 48 0H268Q316 0 316 48V140Q316 190 268 190H107L38 237V190Q0 186 0 140Z'
  const talk = group(
    'translate(271 134) rotate(-5 160 120)',
    group('translate(9 12)', path(bubble, navy)) +
      path(bubble, '#fffbe9', navy) +
      repeated(3, (i) => circle(92 + 66 * i, 96, 17, i === 1 ? '#1cad83' : '#182b60')),
  )
  const reply = group(
    'translate(694 282) scale(-.86 .86) rotate(-5 160 120)',
    group('translate(-10 12)', path(bubble, navy)) +
      path(bubble, '#127855', navy) +
      wire('M78 76H243M78 115H181', '#f7fbe2', 16),
  )
  return cover(
    ['#66da99', '#98f2b8', '#42b48c'],
    '#207965',
    backdrop,
    chain +
      talk +
      reply +
      circle(642, 171, 52, '#ffcb5b', navy, 7) +
      path('M649 128L612 177H636L630 214L674 159H649Z', navy) +
      spark(152, 192, 37) +
      spark(799, 410, 32),
  )
}

function social() {
  const backdrop =
    circle(491, 310, 320, '#efa1fa') +
    circle(491, 310, 288, 'url(#dots)') +
    path('M0 380L301 322L0 517ZM960 172L709 259L960 27Z', '#ffa78c') +
    spark(252, 132, 29) +
    spark(694, 482, 46) +
    spark(735, 455, 13)
  let horn =
    path('M333 352H415L443 492L423 516H343L355 475Z', '#cc467b', navy, 9) +
    path('M347 348H415L437 477H383Z', '#fa7655', navy, 7) +
    box(257, 274, 114, 126, '#bc3063', 34, navy) +
    box(285, 256, 180, 160, '#ff7657', 31, navy) +
    box(306, 274, 128, 24, '#ffb58b', 10) +
    box(335, 245, 33, 181, '#ffcc61', 13, navy, 6) +
    path('M412 254Q498 250 578 157V514Q500 417 412 411Z', '#fff0c4', navy) +
    path('M421 367Q503 375 571 423V494Q499 413 421 407Z', '#ffc57b') +
    '<ellipse cx="580" cy="334" rx="67" ry="189" fill="#ff864d" stroke="#101d43" stroke-width="9"/>' +
    '<ellipse cx="580" cy="334" rx="43" ry="158" fill="#702567" stroke="#101d43" stroke-width="7"/>' +
    path('M541 287Q620 336 541 377Z', '#ffbb5c', navy, 5) +
    wire('M685 334H750M675 276L722 248M675 392L730 431', navy, 15)
  const love = group(
    'translate(370 157) rotate(-12)',
    circle(0, 0, 58, ivory, navy, 7) +
      path('M0 31Q-57 -5 -26 -25Q-13 -32 0 -17Q16 -35 30 -23Q53 -4 0 31Z', '#ff565d', '#ad2f61', 4),
  )
  return cover(
    ['#562ab4', '#b552d0', '#7135c1'],
    '#8a37a1',
    backdrop,
    group('rotate(-16 480 310)', horn) + love,
  )
}

function pos() {
  const backdrop =
    path('M-15 105L984 535V664L-18 251Z', '#f26343') +
    circle(458, 276, 298, '#ffd988') +
    circle(458, 276, 264, 'url(#dots)') +
    repeated(4, (i) => wire(`M0 ${411 + i * 26}L314 ${532 + i * 26}`, ivory, 6)) +
    spark(734, 178, 42) +
    spark(773, 130, 17) +
    spark(229, 298, 26)
  let till =
    box(287, 242, 375, 201, '#266d89', 24, navy) +
    box(269, 226, 370, 194, '#88e8d6', 24, navy) +
    box(293, 246, 157, 152, '#127279', 12, navy, 6) +
    box(495, 108, 83, 140, '#147879', 10, navy) +
    box(405, 94, 240, 108, '#96efdf', 17, navy) +
    box(421, 109, 207, 75, 'url(#face)', 9, navy, 5) +
    path('M303 275H438L431 368H323Z', '#084d60', navy, 4)
  for (let i = 0; i < 4; i++) till += wire(`M${453 + i * 40} 125h22v43h-22z`, '#8df294', 5)
  till += circle(524, 169, 4, '#8df294')
  for (let i = 0; i < 12; i++) {
    const x = 467 + (i % 4) * 39,
      y = 251 + Math.floor(i / 4) * 50
    till += box(x, y, 31, 34, i > 9 ? '#ff994f' : ivory, 5, navy, 4)
  }
  till +=
    box(244, 410, 446, 108, navy, 14, navy) +
    box(235, 400, 435, 104, '#48b7ba', 14, navy) +
    box(264, 426, 376, 54, '#a8eee1', 7, navy, 6) +
    box(387, 441, 130, 18, navy, 9)
  const paper =
    path(
      'M318 337V126L331 115L343 126L355 115L367 126L379 115L391 126L403 115L416 126V337Z',
      'url(#paper)',
      navy,
      5,
    ) +
    wire('M338 160H398M338 181H370M338 201H398M338 226H368M338 252H398M338 266H398', navy, 5) +
    box(304, 328, 126, 15, navy, 6)
  const cart =
    circle(660, 412, 90, '#ffce52', navy, 8) +
    wire('M601 370H622L645 437H698M633 393H717L702 426H642M659 394L663 422M689 393L684 425', navy, 7) +
    circle(657, 458, 8, navy) +
    circle(693, 458, 8, navy)
  return cover(
    ['#f26643', '#fe9953', '#f44d43'],
    '#e87a4a',
    backdrop,
    group('rotate(-4 480 300)', till + paper) + cart,
  )
}

function server() {
  const backdrop =
    circle(481, 307, 347, '#423ca9') +
    circle(481, 307, 314, 'url(#dots)') +
    repeated(5, (i) => wire(`M-10 ${128 + i * 38}H${100 + i * 15}l150 150H800l122 -122H970`, '#7884ec', 4)) +
    repeated(4, (i) => wire(`M-10 ${430 + i * 35}H${80 + i * 22}l160 -70H795l115 115H970`, '#617be3', 4)) +
    spark(212, 116, 24) +
    spark(712, 462, 25)
  let rack = ''
  for (let i = 2; i >= 0; i--) {
    const unit =
      path('M0 0L91 -65H414L326 0Z', 'url(#steel)', navy, 7) +
      path('M326 0L414 -65V45L326 110Z', '#435eab', navy, 7) +
      box(0, 0, 326, 110, '#9ca7ed', 6, navy, 7) +
      box(13, 12, 299, 84, 'url(#face)', 6, navy, 5) +
      repeated(3, (j) => circle(45 + j * 31, 54, 10, ['#76ffc6', '#ffd45b', '#77d8ff'][j])) +
      repeated(10, (j) => box(162 + j * 14, 32, 7, 42, '#647dae', 2)) +
      repeated(5, (j) => wire(`M${349 + j * 11} ${9 - j * 8}v40`, navy, 5)) +
      repeated(6, (j) => wire(`M${182 + j * 15} -15l43 -33`, '#5c77ba', 6))
    rack += group(`translate(272 ${163 + i * 122})`, unit)
  }
  const cable =
    wire('M422 453V488Q422 536 371 536H256Q202 536 202 485V433', navy, 14) +
    wire('M422 453V488Q422 536 371 536H256Q202 536 202 485V433', '#40ecca', 7) +
    box(184, 383, 36, 49, '#52ffe1', 6, navy, 6) +
    box(189, 365, 26, 22, '#b1e6ff', 0, navy, 5)
  return cover(
    ['#262773', '#5259dd', '#132069'],
    '#8d91ff',
    backdrop,
    rack + cable + stamp(646, 164, 59, '#70f0cb'),
  )
}

function debug() {
  const backdrop =
    path('M0 40L884 620H550L0 284Z', '#ff986a') +
    circle(467, 309, 318, '#fff1b0') +
    circle(467, 309, 284, 'url(#dots)') +
    spark(776, 256, 30) +
    spark(212, 391, 24)
  let terminal =
    box(246, 160, 415, 307, navy, 24, navy) +
    box(232, 146, 415, 307, '#81b9f9', 24, navy) +
    box(246, 200, 386, 238, 'url(#face)', 13, navy, 5) +
    repeated(3, (i) => circle(264 + i * 26, 173, 7, ['#ff724e', '#ffe374', '#8ef3cd'][i], navy, 3)) +
    wire('M273 237l20 18 -20 18M307 274H344', '#7bf5b3', 8)
  for (let y = 0; y < 4; y++)
    terminal += box(277, 303 + y * 32, 120 + y * 19, 9, ['#ff785c', '#63ebd3', '#fff9c9', '#63ebd3'][y], 5)
  const glass =
    wire('M653 395L737 505', navy, 58) +
    wire('M659 403L737 505', '#4673e0', 41) +
    wire('M685 424L742 499', '#84bdff', 9) +
    circle(574, 289, 144, '#6693f3', navy, 9) +
    circle(574, 289, 123, '#c9f6f5', navy, 7) +
    wire('M483 271A92 92 0 0 1 542 205', 'white', 12)
  const insect = group(
    'translate(574 298) rotate(-18)',
    wire(
      'M-33 -23L-64 -39V-52M-43 0H-70M-40 26L-67 45V58M33 -23L64 -39V-52M43 0H70M40 26L67 45V58M-14 -43L-40 -77M14 -43L40 -77',
      navy,
      9,
    ) +
      circle(0, -42, 29, navy) +
      box(-48, -34, 96, 98, '#ff6746', 41, navy, 7) +
      wire('M0 -29V59', navy, 7) +
      circle(-23, -5, 7, navy) +
      circle(26, 12, 7, navy) +
      circle(-22, 29, 7, navy),
  )
  return cover(['#ff9a59', '#f8c965', '#fd8b4a'], '#e09d47', backdrop, terminal + glass + insect)
}

// Decode each standalone SVG in a blank, offline Chromium context and use
// the browser's built-in WebP encoder at its native pixel dimensions.
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ offline: true })
  const dir = new URL('../public/art/', import.meta.url)
  await mkdir(dir, { recursive: true })
  const artwork = { arn: avatar, channel: dhaka, exam, bmi, messaging, social, pos, server, debug }
  for (const [name, draw] of Object.entries(artwork)) {
    const data = await page.evaluate(async (xml) => {
      const img = new Image()
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml)
      await img.decode()
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
      canvas.getContext('2d').drawImage(img, 0, 0)
      return canvas.toDataURL('image/webp', 0.93)
    }, draw())
    if (!data.startsWith('data:image/webp;base64,')) throw new Error('WebP encoder unavailable')
    const bytes = Buffer.from(data.split(',')[1], 'base64')
    await writeFile(new URL(name + '.webp', dir), bytes)
    console.log(name, bytes.length, 'bytes')
  }
} finally {
  await browser.close()
}
