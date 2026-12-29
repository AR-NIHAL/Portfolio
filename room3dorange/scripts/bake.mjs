// Bake soft shadows from rectangular emitters to diffuse light maps. Boxes here
// are low-cost blocking proxies, in the same meter scale as studio.ts.
import { chromium } from 'playwright-core'
import { mkdir, writeFile } from 'node:fs/promises'
const blockers = []
function block(x,y,z,w,h,d){
  blockers.push([x-w/2,x+w/2,y-h/2,y+h/2,z-d/2,z+d/2])
}
block(.34,1.62,-1.365,7.05,.18,2.29)
block(-2.18,.83,-1.38,1.12,1.45,1.55)
for(const x of [-2.76,3.44]) for(const z of [-2.14,-.5]) block(x,.8,z,.15,1.6,.15)
block(.15,.036,.54,5.27,.035,3.72)
block(-.88,1.04,.97,1.43,.34,1.28)
block(-.88,2,1.55,1.3,1.9,.29)
block(-.88,.52,.97,.25,1,.25)
block(-3.25,.5,1.78,.82,.95,.82)
block(-3.25,1.35,1.78,.56,.8,.62)
for(const [x,y,z,w,h] of [[.25,2.885,-1.96,3.12,1.49],[-1.99,2.925,-1.87,1.055,1.795]]){
  block(x,y,z,w+.09,h+.1,.135)
  block(x,1.755,z,.71,.07,.44)
  block(x,2,z-.08,.13,.5,.12)
}
block(2.95,2.7,-1.59,1.075,1.95,1.69)
block(.4,1.731,-.88,3.43,.032,1.12)
block(.09,1.821,-.858,1.98,.145,.65)
block(1.55,1.81,-.88,.24,.135,.41)
block(-2.74,1.91,-.8,.32,.39,.32)
block(.33,1.87,-1.65,2.13,.19,.2)
block(-1.94,4.15,-2.49,3.24,.12,.55)
block(-2.49,4.46,-2.46,.83,.53,.33)
block(-.9,4.56,-2.51,.68,.71,.09)
block(-1.49,4.4,-2.38,.36,.36,.3)
block(2.98,2.7,-2.67,2.3,5.23,.13)
block(-4.11,2.7,0,.1,5.4,6.1)
block(0,2.71,-2.85,8.6,5.35,.13)

function occluded(x,y,z,dx,dy,dz) {
  const ix=1/dx, iy=1/dy, iz=1/dz
  for (let i=0;i<blockers.length;i++) {
    const b=blockers[i]
    const ax=(b[0]-x)*ix,bx=(b[1]-x)*ix
    let near=Math.max(.0001,Math.min(ax,bx)), far=Math.min(.9999,Math.max(ax,bx))
    if(near>=far)continue
    const ay=(b[2]-y)*iy,by=(b[3]-y)*iy
    near=Math.max(near,Math.min(ay,by));far=Math.min(far,Math.max(ay,by))
    if(near>=far)continue
    const az=(b[4]-z)*iz,bz=(b[5]-z)*iz
    if(Math.max(near,Math.min(az,bz))<Math.min(far,Math.max(az,bz)))return true
  }
  return false
}
let seed=83113
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
// Position, extent, radiance in linear RGB, effective radius, sample count.
const lights=[
  [-3.86,3.25,.1,0,3.7,4.51, .36,2.3,4.2,5.7,24],
  [.28,2.93,-1.847,3.04,1.4,0, .09,1.45,2.0,2.6,12],
  [-1.99,2.925,-1.735,1.03,1.78,0, .25,1.19,1.56,2.2,10],
  [2.94,2.62,-.53,.95,1.8,0, 2.82,.77,.14,1.88,12],
  [-1.94,4.05,-2.36,2.95,.01,.052, 4.32,1.77,.48,2.14,16],
  [.68,4.46,-2.49,.63,.6,.01, 2.85,1.01,.21,1.42,10],
  [1.75,3.2,-2.49,.05,4.15,0, 3.2,1.14,.28,1.75,14],
  [4.07,2.8,-2.44,.05,4.2,0, 2.68,.96,.15,2,14],
  [.32,1.405,-.41,6.72,0,.07, .05,1.07,1.62,2.87,20],
  [-1.04,3.1,-2.53,4.62,.61,.08, .05,1.14,1.8,1.47,20],
  [1.41,6.1,3.9,3.6,.15,3.41, .65,.51,.39,12,14]
]
const ao=Array.from({length:22},(_,i)=>{
  const a=2.39996*i,h=Math.sqrt((i+.5)/22)
  const r=Math.sqrt(1-h*h)
  return [Math.sin(a)*r*.81,Math.cos(a)*r*.81,h*.81]
})
const samples=lights.map(l=>Array.from({length:l[10]},(_,i)=>[
  l[0]+((i+.5)/l[10]-.5)*l[3],
  l[1]+(((i+.5)*.618034)%1-.5)*l[4],
  l[2]+(((i+.5)*.414214)%1-.5)*l[5],
]))
function shade(x,y,z,wall,pixels,i) {
  let count=0
  const a=rand()*6.283,ca=Math.cos(a),sa=Math.sin(a)
  for(const [u,v,h] of ao){
    const du=ca*u+sa*v,dv=ca*v-sa*u
    if(!occluded(x,y,z,du,wall?dv:h,wall?h:dv))count++
  }
  const bounce=(count/ao.length)**1.35
  let r=.016+.166*bounce,g=.016+.188*bounce,b=.025+.215*bounce
  for(let j=0;j<lights.length;j++) {
    const l=lights[j]
    const dx=l[0]-x,dy=l[1]-y,dz=l[2]-z
    // Cull far emitters using distance to their rectangular extents.
    const d=Math.hypot(Math.max(0,Math.abs(dx)-l[3]*.5),Math.max(0,Math.abs(dy)-l[4]*.5),Math.max(0,Math.abs(dz)-l[5]*.5))
    if(d>=l[9] || (wall?dz+l[5]/2:dy+l[4]/2)<=0) continue
    let sum=0
    for(const p of samples[j]){
      const u=p[0]-x,v=p[1]-y,w=p[2]-z
      const dist=Math.sqrt(u*u+v*v+w*w)
      const cos=(wall?w:v)/dist
      if(dist>l[9]||cos<=0||occluded(x,y,z,u,v,w))continue
      sum+=Math.pow(1-dist/l[9],1.7)*cos/(.32+.42*dist)
    }
    const weight=sum/l[10]*(.39+.61*bounce)
    r+=weight*l[6];g+=weight*l[7];b+=weight*l[8]
  }
  for(const [n,t] of [[r,0],[g,1],[b,2]])pixels[i+t]=Math.round(255*Math.min(1,n/4)**(1/2.2))
  pixels[i+3]=255
}

const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true})
try{
  const page=await browser.newPage()
  await mkdir('public/lights',{recursive:true})
  for (const [name,w,h,cx,y,cz,sx,sy] of [
    ['wall',576,368,0,2.67,-2.768,8.42,5.36],
    ['desk',640,208,.34,1.716,-1.365,7.05,2.29],
    ['mat',352,116,.4,1.749,-.88,3.43,1.12],
    ['floor',512,360,0,.021,0,8.51,5.99],
    ['rug',416,294,.15,.059,.54,5.27,3.72]
  ]) {
    const pixels=Buffer.alloc(w*h*4)
    const wall=name==='wall'
    for(let v=0;v<h;v++)for(let u=0;u<w;u++) {
      const x=cx+sx*((u+.5)/w-.5), t=sy*((v+.5)/h-.5)
      shade(x,wall?y-t:y,wall?cz:cz+t,wall,pixels,4*(v*w+u))
    }
    const webp=await page.evaluate(({w,h,data})=>{
      const c=document.createElement('canvas')
      c.width=w;c.height=h
      const ctx=c.getContext('2d')
      ctx.putImageData(new ImageData(Uint8ClampedArray.from(atob(data),s=>s.charCodeAt(0)),w,h),0,0)
      ctx.filter='blur(1.15px)'
      ctx.drawImage(c,0,0)
      return c.toDataURL('image/webp',.94).split(',')[1]
    },{w,h,data:pixels.toString('base64')})
    const out=Buffer.from(webp,'base64')
    await writeFile('public/lights/'+name+'.webp',out)
    console.log(name,out.length,'bytes')
  }
} finally {
  await browser.close()
}
