import * as T from 'three'
import { box, ball, cyl, bar, bend, group, PI } from './model.js'

const ivory = '#fff3e3', shell = '#e3cfd6', rose = '#f590ae'
const lavender = '#af93e2', lilac = '#c8b2f1', plum = '#685185', ink = '#413957'

// Shape the corners in the plane of the cushion before compressing its depth.
function cushion(p, color, x, y, z, w, h, d, r, flat = false) {
  const depth = Math.max(2 * r, flat ? h : d)
  const pad = box(p, color, x, y, z, w, flat ? depth : h, flat ? d : depth, r)
  if (flat) pad.scale.y = h / depth
  else pad.scale.z = d / depth
  return pad
}

function ears(parent, x, y, size) {
  for (const side of [-1, 1]) {
    const ear = group(parent, side * x, y, 0)
    ear.scale.setScalar(size)
    ear.rotation.z = -side * .24
    cyl(ear, ivory, 0, .10, 0, .025, .22, .153, 14).scale.z = .68
    ball(ear, ivory, 0, .209, 0, .026)
    cyl(ear, rose, 0, .098, .038, .012, .14, .098, 12).scale.z = .72
  }
}

function paw(p, x, y, z, size, angle = 0) {
  const badge = group(p, x, y, z, angle)
  badge.scale.setScalar(size)
  ball(badge, ivory, 0, -.055, 0, .14, .093, .032)
  ball(badge, ivory, 0, -.006, 0, .085, .067, .032)
  for (const side of [-1, 1]) {
    ball(badge, ivory, side * .061, .131, 0, .05, .068, .028).rotation.z = side * -.2
    ball(badge, ivory, side * .164, .048, 0, .046, .061, .027).rotation.z = side * -.48
  }
}

export function gamingChair() {
  const seat = new T.Group()
  seat.name = 'Lilac cat chair'

  // Five casters with individual swivel forks and rose hub covers.
  for (let i = 0; i < 5; i++) {
    const leg = group(seat, 0, 0, 0, (i + .22) * PI * 2 / 5)
    bar(leg, shell, [0, .323, .02], [0, .214, .547], .05, .08)
    cyl(leg, plum, 0, .181, .547, .043, .114)
    const wheel = group(leg, 0, .089, .547, -.2)
    cyl(wheel, ink, 0, 0, 0, .089, .096, .089, 16).rotation.z = PI / 2
    cyl(wheel, rose, 0, 0, 0, .046, .104, .046, 16).rotation.z = PI / 2
  }
  cyl(seat, plum, 0, .464, 0, .113, .384)
  cyl(seat, rose, 0, .568, 0, .117, .043)
  cyl(seat, shell, 0, .663, 0, .077, .138)

  // Layered seat, piping and high side cushions.
  cushion(seat, plum, 0, .703, 0, 1.16, .134, .995, .204, true)
  cushion(seat, rose, 0, .756, 0, 1.266, .105, 1.146, .22, true)
  cushion(seat, lilac, 0, .85, -.014, 1.289, .225, 1.188, .231, true)
  const back = group(seat, 0, .842, .451)
  back.rotation.x = .128
  cushion(back, ivory, 0, .617, 0, 1.18, 1.191, .269, .26)
  cushion(back, lavender, 0, .632, -.105, 1.035, 1.133, .25, .24)
  cushion(back, rose, 0, .658, .096, .976, 1.021, .114, .239)
  cushion(back, lavender, 0, .657, .117, .907, .963, .111, .226)
  paw(back, 0, .649, .179, 1.25)
  ears(back, .366, 1.161, 1)
  cushion(back, lilac, 0, .967, -.225, .767, .322, .212, .14)
  cushion(back, ivory, 0, .288, -.232, .801, .308, .214, .15)

  for (const side of [-1, 1]) {
    const wing = group(back, .498 * side, .553, -.128, side * .56)
    cushion(wing, ivory, 0, 0, 0, .292, .915, .194, .146)
    cushion(wing, lilac, 0, -.008, -.062, .257, .851, .148, .126)
    cushion(seat, lavender, side * .52, .945, -.045, .235, .183, .902, .112, true)
    // Armrests join the seat through a bowed support.
    const x = side * .594
    bend(seat, shell, [[x-.088*side,.733,.19],[x,.822,.082],[x,1.092,.026],[x,1.18,-.042]], .057)
    cushion(seat, ivory, x, 1.177, -.062, .182, .09, .677, .09, true)
    cushion(seat, rose, x, 1.232, -.062, .173, .075, .656, .086, true)
  }
  return seat
}

export function headsetStand() {
  const stand = new T.Group()
  stand.name = 'Cat-ear headphones'
  cyl(stand, plum, 0, .021, 0, .238, .042).scale.z = .76
  cyl(stand, ivory, 0, .059, 0, .186, .061, .242).scale.z = .76
  cyl(stand, rose, 0, .38, -.069, .032, .627)
  cushion(stand, plum, 0, .68, -.022, .179, .068, .185, .032, true)

  const phones = group(stand, 0, 0, .026)
  const arc = [[-.23,.437,0],[-.223,.628,0],[-.147,.737,0],[0,.78,0],
    [.147,.737,0],[.223,.628,0],[.23,.437,0]]
  bend(phones, lavender, arc.map(([x,y,z]) => [x*.91,y-.03,z]), .039)
  bend(phones, ivory, arc, .044)
  ears(phones, .155, .733, .84)

  for (const side of [-1, 1]) {
    const cup = group(phones, side * .217, .401, 0)
    cup.rotation.z = side * .12
    const disc = (col, offset, r, depth) => {
      const m = cyl(cup, col, side * offset, 0, 0, r, depth)
      m.rotation.z = PI / 2
      m.scale.z = .85
    }
    disc(plum, -.071, .138, .083)
    disc(rose, -.014, .155, .046)
    disc(ivory, .028, .149, .067)
    disc(lavender, .064, .111, .025)
    if (side > 0) paw(cup, .077, 0, 0, .366, PI / 2)
    box(cup, rose, side * .026, .153, 0, .061, .114, .082, .023)
  }
  bend(phones, plum, [[.217,.352,.093],[.192,.286,.175],[.086,.278,.208],[.033,.295,.213]], .013)
  ball(phones, rose, .031, .294, .214, .048, .03, .032)
  return stand
}
