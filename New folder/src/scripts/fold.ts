import { playPaperRustle, playPop } from './sound';

/**
 * Interactive real-time corner-peel & paper-fold geometry engine.
 * Works with crisp live DOM typography (selectable, high-DPI, zero canvas blur)
 * by clipping the front sheet and reflecting a folded triangle flap along the
 * perpendicular bisector between the dragged point and its home corner.
 */

type Corner = 'tl' | 'tr' | 'br' | 'bl';
type Point = [number, number];

function clipPolygon(poly: Point[], nx: number, ny: number, c: number, keepPositive: boolean): Point[] {
  const out: Point[] = [];
  if (!poly.length) return out;
  const dist = (p: Point) => (p[0] * nx + p[1] * ny - c) * (keepPositive ? 1 : -1);

  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const da = dist(a);
    const db = dist(b);
    if (da >= 0) out.push(a);
    if ((da >= 0 && db < 0) || (da < 0 && db >= 0)) {
      const t = da / (da - db);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}

function toClipPath(poly: Point[], w: number, h: number): string {
  if (poly.length < 3) return 'polygon(0 0, 0 0, 0 0)';
  const pts = poly.map(([x, y]) => `${((x / w) * 100).toFixed(2)}% ${((y / h) * 100).toFixed(2)}%`);
  return `polygon(${pts.join(', ')})`;
}

function cornerPoint(corner: Corner, w: number, h: number): Point {
  if (corner === 'tl') return [0, 0];
  if (corner === 'tr') return [w, 0];
  if (corner === 'br') return [w, h];
  return [0, h];
}

function mirrorMatrix(mx: number, my: number, ux: number, uy: number): string {
  // Reflect across line through (mx, my) with unit normal (ux, uy)
  const a = 1 - 2 * ux * ux;
  const b = -2 * ux * uy;
  const d = 1 - 2 * uy * uy;
  const k = 2 * (mx * ux + my * uy);
  const e = k * ux;
  const f = k * uy;
  return `matrix(${a.toFixed(4)}, ${b.toFixed(4)}, ${b.toFixed(4)}, ${d.toFixed(4)}, ${e.toFixed(2)}, ${f.toFixed(2)})`;
}

export function initFoldables(): void {
  document.querySelectorAll<HTMLElement>('[data-foldable], [data-receipt]').forEach((root) => {
    if (root.dataset.foldReady === '1') return;
    root.dataset.foldReady = '1';

    const paper = root.querySelector<HTMLElement>('[data-receipt-paper]');
    if (!paper) return;

    const isReceipt = root.hasAttribute('data-receipt');
    const isIndexNote = root.hasAttribute('data-index-note');
    const radius = isReceipt ? 0 : 6;
    const baseTiltDeg = Number(root.dataset.tilt || '0');
    const backColor = isReceipt ? '#fffefa' : '#ecebe6';
    const edgeStroke = isReceipt ? 0.8 : 1;

    // Build front + flap mirror layers
    const frontPiece = document.createElement('div');
    frontPiece.className = 'fold-piece is-front';
    const frontCut = document.createElement('div');
    frontCut.className = 'fold-cut';
    const frontClone = paper.cloneNode(true) as HTMLElement;
    frontClone.className = 'fold-paper';
    frontClone.removeAttribute('data-receipt-paper');
    frontCut.appendChild(frontClone);
    frontPiece.appendChild(frontCut);

    const backPiece = document.createElement('div');
    backPiece.className = 'fold-piece is-back';
    const backCut = document.createElement('div');
    backCut.className = 'fold-cut';
    const backFill = document.createElement('div');
    backFill.className = 'fold-back';
    backFill.style.background = backColor;
    backCut.appendChild(backFill);
    backPiece.appendChild(backCut);

    const edgeSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    edgeSvg.setAttribute('class', 'fold-edge');
    edgeSvg.setAttribute('aria-hidden', 'true');
    const edgePoly = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    edgePoly.setAttribute('fill', 'none');
    edgePoly.setAttribute('stroke', '#000');
    edgePoly.setAttribute('stroke-width', String(edgeStroke));
    edgePoly.setAttribute('stroke-linejoin', 'round');
    edgeSvg.appendChild(edgePoly);

    // Subtle crease shadow behind the lifted flap
    const shadeSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    shadeSvg.setAttribute('class', 'fold-shade');
    shadeSvg.setAttribute('aria-hidden', 'true');
    const shadePoly = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    shadePoly.setAttribute('fill', 'rgba(0,0,0,0.14)');
    shadeSvg.appendChild(shadePoly);

    // Put layers above .under (if any) and before corner buttons
    const firstCorner = root.querySelector('.corner');
    root.insertBefore(frontPiece, firstCorner);
    root.insertBefore(shadeSvg, firstCorner);
    root.insertBefore(backPiece, firstCorner);
    root.insertBefore(edgeSvg, firstCorner);

    root.classList.add('is-foldable');

    // Unhide keyboard corner buttons
    root.querySelectorAll<HTMLButtonElement>('[data-receipt-corner]').forEach((b) => {
      b.hidden = false;
    });

    let activeCorner: Corner | null = null;
    let pointerId: number | null = null;
    let curX = 0;
    let curY = 0;
    let raf = 0;
    let springActive = false;
    let targetX = 0;
    let targetY = 0;
    let velX = 0;
    let velY = 0;
    let soundCooldown = 0;

    const getSize = () => ({
      w: root.offsetWidth || 156,
      h: root.offsetHeight || 44,
    });

    const resetFlat = () => {
      const { w, h } = getSize();
      edgeSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      shadeSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      frontCut.style.clipPath = 'none';
      backCut.style.clipPath = 'none';
      backPiece.style.display = 'none';
      edgePoly.setAttribute('points', '');
      shadePoly.setAttribute('points', '');
      shadeSvg.style.opacity = '0';
      if (isIndexNote) {
        const under = root.querySelector<HTMLElement>('.under');
        if (under) under.style.opacity = '0';
      }
    };

    const renderFold = (corner: Corner, px: number, py: number) => {
      const { w, h } = getSize();
      const home = cornerPoint(corner, w, h);
      const dx = px - home[0];
      const dy = py - home[1];
      const len = Math.hypot(dx, dy);

      if (len < 2) {
        resetFlat();
        return;
      }

      if (isIndexNote) {
        const under = root.querySelector<HTMLElement>('.under');
        if (under) under.style.opacity = '1';
      }

      const ux = dx / len;
      const uy = dy / len;
      // Midpoint between dragged tip and original corner
      const mx = (home[0] + px) / 2;
      const my = (home[1] + py) / 2;
      const c = mx * ux + my * uy;

      const rect: Point[] = [
        [0, 0],
        [w, 0],
        [w, h],
        [0, h],
      ];

      // Side of the fold crease kept flat vs folded
      const homeSide = home[0] * ux + home[1] * uy - c;
      const keepPosForFront = homeSide < 0;

      const frontPoly = clipPolygon(rect, ux, uy, c, keepPosForFront);
      const flapPoly = clipPolygon(rect, ux, uy, c, !keepPosForFront);

      frontCut.style.clipPath = toClipPath(frontPoly, w, h);
      backPiece.style.display = flapPoly.length >= 3 ? 'block' : 'none';
      backCut.style.clipPath = toClipPath(flapPoly, w, h);
      backPiece.style.transform = mirrorMatrix(mx, my, ux, uy);

      edgeSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      shadeSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      const pts = flapPoly
        .map(([x, y]) => {
          // Reflect points for visible flap outline
          const dot = (x - mx) * ux + (y - my) * uy;
          return `${(x - 2 * dot * ux).toFixed(1)},${(y - 2 * dot * uy).toFixed(1)}`;
        })
        .join(' ');
      edgePoly.setAttribute('points', pts);
      shadePoly.setAttribute('points', pts);
      shadeSvg.style.transform = `translate(${(ux * 3).toFixed(1)}px, ${(uy * 4 + 2).toFixed(1)}px)`;
      shadeSvg.style.opacity = String(Math.min(0.85, len / (Math.min(w, h) * 0.7)));
      if (radius > 0) {
        edgeSvg.style.borderRadius = `${radius}px`;
      }
    };

    const pickCorner = (lx: number, ly: number, w: number, h: number): Corner => {
      const right = lx > w / 2;
      const bottom = ly > h / 2;
      if (!right && !bottom) return 'tl';
      if (right && !bottom) return 'tr';
      if (right && bottom) return 'br';
      return 'bl';
    };

    const localCoords = (clientX: number, clientY: number): Point => {
      const rect = root.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const rad = (-baseTiltDeg * Math.PI) / 180;
      const rx = clientX - cx;
      const ry = clientY - cy;
      const ux = rx * Math.cos(rad) - ry * Math.sin(rad);
      const uy = rx * Math.sin(rad) + ry * Math.cos(rad);
      const { w, h } = getSize();
      return [ux + w / 2, uy + h / 2];
    };

    const stepSpring = () => {
      if (!springActive || !activeCorner) return;
      const k = 0.2;
      const damp = 0.72;
      velX = (velX + (targetX - curX) * k) * damp;
      velY = (velY + (targetY - curY) * k) * damp;
      curX += velX;
      curY += velY;
      renderFold(activeCorner, curX, curY);

      if (Math.hypot(targetX - curX, targetY - curY) < 0.8 && Math.hypot(velX, velY) < 0.4) {
        springActive = false;
        const { w, h } = getSize();
        const home = cornerPoint(activeCorner, w, h);
        if (Math.hypot(targetX - home[0], targetY - home[1]) < 1) {
          resetFlat();
          activeCorner = null;
        }
        return;
      }
      raf = requestAnimationFrame(stepSpring);
    };

    const animateTo = (corner: Corner, x: number, y: number) => {
      activeCorner = corner;
      targetX = x;
      targetY = y;
      springActive = true;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(stepSpring);
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const target = e.target as HTMLElement;
      if (target.closest('a')) return;
      e.preventDefault();
      springActive = false;
      cancelAnimationFrame(raf);
      const { w, h } = getSize();
      const [lx, ly] = localCoords(e.clientX, e.clientY);
      activeCorner = pickCorner(lx, ly, w, h);
      curX = lx;
      curY = ly;
      pointerId = e.pointerId;
      root.setPointerCapture?.(e.pointerId);
      root.classList.add('is-dragging');
      playPaperRustle(0.75);
      renderFold(activeCorner, curX, curY);
    };

    const onMove = (e: PointerEvent) => {
      if (pointerId !== e.pointerId || !activeCorner) return;
      const { w, h } = getSize();
      const [lx, ly] = localCoords(e.clientX, e.clientY);
      // Clamp generously so the user can pull far enough to read underneath
      curX = Math.max(-w * 0.75, Math.min(w * 1.75, lx));
      curY = Math.max(-h * 0.85, Math.min(h * 1.85, ly));
      renderFold(activeCorner, curX, curY);
      const now = performance.now();
      if (now - soundCooldown > 180) {
        soundCooldown = now;
        playPaperRustle(0.35);
      }
    };

    const onUp = (e: PointerEvent) => {
      if (pointerId !== e.pointerId || !activeCorner) return;
      pointerId = null;
      root.classList.remove('is-dragging');
      const { w, h } = getSize();
      const home = cornerPoint(activeCorner, w, h);
      playPop();
      animateTo(activeCorner, home[0], home[1]);
    };

    root.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    // Keyboard-accessible corner toggles
    root.querySelectorAll<HTMLButtonElement>('[data-receipt-corner]').forEach((btn) => {
      let toggled = false;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const c = btn.dataset.receiptCorner as Corner;
        const { w, h } = getSize();
        const home = cornerPoint(c, w, h);
        toggled = !toggled;
        playPaperRustle(0.65);
        if (toggled) {
          const inset = Math.min(w, h) * 0.55;
          const tx = home[0] === 0 ? inset : w - inset;
          const ty = home[1] === 0 ? inset : h - inset;
          curX = home[0];
          curY = home[1];
          animateTo(c, tx, ty);
        } else {
          animateTo(c, home[0], home[1]);
        }
      });
    });

    // Subtle default dog-ear on the Contact receipt after print feed settles
    resetFlat();
    if (isReceipt) {
      const prefoldTimer = window.setTimeout(() => {
        if (!activeCorner) {
          const { w, h } = getSize();
          curX = 0;
          curY = h;
          animateTo('bl', w * 0.16, h * 0.90);
        }
      }, 900);
      root.addEventListener('pointerdown', () => window.clearTimeout(prefoldTimer), { once: true });
    }
  });
}
