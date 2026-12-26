import test from 'node:test'
import assert from 'node:assert/strict'
import {smooth, openingPose, partPose, interpolate, overview, destination, shots} from '../src/motion.js'

test('Entrance ends at the same pose even after a late or skipped frame',()=>{
  const start=openingPose(0)
  assert.ok(start.el>overview.el && start.zoom<overview.zoom)
  assert.deepEqual(openingPose(1),overview)
  assert.deepEqual(openingPose(1.3),overview)
  const custom={...overview,az:1.1,zoom:.85}
  assert.deepEqual(openingPose(1,custom),custom)
})

test('Layers can be replayed without accumulating scale or height changes',()=>{
  const layer=t=>partPose(t,.21,.25,1.4)
  assert.equal(layer(.1).visible,false)
  const mid=layer(.32)
  assert.ok(mid.visible && mid.scale>0 && mid.scale<1)
  for(let i=0;i<=100;i++) assert.ok(layer(i/100).dy>=0)
  assert.deepEqual(layer(1),{visible:true,scale:1,dy:0})
  assert.deepEqual(layer(.32),mid)
})

test('Easing clamps late frames and slows at either end',()=>{
  assert.equal(smooth(-3),0)
  assert.equal(smooth(5),1)
  assert.ok(smooth(.02)<.001 && smooth(.98)>.999)
  for(let i=1;i<=100;i++) assert.ok(smooth(i/100)>=smooth((i-1)/100))
})

test('Each close-up can return exactly to a rotated and zoomed view from any point',()=>{
  const initial={...overview,az:1.04,el:.74,zoom:1.36}
  for(const key of ['projects','contact','about','music','rgb','lamp','cat','piano','books','bottles','lab']){
    assert.ok(shots[key])
    const goal=destination(key)
    assert.ok(goal.zoom>initial.zoom)
    assert.deepEqual(interpolate(initial,goal,1),goal)
    for(const t of [0,.22,.64,.999,1]){
      const mid=interpolate(initial,goal,smooth(t))
      assert.ok(Object.values(mid).every(Number.isFinite))
      assert.deepEqual(interpolate(mid,initial,1),initial)
    }
  }
})

test('Pharmacy shots keep their target in view while zooming in and out',()=>{
  const start={...overview,zoom:.8,x:.1,z:-.1}
  for(const key of ['books','bottles','lab']){
    const end=destination(key)
    for(const t of [0,.1,.28,.5,.75,.9,1]){
      const v=interpolate(start,end,t,true)
      const back=interpolate(end,start,1-t,true)
      for(const axis of ['x','z']){
        const offset=(end[axis]-v[axis])*v.zoom
        const expected=(end[axis]-start[axis])*start.zoom*(1-t)
        assert.ok(Math.abs(offset-expected)<1e-10)
        assert.ok(Math.abs(v[axis]-back[axis])<1e-10)
      }
    }
    assert.deepEqual(interpolate(end,start,1,true),start)
  }
})
