import { build } from 'vite'
import { launch } from '../tests/chromium.mjs'

/** Bundle just the asset generator into a fresh blank browser with no server. */
export async function generate(entry) {
  const bundle = await build({
    configFile: false,
    logLevel: 'error',
    build: {
      lib: { entry, formats: ['iife'], name: 'Asset' },
      copyPublicDir: false, write: false, minify: false,
      rolldownOptions: { output: { codeSplitting: false } },
    },
  })
  const { output } = Array.isArray(bundle) ? bundle[0] : bundle
  const browser = await launch()
  try {
    const page = await browser.newPage()
    page.on('console', msg => console.log(msg.type(), msg.text().slice(0, 350)))
    await page.addScriptTag({ content: output.find(part => part.type === 'chunk').code })
    return await page.evaluate(async () => Asset.generate())
  } finally {
    await browser.close()
  }
}
