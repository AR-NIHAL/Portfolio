import {
  AnimationClip, AnimationMixer, Box3, Mesh, QuaternionKeyframeTrack, VectorKeyframeTrack,
  ACESFilmicToneMapping, Color, DataTexture, DirectionalLight, Float32BufferAttribute,
  PerspectiveCamera, Scene, Vector3, WebGLRenderer,
} from 'three'
import { studioLighting } from '../src/scene/lighting.ts'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { createPilot } from '../src/scene/pilot/index.ts'

function makeClip(pilot) {
  const { root, pose } = pilot
  const joints = ['Thorax', 'Helmet', 'Right shoulder', 'Right forearm', 'Left shoulder', 'Left forearm']
    .map(name => ({ node: root.getObjectByName(name), quaternions: [] }))
  const positions = [], times = []
  const duration = 2 * Math.PI / 1.42 // One full breathing cycle.
  const count = 120
  for (let frame = 0; frame <= count; frame++) {
    const t = frame / count
    times.push(duration * t)
    pose(0.5 - 0.5 * Math.cos(t * 2 * Math.PI), duration * t)
    for (const { node, quaternions } of joints) quaternions.push(...node.quaternion.toArray())
    positions.push(...joints[0].node.position.toArray())
  }
  pose(0, 0)
  return new AnimationClip('Aster reach', duration, [
    ...joints.map(({ node, quaternions }) =>
      new QuaternionKeyframeTrack(node.uuid + '.quaternion', times, quaternions)),
    new VectorKeyframeTrack(joints[0].node.uuid + '.position', times, positions),
  ])
}

function countGeometry(root) {
  let meshes = 0, triangles = 0
  root.traverse(node => {
    if (!(node instanceof Mesh)) return
    meshes++
    triangles += (node.geometry.index?.count ?? node.geometry.getAttribute('position').count) / 3
  })
  return { meshes, triangles }
}

// Bake the height channel into a tangent-space normal map. Basic glTF readers
// can display the paint texture without supporting EXT_materials_bump.
function normalMap(source) {
  const { width, height, data } = source.image
  const rgba = new Uint8ClampedArray(data.length)
  const sample = (x,y) => data[4 * (((y+height)%height) * width + (x+width)%width)]
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const dx = (sample(x-1,y)-sample(x+1,y)) / 510
    const dy = (sample(x,y-1)-sample(x,y+1)) / 510
    const gain = 127.5 / Math.hypot(1,dx,dy)
    const i = (y*width+x)*4
    rgba[i] = 127.5 + dx * gain
    rgba[i+1] = 127.5 + dy * gain
    rgba[i+2] = 127.5 + gain
    rgba[i+3] = 255
  }
  const normals = new DataTexture(new Uint8Array(rgba.buffer), width, height)
  normals.wrapS = source.wrapS
  normals.wrapT = source.wrapT
  normals.minFilter = source.minFilter
  normals.magFilter = source.magFilter
  normals.needsUpdate = true
  return normals
}

function portableMaterials(root) {
  let normal
  root.traverse(node => {
    if (!node.isMesh) return
    const { material, geometry } = node
    material.name = node.name.split('/').pop().trim()
    if (material.bumpMap) {
      normal ??= normalMap(material.bumpMap)
      material.normalMap = normal
      material.normalScale.setScalar(material.bumpScale)
      material.bumpMap = null
      material.bumpScale = 1
    }
    if (material.normalMap) {
      geometry.computeTangents()
      const tangent = geometry.getAttribute('tangent')
      const n = new Vector3(), t = new Vector3()
      for (let i=0; i<tangent.count; i++) {
        if (t.fromBufferAttribute(tangent,i).lengthSq() > 0.999) continue
        n.fromBufferAttribute(geometry.getAttribute('normal'),i)
        if (Math.abs(n.z) < 0.9) t.set(-n.y,n.x,0)
        else t.set(0,-n.z,n.y)
        t.normalize()
        tangent.setXYZW(i,t.x,t.y,t.z,1)
      }
    }
    // glTF uses straight alpha. Match the luminous falloff of the visor.
    if (material.name === 'bloom') {
      const old = geometry.getAttribute('color'), rgba = []
      const c = new Color(0xff751b)
      for (let i=0; i<old.count; i++) rgba.push(c.r,c.g,c.b,Math.sqrt(old.getX(i)) * 0.8)
      geometry.setAttribute('color',new Float32BufferAttribute(rgba,4))
    }
  })
  return normal
}

function inspect(model) {
  if (!document.createElement('canvas').getContext('webgl2')) return null
  const renderer = new WebGLRenderer({ antialias:true })
  renderer.setSize(760,760)
  renderer.toneMapping = ACESFilmicToneMapping
  const scene = new Scene()
  scene.background = new Color(0x18171b)
  scene.environment = studioLighting()
  scene.environmentIntensity = 0.34
  const key = new DirectionalLight(0xffecd8,3.2)
  key.position.set(3,3,2)
  const rim = new DirectionalLight(0xd0eaff,4.7)
  rim.position.set(-2,1,-1)
  scene.add(model,key,rim)
  const camera = new PerspectiveCamera(24,1,0.02,10)
  camera.position.set(0.45,1.83,1.62)
  camera.lookAt(0,1.72,0)
  renderer.render(scene,camera)
  const png = renderer.domElement.toDataURL('image/png').split(',')[1]
  scene.environment.dispose()
  renderer.dispose()
  return png
}

export async function generate() {
  const pilot = createPilot()
  const clip = makeClip(pilot)
  const before = countGeometry(pilot.root)
  const normal = portableMaterials(pilot.root)
  const bytes = await new GLTFExporter().parseAsync(pilot.root, {
    binary: true, trs: true, animations: [clip],
  })
  pilot.dispose()
  normal.dispose()
  // Validate the exported file as an independent client, including animation.
  const gltf = await new GLTFLoader().parseAsync(bytes, '')
  const after = countGeometry(gltf.scene)
  if (before.meshes !== after.meshes || before.triangles !== after.triangles) throw Error('Geometry mismatch')
  if (gltf.animations.length !== 1 || gltf.animations[0].tracks.length !== 7) throw Error('Incomplete animation')
  const bounds = new Box3().setFromObject(gltf.scene)
  const height = bounds.max.y - bounds.min.y
  if (!(height > 1.94 && height < 2.1)) throw Error('Unexpected scale')
  const mixer = new AnimationMixer(gltf.scene)
  const arm = gltf.scene.getObjectByName('Right_forearm')
  const rest = arm.quaternion.clone()
  mixer.clipAction(gltf.animations[0]).play()
  mixer.setTime(clip.duration / 2)
  const elbowRadians = arm.quaternion.angleTo(rest)
  if (elbowRadians < 0.9) throw Error('Arm did not animate')
  mixer.setTime(clip.duration)
  if (arm.quaternion.angleTo(rest) > 0.001) throw Error('Loop did not close')
  const data = await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(new Blob([bytes]))
  })
  return { data, screenshot: inspect(gltf.scene), report: { ...after, height, seconds: clip.duration, elbowRadians } }
}
