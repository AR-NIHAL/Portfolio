import { playPop } from './sound';

/**
 * Snappy Canvas 2D curling sticker-pile preloader.
 * Runs only once per browser session on initial load, finishes quickly (~1.1s),
 * and skips cleanly under prefers-reduced-motion.
 */
export function initLoader(): void {
  const loader = document.querySelector<HTMLElement>('[data-loader]');
  const canvas = document.querySelector<HTMLCanvasElement>('[data-loader-pile]');
  if (!loader || !canvas) return;

  const seenKey = 'studio-loader-shown-v1';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let alreadySeen = false;
  try {
    alreadySeen = sessionStorage.getItem(seenKey) === '1';
  } catch {
    alreadySeen = false;
  }

  if (alreadySeen || reduced) {
    loader.classList.add('is-done');
    loader.remove();
    return;
  }

  try {
    sessionStorage.setItem(seenKey, '1');
  } catch {
    // ignore storage failures
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    loader.remove();
    return;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  const w = Math.round(rect.width || window.innerWidth);
  const h = Math.round(rect.height || window.innerHeight);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  ctx.scale(dpr, dpr);

  const palette = ['#ff7e4d', '#fff5b5', '#cae5f0', '#ffd6ec', '#afaEff', '#b8ff6b'];
  const stickers = [
    { x: w / 2 - 42, y: h / 2 - 22, r: -0.22, kind: 'globe', color: '#ffd6ec', delay: 0 },
    { x: w / 2 + 46, y: h / 2 - 14, r: 0.18, kind: 'burst', color: '#afaEff', delay: 140 },
    { x: w / 2 - 14, y: h / 2 + 26, r: -0.09, kind: 'pill', color: '#fff5b5', delay: 280 },
    { x: w / 2 + 12, y: h / 2 - 36, r: 0.12, kind: 'stamp', color: '#ff7e4d', delay: 420 },
    { x: w / 2, y: h / 2 + 4, r: -0.04, kind: 'badge', color: '#cae5f0', delay: 560 },
  ];

  const drawSticker = (s: (typeof stickers)[number], t: number) => {
    const p = Math.min(1, Math.max(0, (t - s.delay) / 220));
    if (p <= 0) return;
    const ease = 1 - Math.pow(1 - p, 3);
    const scale = 0.6 + 0.4 * ease;

    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.r);
    ctx.scale(scale, scale);

    // Subtle lift shadow
    ctx.shadowColor = 'rgba(0,0,0,0.14)';
    ctx.shadowBlur = 10 * (1 - ease * 0.5);
    ctx.shadowOffsetY = 6 * (1 - ease * 0.5);

    ctx.fillStyle = s.color;
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;

    if (s.kind === 'globe') {
      ctx.beginPath();
      ctx.ellipse(0, 0, 52, 42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowColor = 'transparent';
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 42, 0, 0, Math.PI * 2);
      ctx.moveTo(-52, 0);
      ctx.lineTo(52, 0);
      ctx.stroke();
    } else if (s.kind === 'burst') {
      ctx.beginPath();
      const spikes = 12;
      for (let i = 0; i < spikes * 2; i++) {
        const ang = (i * Math.PI) / spikes;
        const rad = i % 2 === 0 ? 48 : 34;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (s.kind === 'pill') {
      ctx.beginPath();
      ctx.roundRect(-62, -24, 124, 48, 24);
      ctx.fill();
      ctx.stroke();
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = '#000';
      ctx.font = '600 13px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('VER . 02', 0, 1);
    } else if (s.kind === 'stamp') {
      ctx.beginPath();
      ctx.roundRect(-48, -32, 96, 64, 4);
      ctx.fill();
      ctx.stroke();
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = '#000';
      ctx.font = '600 11px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('2027', 0, 0);
    } else {
      ctx.beginPath();
      ctx.roundRect(-68, -26, 136, 52, 8);
      ctx.fill();
      ctx.stroke();
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = '#000';
      ctx.font = '700 12px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('INDEX READY', 0, 1);
    }

    // Peel sheen stripe during settle
    if (p < 1) {
      ctx.fillStyle = palette[0] === s.color ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.35)';
      ctx.fillRect(-50 + ease * 80, -50, 18, 100);
    }
    ctx.restore();
  };

  const start = performance.now();
  let raf = 0;
  let closed = false;

  const finish = () => {
    if (closed) return;
    closed = true;
    cancelAnimationFrame(raf);
    playPop();
    loader.classList.add('is-done');
    window.setTimeout(() => loader.remove(), 460);
  };

  // Hard fallback timer so headless/throttled tabs never stick on the loader
  const fallbackTimer = window.setTimeout(finish, 1200);

  const frame = (now: number) => {
    if (closed) return;
    const elapsed = now - start;
    ctx.clearRect(0, 0, w, h);
    stickers.forEach((s) => drawSticker(s, elapsed));

    if (elapsed < 860) {
      raf = requestAnimationFrame(frame);
    } else {
      window.clearTimeout(fallbackTimer);
      finish();
    }
  };
  raf = requestAnimationFrame(frame);

  window.addEventListener(
    'pagehide',
    () => {
      closed = true;
      window.clearTimeout(fallbackTimer);
      cancelAnimationFrame(raf);
      loader.remove();
    },
    { once: true }
  );
}
