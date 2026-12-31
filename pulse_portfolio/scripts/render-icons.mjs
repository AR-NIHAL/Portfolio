// Rebuild after editing IconDrawing. This uses no network or website assets.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import { createServer } from 'vite'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

const vite = await createServer({
  configFile: false,
  logLevel: 'error',
  server: { middlewareMode: true, watch: null, hmr: false },
  optimizeDeps: { noDiscovery: true },
})
try {
  const { IconDrawing, tiles, atlasWidth, atlasHeight } = await vite.ssrLoadModule('/src/Icon.tsx')
  const pulse = await readFile('public/pulse.svg', 'base64')
  const drawings = tiles.map(tile => ({
    ...tile,
    svg: renderToStaticMarkup(createElement(IconDrawing, tile))
      .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')
      .replace('/pulse.svg', 'data:image/svg+xml;base64,' + pulse),
  }))

  await mkdir('public/icon-skin', { recursive: true })
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome', args: ['--disable-gpu'] })
  try {
    const page = await browser.newPage()
    for (const scale of [1, 2, 3]) {
      const png = await page.evaluate(async ({ width, height, drawings, scale }) => {
        const sheet = document.createElement('canvas')
        sheet.width = width * scale
        sheet.height = height * scale
        const ctx = sheet.getContext('2d', { willReadFrequently: true })
        for (const { name, x, y, size, svg } of drawings) {
          const tile = new Image()
          tile.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
          await tile.decode()
          const side = size * scale
          ctx.drawImage(tile, x * scale, y * scale, side, side)
          const pixels = ctx.getImageData(x * scale, y * scale, side, side).data
          if (!pixels.some((v, i) => i % 4 === 3 && v > 0)) throw Error('Empty icon: ' + name)
        }
        return sheet.toDataURL('image/png').split(',')[1]
      }, { width: atlasWidth, height: atlasHeight, drawings, scale })
      const file = 'public/icon-skin/desktop' + (scale === 1 ? '' : '@' + scale + 'x') + '.png'
      const data = Buffer.from(png, 'base64')
      await writeFile(file, data)
      console.log(file, drawings.length, 'icons,', data.length, 'bytes')
    }
  } finally {
    await browser.close()
  }
} finally {
  await vite.close()
}

