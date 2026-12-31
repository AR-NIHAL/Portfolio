import test from 'node:test'
import assert from 'node:assert/strict'
import {compose} from '../src/music.js'
import {makeTower} from '../src/tower.js'
import {schemes} from '../src/gear.js'
import {gamingChair,headsetStand} from '../src/gamer-seat.js'
import {Box3,Vector3} from 'three'

test('The PC, gaming chair and headset fit the room',()=>{
  for(const item of [makeTower(),gamingChair(),headsetStand()]){
    const bounds=new Box3().setFromObject(item)
    const size=bounds.getSize(new Vector3())
    assert.ok(bounds.min.y>-.05)
    assert.ok(size.toArray().every(x=>x<2.6 && x>.1))
  }
})

test('All RGB presets can change with the day or night lights',()=>{
  const pc=makeTower()
  const values=new Set()
  for (const mode of Object.keys(schemes)){
    for(const night of [true,false]){
      pc.userData.rgb(mode,night)
      pc.userData.tick(9.25)
      let sum=0
      pc.traverse(o=>{
        if(!o.isMesh || !o.material.isMeshBasicMaterial) return
        const rgb=o.geometry.getAttribute('color')
        if(rgb) for(const c of rgb.array) sum+=c
      })
      assert.ok(Number.isFinite(sum))
      values.add(Math.round(sum))
    }
  }
  assert.ok(values.size>=4)
})

test('Windowlight is a continuous stereo loop with headroom',async()=>{
  const channels=await compose({createBuffer:(count,length,rate)=>{
    assert.equal(count,2)
    assert.equal(rate,24000)
    const samples=[new Float32Array(length),new Float32Array(length)]
    return {samples,getChannelData:i=>samples[i]}
  }})
  for(const ch of channels.samples) {
    let peak=0,total=0
    for(const s of ch){peak=Math.max(peak,Math.abs(s));total+=s*s}
    assert.ok(peak<1)
    assert.ok(Math.sqrt(total/ch.length)>.02)
    assert.ok(Math.abs(ch[0]-ch.at(-1))<.008)
  }
})
