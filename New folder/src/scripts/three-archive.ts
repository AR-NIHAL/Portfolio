import * as THREE from 'three';

type SceneKind = 'cycle' | 'folders' | 'orb' | 'toy';

interface LabHandle {
  dispose: () => void;
}

function addInkEdges(mesh: THREE.Mesh, threshold = 22, color = 0x000000): THREE.LineSegments {
  const edges = new THREE.EdgesGeometry(mesh.geometry, threshold);
  const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color }));
  mesh.add(line);
  return line;
}

function buildCycleScene(scene: THREE.Scene): { update: (t: number, px: number, py: number, hover: number) => void } {
  scene.background = new THREE.Color(0xb8cf7a);

  // Warm sun disc
  const sun = new THREE.Mesh(
    new THREE.CircleGeometry(1.45, 40),
    new THREE.MeshBasicMaterial({ color: 0xffc64f })
  );
  sun.position.set(0, 0.35, -1.8);
  scene.add(sun);

  // Ground line
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 0.045),
    new THREE.MeshBasicMaterial({ color: 0x000000 })
  );
  ground.position.set(0, -1.15, -0.5);
  scene.add(ground);

  // Drifting flat clouds
  const clouds: THREE.Group[] = [];
  [-1.9, 1.8].forEach((cx, idx) => {
    const g = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: 0xfffefa });
    const pill = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.9, 4, 12), mat);
    pill.rotation.z = Math.PI / 2;
    const bump = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), mat);
    bump.position.set(idx === 0 ? -0.18 : 0.14, 0.14, 0);
    g.add(pill, bump);
    g.position.set(cx, idx === 0 ? 0.65 : 1.05, -1.2);
    scene.add(g);
    clouds.push(g);
  });

  // Bike group
  const bike = new THREE.Group();
  bike.position.set(0, -0.05, 0);
  bike.scale.setScalar(0.86);
  scene.add(bike);

  const blackMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
  const creamMat = new THREE.MeshBasicMaterial({ color: 0xfffefa });
  const coralMat = new THREE.MeshBasicMaterial({ color: 0xff7e4d });
  const blueMat = new THREE.MeshBasicMaterial({ color: 0x2a6f97 });

  const makeWheel = (x: number) => {
    const wg = new THREE.Group();
    wg.position.set(x, -0.5, 0);
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.085, 12, 32), blackMat);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.04, 8, 28), creamMat);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 16), blackMat);
    hub.rotation.x = Math.PI / 2;
    wg.add(tire, rim, hub);
    for (let i = 0; i < 6; i++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.62, 0.02), blackMat);
      spoke.rotation.z = (i * Math.PI) / 6;
      wg.add(spoke);
    }
    return wg;
  };

  const wBack = makeWheel(-0.78);
  const wFront = makeWheel(0.82);
  bike.add(wBack, wFront);

  // Frame bars
  const addBar = (p1: THREE.Vector3, p2: THREE.Vector3, color: THREE.Material, rad = 0.055) => {
    const curve = new THREE.LineCurve3(p1, p2);
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 1, rad, 10, false), color);
    bike.add(mesh);
  };
  const bb = new THREE.Vector3(-0.08, -0.52, 0);
  const seatTop = new THREE.Vector3(-0.42, 0.12, 0);
  const headTop = new THREE.Vector3(0.55, 0.18, 0);
  const rear = new THREE.Vector3(-0.78, -0.5, 0);
  const front = new THREE.Vector3(0.82, -0.5, 0);
  addBar(rear, bb, blueMat);
  addBar(rear, seatTop, blueMat);
  addBar(bb, seatTop, coralMat);
  addBar(bb, headTop, coralMat);
  addBar(seatTop, headTop, blueMat);
  addBar(front, headTop, blackMat, 0.048);

  // Seat & handlebars
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.18), blackMat);
  seat.position.set(-0.48, 0.22, 0);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.56, 10), blackMat);
  bar.rotation.x = Math.PI / 2;
  bar.position.set(0.5, 0.34, 0);
  bike.add(seat, bar);

  // Headlight badge
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), new THREE.MeshBasicMaterial({ color: 0xfff5b5 }));
  lamp.position.set(0.68, 0.26, 0);
  addInkEdges(lamp, 35);
  bike.add(lamp);

  // Speed dust puffs
  const puffs = [0, 1, 2].map((i) => {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.13 + i * 0.03, 12, 10), creamMat);
    p.position.set(-1.35 - i * 0.28, -0.82, 0.05);
    bike.add(p);
    return p;
  });

  return {
    update: (t, px, py, hover) => {
      const speed = 2.6 + hover * 3.8;
      wBack.rotation.z = -t * speed;
      wFront.rotation.z = -t * speed;
      bike.position.y = -0.05 + Math.sin(t * 7) * (0.025 + hover * 0.02);
      bike.rotation.y = px * 0.52 + Math.sin(t * 0.8) * 0.08;
      bike.rotation.x = py * -0.16;
      clouds.forEach((c, idx) => {
        const span = 5.4;
        const base = ((c.position.x + span / 2 - 0.008 * (1 + idx * 0.5)) % span + span) % span - span / 2;
        c.position.x = base;
      });
      puffs.forEach((p, i) => {
        const phase = (t * (1.8 + hover) + i * 0.33) % 1;
        p.position.x = -1.2 - phase * 0.9;
        p.position.y = -0.84 + Math.sin(phase * Math.PI) * 0.2;
        p.scale.setScalar((1 - phase) * (0.8 + hover * 0.4));
      });
    },
  };
}

function buildFoldersScene(scene: THREE.Scene): { update: (t: number, px: number, py: number, hover: number) => void } {
  scene.background = new THREE.Color(0xfffefa);

  const deck = new THREE.Group();
  deck.rotation.x = 0.26;
  deck.rotation.y = -0.34;
  scene.add(deck);

  const colors = [0xffd6ec, 0xcae5f0, 0xfff5b5, 0xff7e4d];
  const folders: THREE.Group[] = [];

  colors.forEach((hex, i) => {
    const fg = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: hex });

    const body = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.85, 0.14), mat);
    addInkEdges(body, 15, 0x000000);
    fg.add(body);

    const tab = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.36, 0.14), mat);
    tab.position.set(i % 2 === 0 ? -0.78 : 0.78, 1.06, 0);
    addInkEdges(tab, 15, 0x000000);
    fg.add(tab);

    // Subtle label line on tab
    const line = new THREE.Mesh(
      new THREE.PlaneGeometry(0.56, 0.06),
      new THREE.MeshBasicMaterial({ color: 0x000000 })
    );
    line.position.set(tab.position.x, tab.position.y, 0.075);
    fg.add(line);

    fg.position.z = (i - 1.5) * 0.36;
    fg.position.y = (1.5 - i) * 0.14;
    deck.add(fg);
    folders.push(fg);
  });

  // Floating coral badge dot
  const chip = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 24), new THREE.MeshBasicMaterial({ color: 0xafaEff }));
  chip.rotation.x = Math.PI / 2;
  chip.position.set(1.55, 0.85, 0.9);
  addInkEdges(chip, 30, 0x000000);
  deck.add(chip);

  return {
    update: (t, px, py, hover) => {
      deck.rotation.y = -0.34 + px * 0.55 + Math.sin(t * 0.7) * 0.1;
      deck.rotation.x = 0.26 + py * 0.25 + Math.cos(t * 0.6) * 0.04;
      const spread = 0.36 + hover * 0.32;
      folders.forEach((fg, i) => {
        fg.position.z = (i - 1.5) * spread;
        fg.position.y = (1.5 - i) * (0.14 + hover * 0.08) + Math.sin(t * 1.4 + i * 0.7) * 0.045;
      });
      chip.position.y = 0.85 + Math.sin(t * 2.1) * 0.12;
      chip.rotation.z = t * 0.6;
    },
  };
}

function buildOrbScene(scene: THREE.Scene): { update: (t: number, px: number, py: number, hover: number) => void } {
  scene.background = new THREE.Color(0xf5f5f5);

  const root = new THREE.Group();
  scene.add(root);

  // Subtle cream grid backing
  const grid = new THREE.GridHelper(6, 14, 0xd9d8d2, 0xe8e7e1);
  grid.rotation.x = Math.PI / 2;
  grid.position.z = -1.6;
  scene.add(grid);

  // Dotted halftone sphere using Fibonacci points
  const count = 420;
  const pts: number[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const theta = golden * i;
    pts.push(Math.cos(theta) * radius * 1.15, y * 1.15, Math.sin(theta) * radius * 1.15);
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const points = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({ color: 0x000000, size: 0.095 })
  );
  root.add(points);

  // Sweeping orbital rings
  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(1.55, 0.025, 8, 64),
    new THREE.MeshBasicMaterial({ color: 0x000000 })
  );
  ring1.rotation.x = 1.15;
  ring1.rotation.y = 0.4;
  root.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(1.78, 0.018, 8, 64),
    new THREE.MeshBasicMaterial({ color: 0x6b6b6b })
  );
  ring2.rotation.x = -0.8;
  ring2.rotation.z = 0.5;
  root.add(ring2);

  // Signature coral-orange satellite dot
  const dot = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 18, 14),
    new THREE.MeshBasicMaterial({ color: 0xff7e4d })
  );
  addInkEdges(dot, 35, 0x000000);
  root.add(dot);

  return {
    update: (t, px, py, hover) => {
      const rate = 0.38 + hover * 0.45;
      points.rotation.y = t * rate + px * 0.8;
      points.rotation.x = Math.sin(t * 0.4) * 0.15 + py * 0.4;
      ring1.rotation.z = t * 0.4;
      ring2.rotation.y = -t * 0.25;
      dot.position.set(
        Math.cos(t * 1.15) * 1.55,
        Math.sin(t * 1.15) * 0.62,
        Math.sin(t * 1.15) * 1.4
      );
    },
  };
}

function buildToyScene(scene: THREE.Scene): { update: (t: number, px: number, py: number, hover: number) => void } {
  scene.background = new THREE.Color(0xcae5f0);

  // Soft studio lights for clay feel
  const hemi = new THREE.HemisphereLight(0xfffefa, 0x90a8b8, 1.35);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffffff, 1.15);
  key.position.set(2.5, 4, 3);
  scene.add(key);

  const buddy = new THREE.Group();
  buddy.position.set(-0.15, -0.25, 0);
  scene.add(buddy);

  const lilacMat = new THREE.MeshToonMaterial({ color: 0xafaEff });
  const yellowMat = new THREE.MeshToonMaterial({ color: 0xfff5b5 });
  const coralMat = new THREE.MeshToonMaterial({ color: 0xff7e4d });
  const inkMat = new THREE.MeshBasicMaterial({ color: 0x000000 });

  // Torso cube
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.05, 0.9), yellowMat);
  body.position.y = -0.1;
  addInkEdges(body, 20, 0x000000);
  buddy.add(body);

  // Head sphere
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.58, 24, 18), lilacMat);
  head.position.y = 0.88;
  buddy.add(head);

  // Minimal dot eyes
  const eyeGeo = new THREE.SphereGeometry(0.065, 12, 10);
  const eL = new THREE.Mesh(eyeGeo, inkMat);
  eL.position.set(-0.18, 0.92, 0.52);
  const eR = new THREE.Mesh(eyeGeo, inkMat);
  eR.position.set(0.18, 0.92, 0.52);
  buddy.add(eL, eR);

  // Coral shoes
  [-0.32, 0.32].forEach((fx) => {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.52), coralMat);
    foot.position.set(fx, -0.78, 0.14);
    addInkEdges(foot, 20, 0x000000);
    buddy.add(foot);
  });

  // Floating geometric satellite cube
  const mini = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.38, 0.38),
    new THREE.MeshToonMaterial({ color: 0xfffefa })
  );
  mini.position.set(1.02, 0.58, 0.2);
  addInkEdges(mini, 15, 0x000000);
  scene.add(mini);

  return {
    update: (t, px, py, hover) => {
      buddy.rotation.y = px * 0.65 + Math.sin(t * 0.8) * 0.16;
      buddy.rotation.x = py * 0.2;
      buddy.position.y = -0.25 + Math.abs(Math.sin(t * (1.8 + hover * 1.4))) * (0.08 + hover * 0.08);
      mini.rotation.x = t * 0.8;
      mini.rotation.y = t * 1.1;
      mini.position.y = 0.58 + Math.sin(t * 2.2) * 0.18;
    },
  };
}

export function initThreeArchiveLabs(): LabHandle[] {
  const hosts = document.querySelectorAll<HTMLElement>('[data-three-scene]');
  const handles: LabHandle[] = [];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  hosts.forEach((host) => {
    if (host.dataset.threeInit === '1') return;
    host.dataset.threeInit = '1';
    const kind = host.dataset.threeScene as SceneKind;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
    } catch {
      return;
    }

    const w = host.clientWidth || 400;
    const h = host.clientHeight || 400;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    host.appendChild(renderer.domElement);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 40);
    camera.position.set(0, 0.15, kind === 'folders' ? 5.8 : kind === 'cycle' ? 5.4 : 4.7);

    const builder =
      kind === 'cycle'
        ? buildCycleScene
        : kind === 'folders'
          ? buildFoldersScene
          : kind === 'toy'
            ? buildToyScene
            : buildOrbScene;

    const { update } = builder(scene);

    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;
    let hover = 0;
    let thover = 0;
    let visible = true;
    let dead = false;
    let raf = 0;
    const start = performance.now();

    host.addEventListener('pointerenter', () => {
      thover = 1;
    });
    host.addEventListener('pointerleave', () => {
      thover = 0;
      tx = 0;
      ty = 0;
    });
    host.addEventListener('pointermove', (e) => {
      const r = host.getBoundingClientRect();
      tx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
      ty = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
    });

    const ro = new ResizeObserver(() => {
      const nw = host.clientWidth || 400;
      const nh = host.clientHeight || 400;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(host);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(host);

    const frame = (now: number) => {
      if (dead || !document.body.contains(host)) {
        dead = true;
        ro.disconnect();
        io.disconnect();
        renderer.dispose();
        return;
      }
      if (visible) {
        px += (tx - px) * 0.08;
        py += (ty - py) * 0.08;
        hover += (thover - hover) * 0.08;
        const t = reduced ? 0 : (now - start) / 1000;
        update(t, px, py, hover);
        renderer.render(scene, camera);
      }
      if (!reduced) {
        raf = requestAnimationFrame(frame);
      }
    };

    update(0, 0, 0, 0);
    renderer.render(scene, camera);
    if (!reduced) {
      raf = requestAnimationFrame(frame);
    }

    const dispose = () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      renderer.dispose();
    };
    handles.push({ dispose });
  });

  if (handles.length) {
    document.addEventListener(
      'astro:before-swap',
      () => {
        handles.forEach((h) => h.dispose());
      },
      { once: true }
    );
  }
  return handles;
}
