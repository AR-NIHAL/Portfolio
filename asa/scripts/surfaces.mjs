// Run the procedural texture artists at build time so visitors only decode images.
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { mkdir, writeFile } from 'node:fs/promises'

const dev=await createServer({server:{host:'127.0.0.1',port:5192,open:false,hmr:false},logLevel:'error'})
await dev.listen()
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true})
try {
  const page=await browser.newPage()
  await page.route('**/surface-bake',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Texture bake</title>'}))
  await page.goto(dev.resolvedUrls.local[0]+'surface-bake')
  await mkdir('public/surfaces',{recursive:true})
  const items=await page.evaluate(async()=>{
    const {grain,mousePad,wall,monitor}=await import('/src/room/graphics.ts')
    const {skyline}=await import('/src/room/city.ts')
    const sources={skyline:skyline(),wood:grain(),oak:grain(true),wall:wall(),mat:mousePad(),code:monitor(true),network:monitor()}
    return Object.entries(sources).map(([name,tex])=>{
      const screen=name==='network'||name==='code'
      const quality=screen?.974:name==='skyline'?.92:name==='wall'?.59:.77
      return [name+'.webp',tex.image.toDataURL('image/webp',quality).split(',')[1]]
    })
  })
  for(const [name,payload] of items){
    const file=Buffer.from(payload,'base64')
    console.log(name,file.length)
    await writeFile('public/surfaces/'+name,file)
  }
} finally {
  await browser.close()
  await dev.close()
}
