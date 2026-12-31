// The browser supplies WebGL for the original model and a native WebP encoder.
import { writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import { createServer } from 'vite'

const server = await createServer({
  configFile: false,
  logLevel: 'error',
  server: { host: '127.0.0.1', port: 5199, hmr: false },
})
await server.listen()
try {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
  try {
    const page = await browser.newPage()
    await page.route('**/render.html', route => route.fulfill({contentType:'text/html', body:'<!doctype html>'}))
    await page.goto(server.resolvedUrls.local[0] + 'render.html')
    const images = await page.evaluate(async () => (await import('/scripts/computer.ts')).renderComputer())
    for (const [name, image] of Object.entries(images)) {
      if (!image.startsWith('data:image/webp;base64,')) throw new Error('Requires WebP support')
      const data = Buffer.from(image.split(',')[1], 'base64')
      await writeFile(`public/${name}.webp`, data)
      console.log('Rendered', name, data.length, 'bytes')
    }
    const small = await page.evaluate(async (webp) => {
      const full = new Image()
      full.src = webp
      await full.decode()
      const canvas = document.createElement('canvas')
      canvas.width = 720
      canvas.height = 600
      const ctx = canvas.getContext('2d')
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(full, 0, 0, canvas.width, canvas.height)
      return canvas.toDataURL('image/webp', 0.78).split(',')[1]
    }, images.computer)
    await writeFile('src/preview.webp', Buffer.from(small, 'base64'))
  } finally {
    await browser.close()
  }
} finally {
  await server.close()
}
