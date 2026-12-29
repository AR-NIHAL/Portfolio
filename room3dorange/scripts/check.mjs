import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { preview } from 'vite'

const site=process.env.SITE_URL ? null : await preview({preview:{host:'127.0.0.1',open:false}})
const base=process.env.SITE_URL || site.resolvedUrls.local[0]
console.log('Testing',base)
const browser=await chromium.launch({channel:process.env.BROWSER || 'chrome',headless:true,
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const errors=[]
const context=await browser.newContext({viewport:{width:1366,height:820},reducedMotion:'reduce'})
await mkdir('tmp/qa',{recursive:true})
context.on('page',p=>{
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
})
try {
  const page=await context.newPage()
  page.setDefaultTimeout(30000)
  const button=(name)=>page.getByRole('button',{name,exact:true})
  const testWidth=async(w,h)=>{
    await page.setViewportSize({width:w,height:h})
    await page.waitForTimeout(250)
    const problem=await page.evaluate(()=>{
      const names=['h1','.actions','.room-controls','nav.open','.proj-grid','.lab-demo','.reach','footer','.job']
      return [...document.querySelectorAll(names.join(','))].filter(e=>{
        const r=e.getBoundingClientRect()
        return r.right>innerWidth+.5||r.left<-.5
      }).map(e=>e.className)
    })
    assert.deepEqual(problem,[],'Horizontal overflow at '+w+': '+problem)
    assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth), 'Page wider than '+w)
  }
  await page.goto(base)
  await page.locator('.room.live canvas').waitFor({timeout:60000})
  await page.evaluate(()=>document.fonts.ready)
  await page.screenshot({path:'tmp/qa/desktop.png'})
  console.log('WebGL ready')
  const still=await page.locator('.model').screenshot()
  await button('Play motion').click()
  await page.waitForTimeout(450)
  await button('Pause motion').click()
  await page.waitForTimeout(230)
  const moved=await page.locator('.model').screenshot()
  assert(!still.equals(moved),'Playing should animate the room')
  await page.waitForTimeout(250)
  assert(moved.equals(await page.locator('.model').screenshot()),'Pause should hold the current frame')
  const pin=page.locator('.hotspot').first()
  const initial=await pin.getAttribute('style')
  const model=page.locator('.model')
  await model.press('ArrowLeft')
  await page.waitForTimeout(250)
  assert.notEqual(await pin.getAttribute('style'),initial)
  await button('Reset view').click()
  await page.waitForTimeout(250)
  assert.equal(await pin.getAttribute('style'),initial)
  const box=await model.boundingBox()
  await page.mouse.move(box.x+box.width*.55,box.y+box.height*.7)
  await page.mouse.down()
  await page.mouse.move(box.x+box.width*.71,box.y+box.height*.7,{steps:4})
  await page.mouse.up()
  assert.notEqual(await pin.getAttribute('style'),initial)
  await button('Reset view').click()
  await button('Expand workspace').click()
  await page.getByRole('dialog').waitFor()
  await button('Focus on desk').click()
  await page.locator('.expanded.desk-focus').waitFor()
  await page.waitForTimeout(250)
  await page.screenshot({path:'tmp/qa/desk.png'})
  await button('Show entire room').click()
  await page.locator('.desk-focus').waitFor({state:'detached'})
  await page.keyboard.press('Escape')
  await page.getByRole('dialog').waitFor({state:'hidden'})
  console.log('Motion, keyboard, drag, reset, expand and Escape pass')
  const downloading=page.waitForEvent('download')
  await page.getByText('Download CV').click()
  const file=await downloading
  assert.equal(file.suggestedFilename(),'Ashikur-Rahman-Nihal-CV.pdf')
  assert.equal(await file.failure(),null)
  for(const link of ['https://github.com/AR-NIHAL/Online-Exam-Evaluator','https://github.com/AR-NIHAL/BmiCalculator','https://www.linkedin.com/in/arnihal/','mailto:arnihal.cs@gmail.com']){
    assert(await page.locator('a[href="'+link+'"]').count()>0)
  }
  await button('Expand workspace').click()
  await page.locator('.hotspot[href="#lab"]').click()
  await page.waitForURL('**/#lab')
  await page.getByRole('dialog').waitFor({state:'hidden'})
  const prediction=page.locator('.lab-vote strong')
  for(const [k,expected] of [[1,'Class B'],[3,'Class A'],[5,'Class B']]){
    await page.locator('.lab-options button').getByText(String(k),{exact:true}).click()
    assert.equal((await prediction.innerText()).trim(),expected)
  }
  const plot=page.locator('.lab-plot')
  const samples=page.locator('.lab-description')
  const prev=await samples.innerText()
  await button('Add A').click()
  await plot.click({position:{x:35,y:34}})
  assert.notEqual(await samples.innerText(),prev)
  await button('Undo last sample').click()
  assert.equal(await samples.innerText(),prev)
  await button('Predict').click()
  await plot.press('ArrowRight')
  assert.notEqual(await samples.innerText(),prev)
  await button('Reset experiment').click()
  assert.equal(await samples.innerText(),prev)
  console.log('CV, contact and repo links, hotspot navigation and KNN interactions pass')
  await page.mouse.move(2,2)
  for(const id of ['about','projects','experience','lab','contact']){
    await page.locator(id==='contact'?'.talk':'nav [href="#'+id+'"]').click()
    await page.waitForURL('**/#'+id)
    await page.waitForTimeout(120)
    await page.screenshot({path:'tmp/qa/'+id+'.png'})
  }
  for(const width of [1920,1536,1280,1024,910,850,768,430,393,360,320]){
    await testWidth(width,width<600?850:900)
  }
  await button('Open menu').click()
  await page.locator('nav [href="#projects"]').click()
  await page.waitForURL('**/#projects')
  assert(!(await page.locator('nav').isVisible()))
  await testWidth(390,844)
  await page.locator('.brand').click()
  await page.waitForURL('**/#home')
  await page.waitForTimeout(200)
  await page.screenshot({path:'tmp/qa/mobile.png',fullPage:true})
  console.log('Desktop and mobile widths and nav pass')
  await page.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type,...opts){
      return type.includes('webgl')?null:get.call(this,type,...opts)
    }
  })
  await page.goto(base)
  await page.locator('img.poster').waitFor()
  await page.locator('img.poster').evaluate(el=>el.decode())
  assert(await page.locator('img.poster').evaluate(el=>el.naturalWidth>700))
  assert.equal(await page.locator('canvas').count(),0)
  await page.getByText('View projects').click()
  await page.waitForURL('**/#projects')
  assert.deepEqual(errors,[])
  console.log('Static fallback and browser checks pass')
} finally {
  await browser.close()
  site?.httpServer.close()
}
