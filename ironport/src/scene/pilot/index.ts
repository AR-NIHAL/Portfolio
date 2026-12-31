import { Group, Mesh, type BufferGeometry } from 'three'
import { makeUpperArm, makeForearm } from './arms.ts'
import { ease, Forge, makeFinishes, mix } from './forge.ts'
import { makeHelmet } from './helmet.ts'
import { makeLowerBody } from './legs.ts'
import { makeTorso } from './torso.ts'

/** Two metres tall in world space. Feet at Y=0, forward along +Z.
 * The root transform belongs to the caller. Animation is an absolute pose,
 * so scrubbing backwards and rendering a fixed, motion-free frame both work.
 */
export function createPilot() {
  const materials = makeFinishes()
  const paintTexture = materials.enamel.roughnessMap
  const owned = new Set<BufferGeometry>()
  const root = new Group()
  root.name = 'Aster pilot'
  const rig = new Group()
  rig.scale.setScalar(0.001)
  root.add(rig)

  function part(name: string, make: (forge: Forge) => void, offset = 0, side = 1) {
    const forge = new Forge()
    make(forge.mirror(side).at(0, offset, 0))
    const bone = forge.build(name, materials)
    for (const mesh of bone.children) {
      if (mesh instanceof Mesh) owned.add(mesh.geometry)
    }
    return bone
  }

  const lower = part('Flight boots and lower suit', makeLowerBody)
  const torso = part('Thorax', makeTorso, -1130)
  torso.position.y = 1130
  rig.add(lower, torso)
  const head = part('Helmet', makeHelmet, 46)
  head.position.set(0, 680, 4)
  torso.add(head)

  const arms = [-1, 1].map(side => {
    const label = side < 0 ? 'Right' : 'Left'
    const shoulder = part(label + ' shoulder', makeUpperArm, 0, side)
    shoulder.position.set(240 * side, 432, -2)
    torso.add(shoulder)
    const elbow = part(label + ' forearm', makeForearm, 0, side)
    elbow.position.y = -331
    shoulder.add(elbow)
    return { side, shoulder, elbow }
  })

  function pose(progress: number, timeSeconds: number) {
    const p = ease(progress)
    const reach = ease((progress - 0.08) / 0.91)
    const breath = Math.sin(timeSeconds * 1.42)
    torso.position.y = 1130 + breath * 1.65
    torso.rotation.set(mix(0.018, -0.019, p) - breath * 0.004, mix(-0.053, 0.12, p), -0.013 * p, 'YXZ')
    head.rotation.set(mix(0.14, -0.052, p) + breath * 0.005,
      mix(0.108, -0.312, p), -0.014 - 0.03 * p, 'YXZ')
    for (const { side, shoulder, elbow } of arms) {
      const lift = side < 0 ? reach : 0
      shoulder.rotation.set(0.107 - lift * 0.59 + breath * 0.004,
        -side * (0.086 + lift * 0.144), side * (0.161 + 0.017 * p + lift * 0.146), 'YZX')
      elbow.rotation.set(-0.34 - lift * 1.027 + 0.004 * breath, -side * 0.087,
        side * (-0.079 - lift * 0.031), 'ZXY')
    }
  }

  function dispose() {
    if (!owned.size) return
    root.removeFromParent()
    owned.forEach(geometry => geometry.dispose())
    owned.clear()
    paintTexture?.dispose()
    Object.values(materials).forEach(material => material.dispose())
  }
  pose(0, 0)
  return { root, pose, dispose }
}
