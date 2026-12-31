// Run from the project root after changing window chrome, the TV or hero styles.
// Render the original CSS on empty controls so no text or personal details
// end up in a bitmap. No server, external requests or desktop capture needed.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'

const read = name => readFile('src/' + name + '.css', 'utf8')
const source = (await Promise.all(['desktop', 'personal', 'home'].map(read)))
  .join('\n')
  .replace(/url\(["']?\/brushed-metal\.webp["']?\),\s*/, '')
  .replaceAll('.scrollXP::-webkit-scrollbar-thumb', '.scroll-thumb')
  .replaceAll('.scrollXP::-webkit-scrollbar-button:single-button:vertical:decrement', '.scroll-button.up')
  .replaceAll('.scrollXP::-webkit-scrollbar-button:single-button:vertical:increment', '.scroll-button.down')
  .replaceAll('.scrollXP::-webkit-scrollbar-button:single-button', '.scroll-button')

// Natural width, height and source markup. All tiles have their own gutters,
// including around the alpha gradients, to prevent edge bleed at browser zoom.
const items = [
  ['bevel', 260, 170, '<div class="part tvBevel"><i class="glass-edge"></i></div>'],
  ['glare', 184, 118, '<div class="part glare"></div>'],
  ['caption', 8, 134, '<div class="part tvCaption"></div>'],
  ['metal', 158, 152, '<div class="part metal"></div>'],
  ['cream', 86, 76, '<div class="part cream"></div>'],
  ['silver', 240, 42, '<button class="part gloss"></button>'],
  ['red', 240, 42, '<button class="part gloss red"></button>'],
  ['start', 102, 30, '<button class="part start"></button>'],
  ['tray', 122, 30, '<div class="part tray"></div>'],
  ['current', 164, 24, '<div class="tasks"><button class="part current"></button></div>'],
  ['title', 8, 29, '<div class="active"><div class="part bar"></div></div>'],
  ['taskbar', 8, 30, '<div class="part taskbar"></div>'],
  ['control', 19, 19, '<div class="bar"><button class="part"></button></div>'],
  ['close', 19, 19, '<div class="bar"><button class="part close"></button></div>'],
  ['grip', 14, 14, '<div class="part grip"></div>'],
  ['thumb', 15, 32, '<div class="part scroll-thumb"></div>'],
  ['up', 15, 15, '<div class="part scroll-button up"></div>'],
  ['down', 15, 15, '<div class="part scroll-button down"></div>'],
  ['key', 18, 11, '<div class="tvKeys"><div><button class="part"></button></div></div>'],
  ['power', 20, 20, '<button class="part tvPower"></button>'],
  ['silver-shade', 240, 74, '<button class="gloss cast"></button>'],
  ['red-shade', 240, 74, '<button class="gloss red cast"></button>'],
]
const width = 496
const pad = 4
let x = pad, y = pad, rowHeight = 0
const tiles = items.map(([name, w, h, markup]) => {
  if (x + w + pad > width) {
    x = pad
    y += rowHeight + 2 * pad
    rowHeight = 0
  }
  const tile = { name, x, y, w, h, markup }
  rowHeight = Math.max(rowHeight, h)
  x += w + 2 * pad
  return tile
})
const height = y + rowHeight + pad
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'chrome',
  args: ['--disable-gpu'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1024, height: 800 } })
  await page.setContent(`<!doctype html><style>${source}
    html, body { background: transparent; }
    #pool { width: 880px; container-type: inline-size; }
    .tile { overflow: hidden; position: absolute; }
    #pool .tile :not(.part, .cast, .glass-edge) { display: contents; }
    #pool .part {
      display: block; position: absolute; inset: 0;
      width: 100%; height: 100%; min-width: 0; min-height: 0;
      border: 0; border-radius: 0; padding: 0; margin: 0;
    }
    #pool .part::before, #pool .part::after { content: none }
    #pool .glass-edge {
      position: absolute; inset: 9px; border-radius: 6px; box-shadow: 0 0 2px 0.5px #161510;
    }
    #pool .cast {
      position: absolute; inset: 15px; width: 210px; height: 44px; background: none;
      border-color: transparent;
    }
  </style><div id="pool"></div>`)
  await page.mouse.move(1000, 750)
  await mkdir('public/skins', { recursive: true })

  async function capture(file, w, h, markup, webp = false) {
    await page.locator('#pool').evaluate((el, html) => {
      el.innerHTML = html
      // Only the surrounding shadow is needed here. Insets are on the face.
      for (const cast of el.querySelectorAll('.cast')) {
        cast.style.boxShadow = getComputedStyle(cast).boxShadow
          .split(/, (?=rgba?\()/).filter(shadow => !shadow.includes('inset')).join(', ')
      }
    }, markup)
    const png = await page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: w, height: h } })
    let bytes = png
    if (webp) {
      const encoded = await page.evaluate(async data => {
        const image = new Image()
        image.src = 'data:image/png;base64,' + data
        await image.decode()
        const canvas = document.createElement('canvas')
        canvas.width = image.width
        canvas.height = image.height
        canvas.getContext('2d').drawImage(image, 0, 0)
        return canvas.toDataURL('image/webp', 0.95).split(',')[1]
      }, png.toString('base64'))
      bytes = Buffer.from(encoded, 'base64')
    }
    await writeFile('public/skins/' + file, bytes)
    console.log(file, w + '×' + h, bytes.length, 'bytes')
  }

  // Separate the tiny repeating phosphor texture from the scalable vignette.
  await page.locator('#pool').evaluate(el => {
    el.innerHTML = '<div class="tvGlass"></div>'
    const { backgroundImage } = getComputedStyle(el.firstChild, '::after')
    const split = backgroundImage.lastIndexOf(', linear-gradient(')
    if (split < 0) throw Error('The glass overlay no longer follows the expected gradient order.')
    const css = document.createElement('style')
    css.textContent = '.scan {background-image:' + backgroundImage.slice(0, split) + '}' +
      '.glare {background-image:' + backgroundImage.slice(split + 2) +
      ';box-shadow:inset 0 0 6px 0.6px #000c}'
    document.head.append(css)
  })
  await capture('scan.png', 3, 3, '<div class="scan" style="width:3px;height:3px"></div>')
  await capture('vent.png', 4, 4, '<div class="tvKeys" style="display:block;padding:0"><i style="display:block;width:4px;height:4px"></i></div>')
  await capture('shadow.png', 120, 120, `<div class="frame active"
    style="left:28px;top:28px;width:64px;height:64px;background:none;border-color:transparent"></div>`)
  await capture('tv.webp', 840, 616, `
    <div class="tvPanel" style="position:absolute;left:20px;top:20px;margin:0;width:800px;height:576px">
      <i class="screw"></i><i class="screw"></i><i class="screw"></i><i class="screw"></i>
      <div class="tvHousing" style="height:100%"></div>
    </div>`, true)
  const layout = tiles.map(({ x, y, w, h, markup }) =>
    `<div class="tile" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${markup}</div>`
  ).join('')
  await capture('controls.png', width, height, layout)

  const percent = n => Number((n * 100).toFixed(6)) + '%'
  const coords = tiles.map(({ name, x, y, w, h }) =>
    `  --skin-${name}: url('/skins/controls.png') ${percent(x / (width - w))} ${percent(y / (height - h))} / ${percent(width / w)} ${percent(height / h)} no-repeat;`
  )
  const css = await read('skins')
  const start = '/* skin coordinates */'
  const end = '/* end coordinates */'
  if (!css.includes(start) || !css.includes(end)) throw Error('Missing skin coordinates markers')
  const generated = [start, ':root {', ...coords, '}', end].join('\n')
  await writeFile('src/skins.css', css.slice(0, css.indexOf(start)) + generated + css.slice(css.indexOf(end) + end.length))
} finally {
  await browser.close()
}
