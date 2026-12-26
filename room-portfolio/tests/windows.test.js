import test from 'node:test'
import assert from 'node:assert/strict'
import {adjust,normalBounds,proportions,windowStack} from '../src/window-layout.js'

const area={width:1050,height:560}
const initial={left:200,top:80,width:530,height:310}
const within=(rect,box)=>{
  assert.ok(rect.left>=0 && rect.top>=0 && rect.width>0 && rect.height>0)
  assert.ok(rect.left+rect.width<=box.width && rect.top+rect.height<=box.height)
}

test('Drag and all eight handles stay inside the workspace, even on a phone',()=>{
  for(const [width,height] of [[1204,610],[343,567],[219,352],[446,196],[155,119]]){
    const box={width,height}
    for(const key of ['projects','about','experience','contact']){
      const rect=normalBounds(key,box)
      within(rect,box)
      for(const action of ['move','n','s','w','e','nw','sw','ne','se']){
        for(const dx of [-2048,81,3000]) for(const dy of [-1900,-21,3000]){
          within(adjust(rect,box,action,dx,dy),box)
        }
      }
    }
  }
})

test('Resizing fixes the opposite edge and clamps a crossed corner',()=>{
  const collision=adjust(initial,area,'nw',1400,1200)
  assert.equal(collision.left+collision.width,730)
  assert.equal(collision.top+collision.height,390)
  assert.equal(collision.width,304)
  assert.equal(collision.height,214)
  const moved=adjust(initial,area,'move',-90,25)
  assert.deepEqual(moved,{...initial,left:110,top:105})
  assert.deepEqual(adjust(moved,area,'e',30,100),{...moved,width:560})
})

test('Saved normal bounds survive desktop resize, rotation and restoration',()=>{
  const normal=proportions(initial,area)
  const tall={width:343,height:559}
  within(normalBounds('projects',tall,normal),tall)
  assert.deepEqual(normalBounds('projects',area,normal),initial)
  const large=normalBounds('projects',{width:2100,height:1120},normal)
  assert.deepEqual(large,{left:400,top:160,width:1060,height:620})
})

test('Tasks switch, minimize, restore and close independently',()=>{
  const stack=windowStack()
  stack.focus('projects')
  stack.focus('about')
  stack.focus('projects')
  assert.equal(stack.state('about'),'open')
  assert.ok(stack.layer('projects')>stack.layer('about'))
  stack.minimize('projects')
  assert.equal(stack.current,'about')
  assert.equal(stack.state('projects'),'minimized')
  stack.focus('projects')
  stack.close('projects')
  assert.equal(stack.current,'about')
  assert.equal(stack.state('projects'),'closed')
})

test('Showing the desktop keeps independently minimized windows out of the restored stack',()=>{
  const stack=windowStack()
  stack.focus('projects')
  stack.focus('about')
  stack.minimize('about')
  stack.focus('contact')
  stack.toggleDesktop()
  assert.equal(stack.current,undefined)
  assert.equal(stack.shelved,true)
  stack.toggleDesktop()
  assert.equal(stack.current,'contact')
  assert.equal(stack.state('about'),'minimized')
  assert.equal(stack.layer('projects'),1)
  stack.toggleDesktop()
  stack.focus('about')
  assert.equal(stack.shelved,false)
  assert.equal(stack.state('contact'),'minimized')
})
