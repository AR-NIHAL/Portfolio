import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Mesh } from 'three'
import { compositionAt, plateLayout, chapterVisibility, curve } from '../src/scene/timeline.ts'
import { createPilot } from '../src/scene/pilot/index.ts'
import { solarOrbit, eccentricAnomaly, shortestPath } from '../src/projects/math.ts'
import { active, steps, voices } from '../src/projects/sequencer.ts'
import { sections, projects, profile } from '../src/content.ts'

test('the four destination scenes have a visible heading, intended shot and unique URL', () => {
  assert.equal(new Set(sections.map(s => s.id)).size, 4)
  assert.equal(new Set(projects.map(s => s.id)).size, 3)
  assert.equal(profile.name, 'Nihal')
  assert.equal(profile.role, 'Software Engineer')
  for (const mobile of [true, false]) {
    const shots = sections.map((_, i) => compositionAt(i, mobile, true))
    assert.equal(shots[0].front, 1)
    assert.equal(shots[1].side, 1)
    assert.equal(shots[2].pilot, 1)
    assert.equal(shots[2].wide, 1)
    assert.equal(shots[3].reveal, 1)
    shots.forEach((shot, i) => {
      assert.equal(chapterVisibility(shot.progress, i), 1)
      assert.equal(sections.filter((_, j) => chapterVisibility(shot.progress, j) > 0.48).length, 1)
      const fallback = compositionAt(i, mobile, false)
      assert.equal(fallback.pilot, 0)
      assert.ok(Math.max(fallback.front, fallback.side, fallback.reveal) > 0.97)
    })
  }
})

test('scrubbing is deterministic and finite across both aspect ratios and renderer modes', () => {
  assert.equal(curve(0.1, 0.4, -1), 0)
  assert.equal(curve(0.1, 0.4, 2), 1)
  for (const portrait of [true, false]) for (const live of [true, false]) {
    const samples = Array.from({ length: 321 }, (_, i) => compositionAt((i - 10) / 100, portrait, live))
    for (let i = samples.length - 1; i >= 0; i--) {
      const s = compositionAt((i - 10) / 100, portrait, live)
      assert.deepEqual(s, samples[i])
      for (const value of [s.x, s.y, s.wide, s.front, s.reveal, s.side, s.pilot]) assert.ok(value >= 0 && value <= 1)
      assert.ok(s.height > 0)
      const layout = plateLayout(s, portrait ? 390 : 1366, portrait ? 844 : 768, 0, 0)
      for (const plate of Object.values(layout)) {
        assert.ok(plate.h > 0 && Number.isFinite(plate.x + plate.y))
      }
    }
  }
})

test('the articulated mesh has finite geometry, fixed feet, a reversible pose and resource cleanup', () => {
  const pilot = createPilot()
  const geometries = new Set(), materials = new Set(), disposed = new Set()
  let triangles = 0, draws = 0
  pilot.root.traverse(node => {
    if (!(node instanceof Mesh)) return
    draws++
    const geom = node.geometry
    geometries.add(geom)
    materials.add(node.material)
    const count = geom.getAttribute('position').count
    assert.ok(geom.index && geom.index.count % 3 === 0)
    triangles += geom.index.count / 3
    assert.ok(geom.index.array.every(n => n >= 0 && n < count))
    for (const attr of Object.values(geom.attributes)) assert.ok(attr.array.every(n => Number.isFinite(n)))
  })
  assert.ok(draws < 48 && triangles > 10000 && triangles < 150000)
  const sample = t => {
    pilot.pose(t, 0)
    pilot.root.updateMatrixWorld(true)
    const bounds = new Box3().setFromObject(pilot.root, true)
    assert.ok(Math.abs(bounds.min.y) < 0.01 && Math.abs(bounds.max.y - 2) < 0.02)
    return pilot.root.getObjectByName('Right forearm').matrixWorld.elements.slice()
  }
  const before = sample(0.15)
  assert.notDeepEqual(before, sample(1))
  assert.deepEqual(before, sample(0.15))
  for (const resource of [...geometries, ...materials]) resource.addEventListener('dispose', () => {
    assert.ok(!disposed.has(resource))
    disposed.add(resource)
  })
  pilot.dispose()
  pilot.dispose()
  assert.equal(disposed.size, geometries.size + materials.size)
})

test('Orbit agrees with the circular solution and solves Kepler’s equation over its entire range', () => {
  assert.deepEqual(solarOrbit(29.78469), { eccentricity: 0, periodDays: 365.256 })
  for (let speed = 298; speed <= 380; speed++) {
    const { eccentricity: e, periodDays } = solarOrbit(speed / 10)
    assert.ok(e >= 0 && e < 1 && periodDays > 365.25)
    for (let i = 0; i <= 720; i++) {
      const m = i * Math.PI / 360
      const a = eccentricAnomaly(m, e)
      assert.ok(Math.abs(a - e * Math.sin(a) - m) < 1e-8)
    }
  }
})

test('Pulse keeps each instrument’s eight steps independent', () => {
  assert.equal(steps, 8)
  assert.equal(voices.length, 4)
  for (let mask = 0; mask < 256; mask++) {
    for (let i = 0; i < steps; i++) {
      assert.notEqual(active(mask, i), active(mask ^ 1 << i, i))
      assert.equal(active(mask, i), active(mask ^ 1 << ((i + 1) % steps), i))
    }
  }
})

test('Atlas handles barriers, endpoints, unreachable routes and row boundaries', () => {
  assert.deepEqual(shortestPath(3, 3, 0, 2, new Set([1, 4])), [0,3,6,7,8,5,2])
  assert.deepEqual(shortestPath(3, 3, 0, 2, new Set([1, 4, 7])), [])
  assert.deepEqual(shortestPath(3, 3, 2, 3, new Set([1, 5])), [])
  assert.deepEqual(shortestPath(3, 2, 3, 3, new Set()), [3])
  assert.deepEqual(shortestPath(3, 2, 0, 5, new Set([0])), [])
  for (let i = 0; i < 77; i++) for (let j = 0; j < 77; j++) {
    const distance = Math.abs(i % 11 - j % 11) + Math.abs(Math.floor(i / 11) - Math.floor(j / 11))
    assert.equal(shortestPath(11,7,i,j,new Set()).length, distance + 1)
  }
})
