import * as THREE from 'three';

/**
 * Tactile Three.js 3D Globe badge mounted inside the `01 Work` folder sticker.
 * Renders a pastel-pink ink-outlined ellipsoid globe with crisp longitude & latitude
 * curves, subtle axial tilt, hover spin burst, and drag inertia.
 */
export function initThreeGlobe(): void {
  const host = document.querySelector<HTMLElement>('[data-three-globe]');
  if (!host || host.dataset.threeInit === '1') return;
  host.dataset.threeInit = '1';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const width = host.clientWidth || 56;
  const height = host.clientHeight || 46;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch {
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.setClearColor(0x000000, 0);
  host.appendChild(renderer.domElement);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 20);
  camera.position.set(0, 0, 4.1);

  const group = new THREE.Group();
  group.rotation.z = -0.14;
  group.rotation.x = 0.22;
  group.scale.set(1.22, 0.98, 1.0);
  scene.add(group);

  // Inner pastel-pink flat ink sphere
  const sphereGeo = new THREE.SphereGeometry(0.86, 28, 20);
  const sphereMat = new THREE.MeshBasicMaterial({ color: 0xffd6ec });
  group.add(new THREE.Mesh(sphereGeo, sphereMat));

  // Crisp black silhouette hull
  const hullMat = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.BackSide });
  const hull = new THREE.Mesh(sphereGeo, hullMat);
  hull.scale.setScalar(1.07);
  group.add(hull);

  // Latitude & longitude wireframe ink lines
  const lineMat = new THREE.LineBasicMaterial({ color: 0x000000 });
  const r = 0.875;

  // Parallels (latitudes)
  [-0.5, 0, 0.5].forEach((lat) => {
    const phi = lat * (Math.PI / 2);
    const rr = Math.cos(phi) * r;
    const yy = Math.sin(phi) * r;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * rr, yy, Math.sin(a) * rr));
    }
    group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat));
  });

  // Meridians (longitudes)
  for (let m = 0; m < 6; m++) {
    const theta = (m / 6) * Math.PI;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      pts.push(
        new THREE.Vector3(
          Math.sin(a) * Math.cos(theta) * r,
          Math.cos(a) * r,
          Math.sin(a) * Math.sin(theta) * r
        )
      );
    }
    group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat));
  }

  let spinVel = reduced ? 0 : 0.012;
  let dragging = false;
  let lastX = 0;

  host.addEventListener('pointerenter', () => {
    if (!reduced) spinVel = 0.065;
  });
  host.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastX = e.clientX;
    host.setPointerCapture?.(e.pointerId);
  });
  host.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    group.rotation.y += dx * 0.03;
    spinVel = dx * 0.008;
  });
  host.addEventListener('pointerup', () => {
    dragging = false;
  });

  const resize = () => {
    const w = host.clientWidth || 56;
    const h = host.clientHeight || 46;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  let raf = 0;
  let dead = false;
  const tick = () => {
    if (dead || !document.body.contains(host)) {
      dead = true;
      ro.disconnect();
      renderer.dispose();
      return;
    }
    if (!dragging && !reduced) {
      group.rotation.y += spinVel;
      spinVel += (0.012 - spinVel) * 0.03;
    }
    renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  };
  renderer.render(scene, camera);
  if (!reduced) raf = requestAnimationFrame(tick);

  document.addEventListener(
    'astro:before-swap',
    () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.dispose();
    },
    { once: true }
  );
}
