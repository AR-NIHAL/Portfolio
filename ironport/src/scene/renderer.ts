import {
  ACESFilmicToneMapping, Color, DirectionalLight, DodecahedronGeometry, IcosahedronGeometry,
  InstancedMesh, MathUtils, MeshStandardMaterial, Object3D, PerspectiveCamera,
  Scene, Vector3, WebGLRenderer,
} from 'three'
import { studioLighting } from './lighting'
import { createPilot } from './pilot'
import { randomSource } from './atmosphere'
import { makeDissolve } from './dissolve'
import { makeMist } from './mist'
import { curve, mix } from './timeline'
import type { Composition } from './timeline'

/** Studio reflections and lights shared by the main camera and the interactive viewer. */
export function studio(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setClearColor(0x000000, 0)
  renderer.toneMapping = ACESFilmicToneMapping
  const scene = new Scene()
  const camera = new PerspectiveCamera(24, 1, 0.02, 70)
  const map = studioLighting()
  scene.environment = map
  scene.environmentIntensity = 0.29
  const pilot = createPilot()
  const key = new DirectionalLight(0xffc493, 4.2)
  key.position.set(3.5, 3, -1)
  const rim = new DirectionalLight(0xa6d7ff, 5.1)
  rim.position.set(-2.15, 1, -3)
  const fill = new DirectionalLight(0xfff1e2, 0.59)
  fill.position.set(1, 1, 4)
  const edge = new DirectionalLight(0xff330d, 2.5)
  edge.position.set(2, -0.5, -2.63)
  scene.add(pilot.root, key, rim, fill, edge)
  const resize = (w: number, h: number, limit = 1.45) => {
    const ratio = Math.min(devicePixelRatio || 1, limit, 2300 / Math.max(w, h))
    renderer.setPixelRatio(ratio)
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  function dispose() {
    pilot.dispose()
    scene.environment = null
    map.dispose()
    renderer.dispose()
  }
  return { renderer, scene, camera, pilot, key, rim, fill, edge, resize, dispose }
}

function debris(scene: Scene) {
  const random = randomSource(7773)
  const pivot = new Object3D()
  const drift = new Vector3()
  const sizes = [new IcosahedronGeometry(1), new DodecahedronGeometry(1)]
  const materials = [
    new MeshStandardMaterial({ color: 0x282429, metalness: 0.78, roughness: 0.63, flatShading: true }),
    new MeshStandardMaterial({ color: 0x703a18, metalness: 0.86, roughness: 0.32, flatShading: true }),
  ]
  const fragments = sizes.map((geometry, j) => {
    const mesh = new InstancedMesh(geometry, materials[j], j ? 166 : 145)
    mesh.frustumCulled = false
    scene.add(mesh)
    const items = Array.from({ length: mesh.count }, () => {
      const angle = random() * Math.PI * 2
      const distance = 0.53 + random() ** 1.54 * 4.83
      const y = random() ** 2.6 * 2.8 + 0.03
      const scale = (j ? 0.007 : 0.026) * (0.1 + 1.15 * random() ** 4)
      return { x: distance * Math.cos(angle), y, z: distance * Math.sin(angle), scale, angle, rate: 0.4 + 1.5 * random() }
    })
    return { items, mesh }
  })

  function update(view: Composition, time: number) {
    const p = view.progress
    const lift = curve(2.12, 2.62, p)
    for (const [index, { items, mesh }] of fragments.entries()) {
      mesh.visible = p > 1.4 && p < 2.65
      if (!mesh.visible) continue
      items.forEach(({ x, y, z, scale, angle, rate }, i) => {
        const q = time * rate * 0.41 + p * 7.1
        pivot.position.set(x + Math.sin(q) * 0.17, y + Math.sin(q + angle) * 0.113 + lift * rate * 0.7, z)
        if (index) {
          pivot.position.lerp(drift.set(Math.cos(angle + lift) * 0.53, 1.55 + Math.sin(angle * rate) * 0.45, Math.sin(angle) * 0.42), lift * 0.86)
        }
        pivot.rotation.set(q, angle - time * 0.56, angle * 0.73 + p * 3.86)
        const s = scale * curve(1.4, 1.91, p) * (1 - curve(2.29, index ? 2.65 : 2.5, p))
        pivot.scale.set(s * 1.4, s * 0.45, s * 0.8)
        pivot.updateMatrix()
        mesh.setMatrixAt(i, pivot.matrix)
      })
      mesh.instanceMatrix.needsUpdate = true
    }
  }

  function dispose() {
    for (const item of fragments) item.mesh.dispose()
    sizes.forEach(geometry => geometry.dispose())
    materials.forEach(material => material.dispose())
  }
  return { update, dispose }
}

export function createPilotStage(canvas: HTMLCanvasElement) {
  const room = studio(canvas)
  const { renderer, camera, scene, pilot, key, fill, edge, rim } = room
  const shards = debris(scene)
  const mist = makeMist(scene)
  pilot.pose(1, 0)
  const dissolve = makeDissolve(pilot.root, scene)
  const helmet = pilot.root.getObjectByName('Helmet')!
  const warm = new Color(0xffcc94), red = new Color(0xff3423)
  let disposed = false
  async function prepare() {
    // Warm all shader variants, including the debris and the dissolve that
    // first appear much later. The poster stays visible throughout this pass.
    renderer.setSize(8, 8, false)
    camera.position.set(0, 1, 6)
    await renderer.compileAsync(scene, camera)
    if (!disposed) renderer.render(scene, camera)
  }
  let width = 0, height = 0
  let resolution = 1.37, previous = 0, slow = 0
  function resize(w: number, h: number) {
    width = w
    height = h
    room.resize(w, h, resolution)
  }

  const draw = (view: Composition, time: number, mx: number, my: number) => {
    const { progress: p, x, y, focus, pitch, wide } = view
    const delta = time - previous
    previous = time
    if (delta < 0.2 && delta > 0.048) slow++
    else slow = Math.max(0, slow - 0.5)
    if (slow >= 12 && resolution > 0.82) {
      resolution = Math.max(0.79, renderer.getPixelRatio() * 0.83)
      resize(width, height)
      slow = 0
    }
    const steer = (1 - view.front) * (1 - view.side) * (1 - curve(2.37, 2.586, p))
    const orbit = view.yaw + mx * 0.13 * steer
    const tilt = pitch + my * 0.045 * steer
    const distance = view.height / (2 * Math.tan(MathUtils.degToRad(camera.fov * 0.5)))
    camera.position.set(Math.sin(orbit) * Math.cos(tilt) * distance,
      focus + Math.sin(tilt) * distance, Math.cos(orbit) * Math.cos(tilt) * distance)
    camera.lookAt(0, focus, 0)
    camera.setViewOffset(width, height, (0.5 - x) * width + mx * 0.01 * height, (0.5 - y + my * 0.007) * height, width, height)

    const dark = curve(0.42, 0.82, p) * (1 - curve(1.21, 1.68, p))
    const blast = curve(2.31, 2.69, p)
    scene.environmentIntensity = 0.195 - 0.047 * wide - 0.13 * dark + 0.1 * blast
    key.color.copy(warm).lerp(red, wide)
    key.intensity = 3.68 - dark * 2.5 + wide * 3.2
    key.position.set(3.1, 3.4, -1 - 2.4 * wide)
    fill.intensity = 0.33 + 0.15 * wide - 0.18 * dark + blast * 0.84
    rim.intensity = 5.35 + dark * 1.75 + 2.1 * wide
    edge.intensity = 2.6 + wide * 3.3
    renderer.toneMappingExposure = mix(0.856, 0.854, wide) + blast * 0.32
    pilot.pose(curve(1.34, 2.52, p), time)
    helmet.rotation.x -= 0.098 * (1 - curve(0.16, 0.56, p))
    dissolve.update(p, renderer.getPixelRatio())
    shards.update(view, time)
    mist.update(view, time, orbit)
    renderer.render(scene, camera)
  }
  function dispose() {
    disposed = true
    shards.dispose()
    mist.dispose()
    dissolve.dispose()
    room.dispose()
  }
  return { prepare, resize, draw, dispose }
}

export type PilotStage = ReturnType<typeof createPilotStage>
