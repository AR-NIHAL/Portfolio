import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// A small curled tabby. Local +z is the front of the rug, +y is up.
export function makeCat() {
  const cat = new THREE.Group();
  cat.name = 'Sleeping tabby';
  const fur = 0xffa14a, stripe = 0xca5b24, milk = 0xffebc5;
  const pink = 0xfe927c, cocoa = 0x512b26;
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.92, side: THREE.DoubleSide,
  });

  // Bake vertex colors so only the three independently moving pieces need draws.
  const pieces = [];
  function add(geo, color) {
    if (!geo.index) geo.setIndex(Array.from({length: geo.attributes.position.count}, (_, i) => i));
    geo.deleteAttribute('uv');
    const rgb = new THREE.Color(color);
    const colors = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) rgb.toArray(colors, i);
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    pieces.push(geo);
    return geo;
  }
  function finish(name) {
    const mesh = new THREE.Mesh(mergeGeometries(pieces), material);
    mesh.name = name;
    mesh.castShadow = mesh.receiveShadow = true;
    cat.add(mesh);
    pieces.forEach(g => g.dispose());
    pieces.length = 0;
    return mesh;
  }
  function oval(color, center, scale, segments = 16) {
    const g = new THREE.SphereGeometry(1, segments, Math.max(8, segments * 0.625));
    return add(g.scale(...scale).translate(...center), color);
  }

  // Thin tapered markings follow the actual ellipsoid, even around the crown.
  function marking(scale, xAt, width, start, end) {
    const vertices = [], normals = [], indices = [];
    const [rx, ry, rz] = scale;
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const a = THREE.MathUtils.lerp(start, end, t);
      for (let j = 0; j < 3; j++) {
        const x = xAt(t) + (j - 1) * width * Math.sin(Math.PI * t) ** 0.65;
        const r = Math.sqrt(1 - x * x);
        const y = r * Math.cos(a), z = r * Math.sin(a);
        vertices.push(x * (rx + 0.003), y * (ry + 0.003), z * (rz + 0.003));
        normals.push(...new THREE.Vector3(x / rx, y / ry, z / rz).normalize().toArray());
        if (i && j) {
          const n = i * 3 + j;
          indices.push(n - 4, n - 1, n, n - 4, n, n - 3);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    add(g.setIndex(indices), stripe);
  }

  const torso = [0.521, 0.231, 0.35];
  oval(fur, [0, 0, 0], torso, 36);
  for (const x of [-0.68, -0.37, -0.05, 0.27]) {
    marking(torso, t => x + 0.092 * Math.sin(4 * t), 0.092, -1.58, 1.43);
  }
  const body = finish('Flank');
  body.position.set(-0.11, 0.231, -0.084);

  // The curled tail begins behind the haunch and ends beside the forepaws.
  const curve = new THREE.CatmullRomCurve3([
    [-0.44, 0.218, -0.214], [-0.565, 0.173, -0.047],
    [-0.558, 0.128, 0.122], [-0.421, 0.106, 0.27],
    [-0.198, 0.103, 0.342], [-0.042, 0.11, 0.361], [0.085, 0.138, 0.334],
  ].map(p => new THREE.Vector3(...p)));
  const tail = add(new THREE.TubeGeometry(curve, 48, 0.1, 16), fur);
  const color = new THREE.Color(), point = new THREE.Vector3();
  for (let i = 0; i <= 48; i++) {
    const base = curve.getPointAt(i / 48);
    color.set(i >= 42 ? milk : i > 8 && (i - 8) % 10 < 4 ? stripe : fur);
    for (let j = 0; j <= 16; j++) {
      const k = 17 * i + j;
      point.fromBufferAttribute(tail.attributes.position, k)
        .sub(base).multiplyScalar(1.13 - 0.32 * i / 48).add(base);
      tail.attributes.position.setXYZ(k, point.x, point.y, point.z);
      tail.attributes.color.setXYZ(k, color.r, color.g, color.b);
    }
  }
  oval(milk, curve.getPoint(1).toArray(), [0.082, 0.082, 0.082]);
  for (const [x, z] of [[0.238, 0.318], [0.46, 0.218]]) {
    oval(fur, [x - 0.061, 0.094, z - 0.077], [0.119, 0.09, 0.128]);
    oval(milk, [x, 0.072, z], [0.111, 0.072, 0.101]);
  }
  finish('Tail and tucked paws');

  const skull = [0.307, 0.249, 0.251];
  oval(fur, [0, 0, 0], skull, 36);
  marking(skull, () => 0, 0.089, -0.79, 1.32);
  oval(milk, [0, -0.118, 0.119], [0.211, 0.122, 0.127], 24);
  for (const sign of [-1, 1]) {
    // Deform a sphere into a softly pointed ear with a warm inset.
    for (const inset of [false, true]) {
      const g = new THREE.SphereGeometry(1, 20, 14);
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const t = pos.getY(i);
        const w = 1 - t * 0.69;
        const x = sign * (0.201 + t * (inset ? 0.036 : 0.055));
        pos.setXYZ(i,
          x + pos.getX(i) * w * (inset ? 0.064 : 0.11),
          inset ? 0.23 + t * 0.083 : 0.21 + t * 0.145,
          (inset ? 0.04 : -0.018) + pos.getZ(i) * w * (inset ? 0.047 : 0.096));
      }
      g.computeVertexNormals();
      add(g, inset ? pink : fur);
    }
    marking(skull, t => sign * (0.363 - 0.125 * t), 0.077, -0.52, 1.17);
    oval(milk, [sign * 0.05, -0.078, 0.227], [0.078, 0.06, 0.047]);

    // Small arcs are offset from the face to keep the eyelids visible in profile.
    const lashes = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 4 - 1;
      const x = sign * (0.132 + u * 0.058);
      const y = 0.016 * u * u - 0.003;
      const z = skull[2] * Math.sqrt(1 - (x / skull[0]) ** 2 - (y / skull[1]) ** 2);
      lashes.push(new THREE.Vector3(x, y, z + 0.004));
    }
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lashes), 10, 0.011, 8), cocoa);
    for (const p of [lashes[0], lashes.at(-1)]) oval(cocoa, p.toArray(), [0.011, 0.011, 0.011], 8);
    const blush = oval(pink, [0, 0, 0], [0.041, 0.017, 0.01]);
    blush.rotateY(sign * 0.59).translate(sign * 0.191, -0.042, 0.194);
    for (const [x, y] of [[0.074, -0.083], [0.094, -0.066]]) {
      oval(0xc08861, [sign * x, y, x < 0.08 ? 0.271 : 0.265], [0.005, 0.005, 0.005], 8);
    }
  }
  oval(0xaa5241, [0, -0.06, 0.269], [0.028, 0.018, 0.016]);
  const face = finish('Sleeping face');
  face.position.set(0.268, 0.283, 0.057);
  face.rotation.set(-0.319, 0.526, -0.071, 'YXZ');

  cat.userData.tick = seconds => {
    const breath = Math.sin(seconds * 2.13);
    body.scale.y = 1 + 0.017 * breath;
    body.position.y = torso[1] * body.scale.y;
    face.position.y = 0.283 + 0.003 * breath;
  };
  return cat;
}
