import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const v = (x, y, z) => new THREE.Vector3(x, y, z);
const up = v(0, 1, 0);
const radial = (deg) => v(Math.cos(deg * Math.PI / 180), 0, Math.sin(deg * Math.PI / 180));
const palette = ['#598f57', '#83ae5a', '#487e50', '#66994a', '#9dbe62', '#39785a'];

// Bake the palette into the vertices so an entire plant only takes one draw.
function plant(name) {
  const parts = [];
  function add(geometry, tint) {
    geometry.deleteAttribute('uv');
    if (tint) {
      const colors = new Float32Array(geometry.attributes.position.count * 3);
      const color = new THREE.Color(tint);
      for (let i = 0; i < colors.length; i += 3) color.toArray(colors, i);
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    }
    parts.push(geometry);
  }
  function lathe(profile, color) {
    add(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 32), color);
  }
  function stem(points, radius, color, steps = 8) {
    const curve = new THREE.CatmullRomCurve3(points);
    add(new THREE.TubeGeometry(curve, steps, radius, 5, false), color);
    return curve;
  }

  // A leaf is a bowed blade with a fold along the vein, a twisted tip and
  // slightly different greens on its two halves. Hearts are for the pothos.
  function leaf(start, end, facing, width, arch, roll, index, heart = false) {
    const axis = end.clone().sub(start);
    const direction = axis.clone().normalize();
    const across = direction.clone().cross(facing).normalize();
    const tone = new THREE.Color(palette[index % palette.length]);
    const p = [], rgb = [], faces = [], vein = [];
    const rows = heart ? 7 : 11;
    const columns = heart ? 4 : 6;
    for (let i = 0; i <= rows; i++) {
      const t = i / rows;
      const bend = 4 * t * (1 - t);
      const center = start.clone().addScaledVector(axis, t).addScaledVector(facing, arch * bend);
      const tangent = axis.clone().addScaledVector(facing, 4 * arch * (1 - 2 * t)).normalize();
      const side = across.clone().applyAxisAngle(tangent, roll * (0.25 + t));
      const normal = side.clone().cross(tangent).normalize();
      const span = Math.pow(Math.sin(Math.PI * t), heart ? 0.54 : 0.72)
        * (heart ? 1.37 - 0.86 * t : 0.92 + 0.16 * t);
      vein.push(center.clone().addScaledVector(normal, 0.001));
      for (let j = 0; j <= columns; j++) {
        const u = 2 * j / columns - 1;
        const edge = Math.abs(u);
        const point = center.clone()
          .addScaledVector(side, u * span * width / 2)
          .addScaledVector(normal, span * width * (0.065 * edge - 0.19 * u * u));
        if (heart && t < 0.5) {
          point.addScaledVector(direction, -width * 0.21 * edge * Math.sin(2 * Math.PI * t));
        }
        p.push(point.x, point.y, point.z);
        const tint = tone.clone().multiplyScalar(0.81 + 0.22 * t + 0.1 * (1 - edge) - 0.07 * u);
        rgb.push(tint.r, tint.g, tint.b);
        if (i && j) {
          const c = i * (columns + 1) + j;
          const a = c - columns - 2;
          faces.push(a, a + 1, c, a, c, c - 1);
        }
      }
    }
    const blade = new THREE.BufferGeometry();
    blade.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    blade.setAttribute('color', new THREE.Float32BufferAttribute(rgb, 3));
    blade.setIndex(faces);
    blade.computeVertexNormals();
    add(blade);
    if (!heart) stem(vein.slice(0, -2), 0.0045, '#aad075', 8);
  }
  function finish() {
    const group = new THREE.Group();
    group.name = name;
    const mesh = new THREE.Mesh(mergeGeometries(parts), new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.87, side: THREE.DoubleSide,
    }));
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    for (const geometry of parts) geometry.dispose();
    return group;
  }
  return { lathe, stem, leaf, finish };
}

export function floorPlant() {
  const { lathe, stem, leaf, finish } = plant('Rubber tree');
  lathe([[0, 0], [.319, 0], [.34, .017], [.365, .067], [.365, .09],
    [.357, .099], [.334, .099], [.321, .067], [0, .067]], '#c56d4c');
  lathe([[.264, .063], [.275, .079], [.351, .593], [.331, .637],
    [.319, .603], [.285, .498], [0, .498]], '#dc8964');
  lathe([[.345, .539], [.371, .548], [.377, .57], [.377, .65], [.367, .668],
    [.33, .668], [.319, .656], [.319, .598]], '#ed9c76');
  lathe([[.32, .608], [.28, .619], [0, .63]], '#684536');
  lathe([[.313, .309], [.316, .315], [.317, .328], [.315, .33]], '#f7c298');

  // Heading, petiole radius/height, tip radius/height, bow, width, twist, color.
  const leaves = [
    [224, .10, 1.74, .41, 2.24, .10, .32,  .26, 1],
    [282, .18, 1.68, .55, 2.00, .14, .40, -.37, 2],
    [170, .16, 1.55, .60, 1.92, .15, .41,  .23, 3],
    [ 56, .12, 1.57, .55, 1.42, .20, .40,  .34, 1],
    [334, .22, 1.38, .79, 1.46, .18, .41,  .32, 0],
    [132, .24, 1.32, .79, 1.32, .18, .41, -.27, 5],
    [238, .27, 1.27, .73, 1.29, .18, .42, -.34, 3],
    [ 89, .25, 1.17, .72,  .95, .14, .39, -.24, 0],
    [  8, .27, 1.20, .77, 1.01, .16, .43,  .35, 2],
    [305, .19, 1.02, .66,  .81, .15, .35, -.16, 1],
    [164, .20, 1.00, .65,  .83, .14, .36,  .14, 3],
    [ 48, .24,  .99, .61,  .83, .12, .36, -.20, 4],
  ];
  for (const [heading, r, y, reach, tip, arch, width, roll, index] of leaves) {
    const d = radial(heading);
    const point = (radius, h) => d.clone().multiplyScalar(radius).setY(h);
    const start = point(r, y);
    stem([point(.067, .594), point(.085, .62 + (y - .62) * .42),
      point(.64 * r, .62 + (y - .62) * .78), start], .015, '#59804a');
    leaf(start, point(reach, tip), up, width, arch, roll, index);
  }
  return finish();
}

export function hangingVine() {
  const { lathe, stem, leaf, finish } = plant('Trailing pothos');
  lathe([[0, 0], [.1, 0], [.11, .016], [.11, .03], [.147, .044],
    [.17, .087], [.185, .155], [.185, .28], [.18, .311],
    [.17, .32], [.153, .32], [.149, .297], [.144, .233], [0, .22]], '#ffebc9');
  lathe([[.154, .287], [.112, .298], [0, .30]], '#72533e');

  // The top crown sits above the lip. Trailing tips overhang two shelf edges.
  for (let i = 0; i < 10; i++) {
    const d = radial(i * 137.51);
    const top = i % 2 === 0;
    const base = d.clone().multiplyScalar(.047).setY(top ? .414 : .354);
    const tip = d.clone().multiplyScalar(top ? .187 : .256).setY(top ? .43 : .236);
    stem([v(0, .28, 0), base.clone().multiplyScalar(.84), base], .006, '#779741', 4);
    leaf(base, tip, up, .134, .069, top ? .35 : -.4, i, true);
  }
  const trails = [
    [90,  .036, .94, 10, 0],
    [90,  .164, .46,  6, 1],
    [90, -.116, .67,  8, 2],
    [ 0,  .062, .73,  8, 3],
    [ 0, -.099, .32,  5, 4],
  ];
  for (const [angle, offset, length, count, phase] of trails) {
    const out = radial(angle);
    const across = radial(angle + 90);
    function point(r, y, sway) {
      return out.clone().multiplyScalar(r).addScaledVector(across, sway).setY(y);
    }
    const drop = (t) => point(.303 + .012 * Math.cos(t * 7 + phase),
      .21 - (length + .115) * t, offset + .024 * Math.sin(t * 6 + phase));
    stem([point(.04, .294, offset / 3), point(.122, .375, offset * .56),
      point(.239, .343, offset), ...Array.from({ length: 7 }, (_, i) => drop(i / 6))],
    .007, '#728e41', 19);
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const side = (i + phase) % 2 === 0 ? 1 : -1;
      const size = 1 - .28 * t;
      const start = drop(t);
      const tip = start.clone()
        .addScaledVector(across, side * size * .093)
        .addScaledVector(out, .027);
      tip.y -= .132 * size;
      leaf(start, tip, out, .117 * size, .027, side * .35, i + phase, true);
    }
  }
  return finish();
}
