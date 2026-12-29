import * as T from 'three'
import { logo } from './graphics'
import type { StudioKit } from './studio'

type V = [number, number, number]
const half = Math.PI / 2
const black = '#101519', steel = '#29333b', alloy = '#56636b', copper = '#df873f'
const cx = -.88, cz = .97

// Both surfaces use a fixed weave so camera movement never changes the fibers.
function textile(rug: boolean) {
  const canvas = document.createElement('canvas')
  const w = canvas.width = rug ? 768 : 256
  const h = canvas.height = rug ? 544 : 256
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = rug ? '#17242c' : '#1d2831'
  ctx.fillRect(0, 0, w, h)
  if (rug) {
    ctx.lineWidth = 1
    ctx.strokeStyle = '#76899539'
    for (let x = -h; x < w; x += 28) {
      ctx.beginPath()
      ctx.moveTo(x, h)
      ctx.lineTo(x + h, 0)
      ctx.stroke()
    }
    ctx.lineWidth = 6
    ctx.strokeStyle = '#0c151b'
    ctx.strokeRect(4, 4, w - 8, h - 8)
    ctx.strokeStyle = '#586974'
    ctx.lineWidth = 2
    ctx.strokeRect(13, 13, w - 26, h - 26)
    ctx.lineWidth = 1
    ctx.setLineDash([5, 3])
    ctx.strokeRect(20, 20, w - 40, h - 40)
    ctx.save()
    ctx.transform(1, 0, -.48, 1, w - 102, h - 55)
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i < 3 ? '#677983' : copper
      ctx.fillRect(i * 13, 0, 7, 24)
    }
    ctx.restore()
  } else {
    ctx.strokeStyle = '#070e1750'
    ctx.lineWidth = 1.6
    ctx.beginPath()
    for (let x = -256; x < 512; x += 32) {
      ctx.moveTo(x, 0)
      ctx.lineTo(x + 256, 256)
      ctx.moveTo(x, 0)
      ctx.lineTo(x - 256, 256)
    }
    ctx.stroke()
  }
  let seed = 231
  const data = ctx.getImageData(0, 0, w, h)
  for (let y = 0; y < h; ++y) {
    for (let x = 0; x < w; ++x) {
      seed = Math.imul(seed, 1664525) + 1013904223 | 0
      const i = (x + y * w) * 4
      const grain = (seed >>> 28) - 8 + ((x + y) % 4 < 2 ? 4 : -4)
      for (let k = 0; k < 3; k++) data.data[i + k] += grain
    }
  }
  ctx.putImageData(data, 0, 0)
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.anisotropy = 4
  return tex
}

export function addChair({ box, put, cyl, tube, card, shadow }: StudioKit, lightMap:T.Texture) {
  const cloth = new T.MeshPhongMaterial({ map: textile(false), shininess: 12, specular: 0x0c1216 })
  const carpet = new T.MeshBasicMaterial({ map: textile(true), lightMap, lightMapIntensity: 5.6 * Math.PI })
  box(.15, .036, .54, 5.27, .035, 3.72, black, .017)
  put(new T.PlaneGeometry(5.25, 3.7), carpet, .15, .055, .54, [-half, 0, 0])
  shadow(cx, .06, cz, 3.22, 2.62, .94)
  shadow(cx, .062, cz + .34, 2.36, 1.86, .82)

  // Five tapered spokes and twin casters. The tires meet the rug at y = .055.
  for (let i = 0; i < 5; i++) {
    const a = .19 + i * Math.PI * .4
    const dx = Math.sin(a), dz = Math.cos(a)
    const foot = (r: number, y: number, offset = 0): V =>
      [cx + dx * r + dz * offset, y, cz + dz * r - dx * offset]
    shadow(cx + dx * .84, .067, cz + dz * .84, .48, .43, .94)
    tube(foot(.05, .403), foot(.54, .342), .074, steel)
    tube(foot(.47, .35), foot(.83, .272), .059, steel)
    tube(foot(.18, .472), foot(.54, .415), .014, alloy)
    cyl(...foot(.83, .244), .059, .117, black, [0, 0, 0], .065, 14)
    for (const side of [-1, 1]) {
      cyl(...foot(.85, .15, side * .047), .095, .072, black, [0, a, half], .095, 18)
      cyl(...foot(.85, .15, side * .085), .049, .008, alloy, [0, a, half], .049, 14)
    }
  }
  cyl(cx, .39, cz, .146, .22, black, [0, 0, 0], .131)
  cyl(cx, .55, cz, .098, .18, steel)
  cyl(cx, .627, cz, .102, .027, copper)
  cyl(cx, .718, cz, .069, .17, alloy)
  box(cx, .823, cz, .58, .144, .59, black, .047)
  box(cx, .975, cz, 1.31, .207, 1.26, black, .092)
  box(cx, 1.108, cz - .035, 1.18, .188, 1.19, cloth, .085)
  tube([cx, .809, cz], [cx + .64, .782, cz + .13], .022, alloy)
  box(cx + .66, .781, cz + .13, .136, .072, .103, black, .032)
  for (const side of [-1, 1]) {
    const x = cx + side * .717
    // Seat rails, sliding armrests and their pivot covers.
    box(cx + side * .57, 1.114, cz, .184, .233, 1.12, black, .089, [.073, 0, side * .14])
    tube([cx + side * .48, .935, cz], [x, 1.17, cz], .065, black)
    box(x, 1.218, cz, .094, .306, .14, black, .031)
    box(x, 1.41, cz, .071, .228, .102, alloy, .012)
    box(x, 1.543, cz, .201, .117, .769, black, .052)
    box(x, 1.59, cz, .188, .064, .715, cloth, .03)
    cyl(cx + side * .63, 1.15, cz + .423, .153, .127, steel, [0, 0, half])
    cyl(cx + side * .7, 1.15, cz + .423, .098, .027, black, [0, 0, half])
    cyl(cx + side * .716, 1.15, cz + .423, .041, .011, copper, [0, 0, half])
  }

  // Use a common tilted local frame for the shell, foam, trim and stitching.
  const tilt = .155, rot: V = [tilt, 0, 0]
  const rear = (x: number, y: number, z: number): V =>
    [cx + x, 1.09 + Math.cos(tilt) * y - Math.sin(tilt) * z,
      cz + .387 + Math.sin(tilt) * y + Math.cos(tilt) * z]
  function pad(shape: T.Shape, z: number, depth: number, bevel: number, material: string | T.Material) {
    const geo = new T.ExtrudeGeometry(shape, {
      depth, curveSegments: 5, bevelEnabled: bevel > 0, bevelSegments: 3,
      bevelThickness: bevel, bevelSize: bevel,
    })
    put(geo, material, ...rear(0, 0, z), rot)
  }
  function seam(points: V[], r: number, color: string) {
    const path = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...rear(...p))))
    put(new T.TubeGeometry(path, points.length * 3, r, 6), color, 0, 0, 0)
  }
  function slot(side: number, w: number, h: number) {
    const path = new T.Shape()
    const x = side * .213, y = 1.307
    const xy = (u: number, v: number): [number, number] =>
      [x + u * w + side * v * h * .237, y + v * h - side * u * w * .237]
    path.moveTo(...xy(-.68, -1))
    path.lineTo(...xy(.68, -1))
    path.quadraticCurveTo(...xy(1, -1), ...xy(1, -.38))
    path.lineTo(...xy(1, .38))
    path.quadraticCurveTo(...xy(1, 1), ...xy(.68, 1))
    path.lineTo(...xy(-.68, 1))
    path.quadraticCurveTo(...xy(-1, 1), ...xy(-1, .38))
    path.lineTo(...xy(-1, -.38))
    path.quadraticCurveTo(...xy(-1, -1), ...xy(-.68, -1))
    return path
  }
  const shell = new T.Shape()
  shell.moveTo(-.38, 0)
  shell.lineTo(.38, 0)
  shell.quadraticCurveTo(.56, 0, .58, .2)
  shell.bezierCurveTo(.54, .71, .51, .72, .668, 1.132)
  shell.quadraticCurveTo(.707, 1.258, .567, 1.407)
  shell.lineTo(.43, 1.571)
  shell.quadraticCurveTo(.398, 1.62, .39, 1.79)
  shell.quadraticCurveTo(.38, 1.93, .224, 1.953)
  shell.quadraticCurveTo(0, 1.989, -.224, 1.953)
  shell.quadraticCurveTo(-.38, 1.93, -.39, 1.79)
  shell.quadraticCurveTo(-.398, 1.62, -.43, 1.571)
  shell.lineTo(-.567, 1.407)
  shell.quadraticCurveTo(-.707, 1.258, -.668, 1.132)
  shell.bezierCurveTo(-.51, .72, -.54, .71, -.58, .2)
  shell.quadraticCurveTo(-.56, 0, -.38, 0)
  for (const side of [-1, 1]) shell.holes.push(slot(side, .151, .101))
  pad(shell, -.048, .219, .038, black)

  for (const side of [-1, 1]) {
    // The harness ports are through-holes with two separate inset rims.
    const flange = slot(side, .177, .124)
    flange.holes.push(slot(side, .115, .066))
    pad(flange, .186, .039, .007, alloy)
    const insert = slot(side, .132, .082)
    insert.holes.push(slot(side, .114, .064))
    pad(insert, .23, .011, 0, copper)
    const bolster = new T.Shape()
    bolster.moveTo(side * .415, .112)
    bolster.quadraticCurveTo(side * .538, .075, side * .543, .232)
    bolster.bezierCurveTo(side * .501, .684, side * .508, .746, side * .635, 1.137)
    bolster.quadraticCurveTo(side * .657, 1.22, side * .542, 1.358)
    bolster.lineTo(side * .458, 1.449)
    bolster.bezierCurveTo(side * .403, 1.17, side * .439, .955, side * .337, .781)
    bolster.quadraticCurveTo(side * .299, .684, side * .415, .112)
    pad(bolster, .169, .077, .033, steel)
    seam([
      [side * .432, .144, .278], [side * .393, .372, .282],
      [side * .36, .697, .282], [side * .438, .977, .282],
      [side * .469, 1.311, .282], [side * .481, 1.397, .279],
    ], .012, copper)
    seam([
      [side * .518, .207, .275], [side * .496, .637, .278],
      [side * .53, .901, .28], [side * .602, 1.171, .279],
      [side * .52, 1.329, .279],
    ], .006, alloy)
  }
  const back = new T.Shape()
  back.moveTo(-.283, .141)
  back.quadraticCurveTo(0, .067, .283, .141)
  back.lineTo(.245, .705)
  back.lineTo(.322, 1.049)
  back.quadraticCurveTo(0, 1.162, -.322, 1.049)
  back.lineTo(-.245, .705)
  back.closePath()
  pad(back, .173, .095, .043, cloth)
  for (let i = 0; i < 4; i++) {
    const y = .279 + .159 * i
    seam([[-.226, y, .31], [0, y - .041, .31], [.226, y, .31]], .009, black)
  }
  box(...rear(0, .963, .318), .146, .043, .02, copper, .008, rot)
  const head = new T.Shape()
  head.moveTo(-.342, 1.548)
  head.quadraticCurveTo(0, 1.476, .342, 1.548)
  head.lineTo(.317, 1.797)
  head.quadraticCurveTo(.307, 1.942, 0, 1.922)
  head.quadraticCurveTo(-.307, 1.942, -.317, 1.797)
  head.closePath()
  pad(head, .166, .087, .051, cloth)
  card(...rear(0, 1.723, .309), .252, .205, logo(), rot, true)
}
