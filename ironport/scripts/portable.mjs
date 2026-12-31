/** Build a single local HTML file without any application server or CDNs. */
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { strict as assert } from 'node:assert'
import { build } from 'vite'
import react from '@vitejs/plugin-react'
import { media } from '../src/media.ts'

const result = await build({
  configFile: false,
  plugins: [react()],
  base: './',
  build: {
    write: false, copyPublicDir: false, cssCodeSplit: false, modulePreload: false,
    assetsInlineLimit: Number.MAX_SAFE_INTEGER,
    rolldownOptions: { output: { codeSplitting: false } },
  },
  logLevel: 'error',
})
const outputs = (Array.isArray(result) ? result : [result]).flatMap(r => r.output)
const js = outputs.filter(o => o.type === 'chunk')
const css = outputs.filter(o => o.fileName.endsWith('.css'))
assert.equal(js.length, 1)
assert.equal(css.length, 1)
const dataURL = async (file, type) => 'data:' + type + ';base64,' + (await readFile(file)).toString('base64')
let page = String(outputs.find(o => o.fileName.endsWith('.html')).source)
let code = js[0].code
for (const url of Object.values(media)) {
  const image = await dataURL('public/' + url, 'image/webp')
  assert.ok(code.includes(url), 'Unreferenced asset: ' + url)
  code = code.replaceAll(url, image)
}
const copyright = await readFile('public/THIRD-PARTY.txt','utf8')
page = page
  .replace(/<link[^>]+rel="preload"[^>]*>/g, '')
  .replace(/<meta property="og:image"[^>]*>/, '')
  .replace(/<img[^>]+src="\.\/media\/front.webp"[^>]*>/, '')
  .replace(/<link[^>]+rel="stylesheet"[^>]*>/g, () => '<style>' + css[0].source + '</style>')
  .replace(/<script type="module"[^>]*><\/script>/g, '')
  .replace('</body>', () => '<script type="module">' + code.replace(/<\/script/gi, '<\\/script') + '</script>\n</body>')
  .replace('</body>', () => '<script type="text/plain" id="third-party-licenses">\n' + copyright + '\n</script>\n</body>')
assert.doesNotMatch(page, /(?:src|href)="\.\/(?:assets|media)\//)
assert.ok(page.includes('font/woff2') && page.includes('data:image/webp'))
assert.ok(page.includes('href="data:image/svg+xml'), 'The favicon must be available offline')
await mkdir('delivery', { recursive:true })
await writeFile('delivery/Nihal-Portfolio.html', page)
console.log('Saved delivery/Nihal-Portfolio.html (' + (Buffer.byteLength(page) / 1048576).toFixed(2) + ' MiB)')
