// Authoring source for public/computer.webp. Run npm run render:computer.
// Render through the CRT plane so the live display is exactly 512 x 384 here.
// The browser animates camera rotation and focal length around that same plane.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export function renderComputer() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
  const width = 2880, height = 2400
  const screenY = 850
  const density = 200, distance = 10.22
  const x = -1.63, y = 1.865
  renderer.setSize(width, height)
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x171925)
  scene.fog = new THREE.Fog(0x171925, 14, 43)
  const camera = new THREE.PerspectiveCamera(THREE.MathUtils.radToDeg(2 * Math.atan(height / (2 * density * distance))), width / height, 0.08, 90)
  camera.position.set(x, 3.225 + y, 1.82 + distance)
  camera.setViewOffset(width, height, -x * density, height / 2 + y * density - screenY, width, height)
  const materials = new Map<number, THREE.Material>()
  function plastic(color: number) {
    if (!materials.has(color)) materials.set(color, new THREE.MeshLambertMaterial({ color }))
    return materials.get(color)!
  }
  function part(
    geometry: THREE.BufferGeometry,
    color: number | THREE.Material,
    x: number,
    y: number,
    z: number,
  ) {
    const mesh = new THREE.Mesh(geometry, typeof color === 'number' ? plastic(color) : color)
    mesh.position.set(x, y, z)
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
    return mesh
  }
  function block(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    depth: number,
    color: number,
    radius = 0,
  ) {
    const geo = radius ? new RoundedBoxGeometry(w, h, depth, 2, radius) : new THREE.BoxGeometry(w, h, depth)
    return part(geo, color, x, y, z)
  }
  function button(x: number, y: number, z: number, radius: number, color: number) {
    part(new THREE.CylinderGeometry(radius, radius, 0.03, 20), color, x, y, z).rotation.x = Math.PI / 2
  }
  function cable(points: number[][]) {
    const path = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
    part(new THREE.TubeGeometry(path, 48, 0.014, 6), 0xc6c2ae, 0, 0, 0)
  }

  const shell = 0xdad5c9,
    trim = 0xc6c0af,
    shade = 0x827b6c,
    dark = 0x24232a
  scene.add(new THREE.HemisphereLight(0xfffaff, 0xd3babe, 1.73))
  const key = new THREE.DirectionalLight(0xfffaf1, 2.55)
  key.position.set(-5.5, 8.5, 6.2)
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 28 })
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.bias = -0.0003
  key.shadow.normalBias = 0.008
  key.castShadow = true
  scene.add(key)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const desk = part(new THREE.PlaneGeometry(100, 100), 0x29292c, 0, 0, 0)
  desk.rotation.x = -Math.PI / 2
  desk.castShadow = false
  const backdrop = part(new THREE.PlaneGeometry(100, 30), 0x24242b, 0, 15, -18)
  backdrop.castShadow = false

  // Desktop case and the pair of front-loading drives.
  block(0, 0.07, 0, 3.52, 0.14, 3.28, dark)
  block(0, 0.66, 0, 4, 1.1, 3.76, shell, 0.048)
  block(0, 0.66, 1.875, 3.965, 1.065, 0.043, 0xd5cdb9, 0.017)
  for (let i = 0; i < 18; i++) {
    block(-1.78 + i * 0.056, 0.65, 1.903, 0.022, 0.6, 0.02, i % 3 === 0 ? shade : 0xa59e8e)
  }
  block(-1.34, 1.04, 1.907, 0.5, 0.052, 0.02, shade)
  for (const y of [0.905, 0.46]) {
    block(1.09, y, 1.906, 1.38, 0.42, 0.021, shade)
    block(1.09, y, 1.927, 1.35, 0.393, 0.04, trim, 0.015)
    block(1.09, y + 0.023, 1.954, 0.94, 0.057, 0.025, 0x19181a)
    block(1.62, y - 0.073, 1.96, 0.058, 0.023, 0.023, dark)
  }
  block(1.12, 0.905, 1.988, 0.1, 0.261, 0.05, 0xaca593, 0.02)
  block(1.46, 0.36, 1.97, 0.18, 0.055, 0.058, shell)
  button(-0.34, 0.845, 1.911, 0.091, trim)
  button(-0.34, 0.845, 1.931, 0.073, dark)
  block(-0.34, 0.633, 1.903, 0.075, 0.037, 0.018, dark)
  const led = new THREE.MeshBasicMaterial({ color: 0xb6ff97 })
  part(new THREE.BoxGeometry(0.072, 0.038, 0.015), led, -0.34, 0.53, 1.913)

  // Upper case, swivel mount, recessed bezel and convex display.
  part(new THREE.CylinderGeometry(1.04, 1.13, 0.18, 32), trim, 0, 1.3, 0)
  block(0, 1.411, 0, 1.75, 0.1, 1.76, shade, 0.03)
  block(0, 2.95, -0.2, 3.16, 2.93, 2.84, trim, 0.135)
  block(0, 2.95, 1.45, 3.42, 3.04, 0.61, shell, 0.122)
  block(0, 3.225, 1.74, 2.685, 2.065, 0.103, shade, 0.05)
  block(0, 3.225, 1.771, 2.625, 2.002, 0.092, 0x19191c, 0.045)
  for (let i = 0; i < 4; i++) block(-1.13, 1.72 + i * 0.046, 1.759, 0.47, 0.014, 0.014, 0xa09986)
  for (const x of [0.91, 1.068, 1.455]) {
    button(x, 1.86, 1.752, 0.069, shade)
    button(x, 1.86, 1.77, 0.056, trim)
  }
  part(new THREE.SphereGeometry(0.032, 12, 8), led, 1.28, 1.864, 1.76)
  // Keyboard incl. separated function row, cursor cluster and numeric keypad.
  block(-0.1, 0.107, 3.416, 4.17, 0.18, 1.4, shell, 0.045)
  block(-0.1, 0.197, 3.416, 3.997, 0.04, 1.235, dark)
  const caps = new THREE.InstancedMesh(
    new RoundedBoxGeometry(0.157, 0.09, 0.161, 1, 0.02),
    plastic(0xffffff),
    128,
  )
  let index = 0
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 21; col++) {
      if (
        (row === 0 && [1, 6, 11, 18, 19, 20].includes(col)) ||
        (row === 3 && col >= 14 && col < 17) ||
        (row === 4 && [14, 16].includes(col)) ||
        (row === 5 && col > 3 && col < 10)
      )
        continue
      const space = row === 5 && col === 3
      const keycap = new THREE.Matrix4().makeScale(space ? 7.9 : 1, 1, 1)
      keycap.setPosition(
        -1.999 + (space ? 6 : col) * 0.18 + (col >= 14 ? 0.058 : 0) + (col >= 17 ? 0.058 : 0),
        0.246,
        2.476 + row * 0.184 + (row ? 0.073 : 0),
      )
      caps.setMatrixAt(index, keycap)
      caps.setColorAt(index++, new THREE.Color(row === 0 || col === 0 || col === 13 ? trim : shell))
    }
  }
  caps.count = index
  caps.castShadow = true
  caps.position.z = 0.43
  scene.add(caps)
  cable([
    [-2, 0.15, 0.5],
    [-2.33, 0.02, 1.27],
    [-2.04, 0.02, 2.2],
    [-1.4, 0.08, 2.57],
    [-1.18, 0.12, 2.81],
  ])
  cable([
    [1.95, 0.14, 0.72],
    [2.33, 0.02, 1.94],
    [2.72, 0.02, 2.49],
    [2.77, 0.12, 3.12],
  ])
  block(2.77, 0.134, 3.475, 0.606, 0.245, 0.914, shell, 0.12)
  for (const x of [2.64, 2.91]) block(x, 0.244, 3.29, 0.255, 0.045, 0.343, trim, 0.018)
  for (let i = 0; i < 2; i++) {
    const floppy = new THREE.Group()
    const disk = part(new THREE.BoxGeometry(0.794, 0.04, 0.84), i === 0 ? 0x303341 : 0x224282, 0, 0, 0)
    const label = block(0, 0.022, 0.09, 0.602, 0.005, 0.485, shell)
    const shutter = block(0, 0.022, -0.303, 0.386, 0.006, 0.19, 0x92928d)
    floppy.add(disk, label, shutter)
    floppy.rotation.y = i === 0 ? 0.23 : -0.28
    floppy.position.set(-2.97 + i * 0.15, 0.025 + i * 0.052, 2.79 + i * 0.36)
    scene.add(floppy)
  }

  renderer.render(scene, camera)
  // Feather the outermost part of the desk into the same colour as the
  // stage. Ultrawide and very tall screens can see past its outer edges.
  const plate = document.createElement('canvas')
  plate.width = width
  plate.height = height
  const ctx = plate.getContext('2d')!
  ctx.drawImage(renderer.domElement, 0, 0)
  for (const [dx, dy] of [[width, 0], [0, height]]) {
    const shade = ctx.createLinearGradient(0, 0, dx, dy)
    shade.addColorStop(0, '#171925')
    shade.addColorStop(0.12, '#17192500')
    shade.addColorStop(0.88, '#17192500')
    shade.addColorStop(1, '#171925')
    ctx.fillStyle = shade
    ctx.fillRect(0, 0, width, height)
  }
  renderer.dispose()
  // On phones only the centre strip is visible. Keep the projection and
  // the screen position unchanged, without decoding the sides of the desk.
  function encode(sourceWidth: number) {
    const image = document.createElement('canvas')
    image.width = sourceWidth * 0.8
    image.height = height * 0.8
    const out = image.getContext('2d')!
    out.imageSmoothingQuality = 'high'
    out.drawImage(plate, (width - sourceWidth) / 2, 0, sourceWidth, height, 0, 0, image.width, image.height)
    return image.toDataURL('image/webp', 0.94)
  }
  return { computer: encode(width), 'computer-portrait': encode(1200) }
}
