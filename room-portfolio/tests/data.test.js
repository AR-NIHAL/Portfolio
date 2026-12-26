import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { floorPlant, hangingVine } from '../src/plants.js'
import { makeCat } from '../src/sleepy.js'
import { Box3, Vector3 } from 'three'

for (const create of [floorPlant,hangingVine,makeCat]) {
  test(create.name+' produces bounded mesh geometry with matching colors',()=>{
    const asset=create()
    const size=new Box3().setFromObject(asset).getSize(new Vector3())
    assert.ok(size.toArray().every(n=>Number.isFinite(n) && n>0 && n<4))
    asset.traverse(mesh=>{
      if (!mesh.isMesh) return
      const {color,position}=mesh.geometry.attributes
      assert.equal(position.count,color.count)
    })
  })
}

test('The sleeping cat returns to its original pose after a full breath',()=>{
  const cat=makeCat()
  function pose(t) {
    cat.userData.tick(t)
    return new Box3().setFromObject(cat).max.y
  }
  const start=pose(0)
  assert.notEqual(start,pose(.6))
  assert.ok(Math.abs(pose(2*Math.PI/2.13)-start)<.0001)
})

test('Both research illustrations are available offline',async ()=>{
  for (const name of ['nano-study','survey-study']){
    const svg=await readFile(new URL('../src/art/'+name+'.svg',import.meta.url),'utf8')
    assert.match(svg,/<svg/)
    assert.doesNotMatch(svg,/href="https?:/)
  }
})

test('The portfolio contains only the confirmed Scholastica details and distinct publication identifiers',async ()=>{
  const data=JSON.parse(await readFile(new URL('../src/data/profile.json',import.meta.url),'utf8'))
  assert.equal(data.name,'Esrat Jahan Elora')
  assert.deepEqual(data.experience[0],{
    place:'Scholastica Senior Campus Uttara',role:'Officer (Chemistry Dept)',when:'5 months'
  })
  assert.equal(data.education.length,4)
  assert.equal(data.projects.length,2)
  assert.equal(data.publications.length,2)
  assert.equal(new Set(data.publications.map(p=>p.doi)).size,2)
  const pdf=await readFile(new URL('../src/data/Esrat-Jahan-Elora-CV.pdf',import.meta.url))
  assert.equal(pdf.subarray(0,5).toString(),'%PDF-')
})
