import test from 'node:test'
import assert from 'node:assert/strict'
import {monitorFrame,displayBounds,displayMatrix} from '../src/monitor-frame.js'
import {sprite} from '../src/sprites.js'

const slot={width:897,height:740,top:71,left:528}
const glass={width:2.212*1.047,height:1.227*1.054}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' differs from '+b)

test('The initial frustum keeps the room in its existing page slot',()=>{
  const units=.014
  const f=monitorFrame(1440,900,slot,units,glass,0)
  near(-f.left/units,slot.left+slot.width*.5)
  near(f.top/units,slot.top+slot.height*.5)
  near((f.right-f.left)/1440,units)
  near((f.top-f.bottom)/900,units)
})

test('Glass fills the viewport without covering the exit or stretching pixels',()=>{
  for(const [w,h] of [[1440,900],[2560,1080],[390,844],[320,568],[844,390],[768,1024]]){
    const size=h>w*1.08 ? {width:1.227*1.047,height:2.212*1.054} : glass
    const f=monitorFrame(w,h,slot,.014,size,1)
    const units=(f.right-f.left)/w
    near(units,(f.top-f.bottom)/h)
    const displayedW=size.width/units,displayedH=size.height/units
    assert.ok(displayedW<=w*.901 && displayedH<h*.84)
    near(-f.left/units,w/2)
    assert.ok(f.top/units+displayedH/2<h-Math.min(65,h*.16))
    assert.ok(displayedW>=w*.82||displayedH>=h*.68)
  }
})

test('A quarter-turn on a phone keeps the projected corners in the correct order',()=>{
  const box={left:50,top:25,width:300,height:150}
  for(const sign of [-1,1]){
    const a={x:sign*-.75,y:.75},b={x:sign*.75,y:-.75}
    assert.deepEqual(displayBounds(a,b,400,200),box)
    assert.deepEqual(displayBounds(b,a,400,200),box)
  }
})

test('Desktop icons are local and do not require a network request',()=>{
  for(const key of ['projects','contact','about','experience','cat']){
    const svg=sprite(key)
    assert.match(svg,/<path fill=/)
    assert.doesNotMatch(svg,/href|https?:|undefined|NaN/)
  }
})

test('A tilted desktop follows the glass during approach and return',()=>{
  const a={x:-.6,y:.55},b={x:.1,y:.7},c={x:-.36,y:-.48}
  const pts=[a,b,c]
  for (const [p,q,r] of [pts,[c,a,b]]){
    const [xx,xy,yx,yy,tx,ty]=displayMatrix(p,q,r,1200,800,{width:840,height:460})
    for(const [x,y,pt] of [[0,0,p],[840,0,q],[0,460,r]]){
      near(tx+x*xx+y*yx,(pt.x+1)*600)
      near(ty+x*xy+y*yy,(1-pt.y)*400)
    }
  }
})
