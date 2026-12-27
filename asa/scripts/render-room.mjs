// Capture just the local WebGL model, keeping its transparent background.
import { chromium } from 'playwright-core'
import { writeFile } from 'node:fs/promises'

const browser = await chromium.launch({channel: process.env.BROWSER || 'chrome', headless: true,
  args:['--enable-unsafe-swiftshader', '--use-angle=swiftshader']})
try {
  const page = await browser.newPage({viewport:{width:1500,height:1040},reducedMotion:'reduce',deviceScaleFactor:1.6})
  await page.goto(process.env.SITE_URL || 'http://127.0.0.1:5173')
  await page.addStyleTag({content:`
    body, :root, #home {background: transparent !important}
    .stage::before,.intro,.hotspot,.room-controls,header {visibility:hidden !important}
    .room-space {width: 880px !important; aspect-ratio: 1099/935; margin:0}
    .hero {display:flex; justify-content:center}
  `})
  await page.locator('.room.live canvas').waitFor({timeout:60000})
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
  const png=await page.locator('.model').screenshot({omitBackground:true})
  const webp=await page.evaluate(async data=>{
    const img=new Image()
    img.src='data:image/png;base64,'+data
    await img.decode()
    const buf=document.createElement('canvas')
    buf.width=img.width
    buf.height=img.height
    const ctx=buf.getContext('2d')
    ctx.drawImage(img,0,0)
    if(ctx.getImageData(0,0,1,1).data[3]!==0||ctx.getImageData(buf.width/2,buf.height/2,1,1).data[3]===0)throw new Error('Incorrect frame')
    return buf.toDataURL('image/webp',.94).split(',')[1]
  },png.toString('base64'))
  const data=Buffer.from(webp,'base64')
  await writeFile('public/workspace.webp',data)
  console.log('Created public/workspace.webp',data.length,'bytes')
} finally {
  await browser.close()
}
