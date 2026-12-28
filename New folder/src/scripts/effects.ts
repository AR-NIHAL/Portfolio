import { playCardTick, playPaperRustle, playTabClick } from './sound';

const REDUCED = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+-*#%';

/** Animated revolving globe favicon in the browser tab */
let faviconTimer: number | undefined;
export function initAnimatedFavicon(): void {
  if (typeof window === 'undefined' || faviconTimer !== undefined) return;
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const frames = [0, 6, 12, 18, 24].map((offset) => {
    const cx = 13.07;
    const cy = 10.56;
    const rx = 12.5;
    const ry = 9.99;
    const mer = Array.from({ length: 7 }, (_, idx) => {
      const deg = offset + (idx - 3) * 30;
      if (Math.abs(deg) >= 60) return '';
      if (deg === 0) return `<path d="M${cx} ${cy - ry}V${cy + ry}"/>`;
      const a = rx * Math.abs(Math.sin((deg * Math.PI) / 180));
      const rad = ((ry * ry + a * a) / (2 * a)).toFixed(2);
      return `<path d="M${cx} ${cy - ry}A${rad} ${rad} 0 0 ${deg > 0 ? 1 : 0} ${cx} ${cy + ry}"/>`;
    }).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -3.5 37.86 37.86" fill="none"><ellipse cx="18.93" cy="15.42" rx="18.5" ry="15" fill="#ffd6ec" stroke="#000" stroke-width="1.2"/><g transform="translate(18.93 15.42) scale(1.16) translate(-13.11 -10.56)" stroke="#000" stroke-width="1.15"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/><path d="M0.57 ${cy}H25.57M3.13 4.5Q13.07 8.2 23 4.5M3.13 16.62Q13.07 12.92 23 16.62"/>${mer}</g></svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  });

  let idx = 0;
  const setIcon = (href: string) => {
    document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]').forEach((l) => {
      if (l.type === 'image/svg+xml') l.href = href;
    });
  };
  const start = () => {
    if (faviconTimer !== undefined || mq.matches) return;
    faviconTimer = window.setInterval(() => {
      setIcon(frames[idx]);
      idx = (idx + 1) % frames.length;
    }, 1000 / 10);
  };
  const stop = () => {
    if (faviconTimer !== undefined) {
      window.clearInterval(faviconTimer);
      faviconTimer = undefined;
    }
    setIcon('/favicon.svg');
  };
  mq.addEventListener('change', () => (mq.matches ? stop() : start()));
  start();
}

/** Tactile glyph scramble on headings & display labels */
export function initScramble(): void {
  document.querySelectorAll<HTMLElement>('[data-scramble]').forEach((el) => {
    if (el.dataset.scrambleInit === '1') return;
    el.dataset.scrambleInit = '1';
    const original = el.textContent ?? '';

    const run = () => {
      if (REDUCED()) return;
      let frame = 0;
      const total = Math.max(12, original.length * 1.6);
      const tick = () => {
        frame++;
        const next = original
          .split('')
          .map((ch, i) => {
            if (ch === ' ' || ch === '\n') return ch;
            const threshold = (i / Math.max(1, original.length)) * total;
            if (frame >= threshold + 3) return ch;
            if (frame >= threshold - 2) {
              return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
            }
            return ch;
          })
          .join('');
        el.textContent = next;
        if (frame < total + 5) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = original;
        }
      };
      requestAnimationFrame(tick);
    };

    run();
    el.addEventListener('mouseenter', () => {
      playCardTick();
      run();
    });
  });
}

/** Typewriter reveal for masthead tagline */
export function initTypewriter(): void {
  document.querySelectorAll<HTMLElement>('[data-typewriter]').forEach((el) => {
    if (el.dataset.twInit === '1') return;
    el.dataset.twInit = '1';
    if (REDUCED()) return;

    // Walk DOM nodes so framework-scoped attributes like <br data-astro-cid-...> never leak
    const segments: string[] = [];
    let current = '';
    el.childNodes.forEach((node) => {
      if (node.nodeName === 'BR') {
        segments.push(current);
        current = '';
      } else {
        current += node.textContent ?? '';
      }
    });
    segments.push(current);

    el.textContent = '';
    const chars: HTMLSpanElement[] = [];

    segments.forEach((line, lineIdx) => {
      if (lineIdx > 0) el.appendChild(document.createElement('br'));
      for (const ch of line.trim()) {
        const span = document.createElement('span');
        span.className = 'tw-char';
        span.textContent = ch;
        el.appendChild(span);
        chars.push(span);
      }
    });

    const cursor = document.createElement('span');
    cursor.className = 'tw-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    el.appendChild(cursor);

    let i = 0;
    const step = () => {
      if (i < chars.length) {
        chars[i].classList.add('is-typed');
        i++;
        window.setTimeout(step, 26 + Math.random() * 18);
      } else {
        cursor.classList.add('is-done');
      }
    };
    window.setTimeout(step, 180);
  });
}

/** Brush underline and yellow highlighter marker reveals */
export function initPaintReveals(): void {
  const els = document.querySelectorAll<HTMLElement>('[data-swipe-in], [data-paint-in]');
  if (!els.length) return;
  if (REDUCED()) {
    els.forEach((e) => e.classList.add('is-in'));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.05 }
  );
  els.forEach((el) => {
    el.classList.remove('is-in');
    observer.observe(el);
  });
  // Guarantee above-the-fold highlights always sweep in even inside custom scroll sheets
  window.setTimeout(() => {
    els.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) {
        el.classList.add('is-in');
      }
    });
  }, 160);
}

/** Floating coral-orange cursor grab tag */
let grabTagEl: HTMLDivElement | null = null;
let grabBound = false;
let targetX = 0;
let targetY = 0;
let currentX = 0;
let currentY = 0;

function ensureGrabTag(): HTMLDivElement {
  if (!grabTagEl || !document.body.contains(grabTagEl)) {
    grabTagEl = document.createElement('div');
    grabTagEl.className = 'grab-tag';
    grabTagEl.setAttribute('aria-hidden', 'true');
    document.body.appendChild(grabTagEl);
  }
  return grabTagEl;
}

function animateGrabTag(): void {
  if (grabTagEl) {
    currentX += (targetX - currentX) * 0.22;
    currentY += (targetY - currentY) * 0.22;
    grabTagEl.style.translate = `${Math.round(currentX + 14)}px ${Math.round(currentY + 14)}px`;
  }
  requestAnimationFrame(animateGrabTag);
}

export function initGrabTags(): void {
  if (typeof window === 'undefined' || window.matchMedia('(pointer: coarse)').matches) return;
  const tag = ensureGrabTag();
  if (!grabBound) {
    grabBound = true;
    window.addEventListener(
      'pointermove',
      (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        const hit = (e.target as HTMLElement | null)?.closest<HTMLElement>(
          '[data-cursor-tag], [data-grab-label]'
        );
        const t = ensureGrabTag();
        if (hit) {
          const label = hit.dataset.cursorTag || hit.dataset.grabLabel || '';
          if (label) {
            t.textContent = label;
            t.classList.toggle('title-tag', hit.hasAttribute('data-cursor-tag'));
            t.classList.add('is-shown');
            return;
          }
        }
        t.classList.remove('is-shown');
      },
      { passive: true }
    );
    document.addEventListener('pointerleave', () => ensureGrabTag().classList.remove('is-shown'));
    requestAnimationFrame(animateGrabTag);
  }
  tag.classList.remove('is-shown');
}

/** Local visit counter for the About sticker pill */
export function initVisitCounter(): void {
  const todayEls = document.querySelectorAll<HTMLElement>('[data-visits-today]');
  const weekEls = document.querySelectorAll<HTMLElement>('[data-visits-week]');
  if (!todayEls.length && !weekEls.length) return;

  const key = 'studio-folder-visits-v1';
  const now = new Date();
  const dayKey = now.toISOString().slice(0, 10);
  const weekKey = `${now.getUTCFullYear()}-W${Math.ceil((now.getUTCDate() + 6) / 7)}`;

  let data = { dayKey, weekKey, today: 14, week: 86 };
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      data = {
        dayKey,
        weekKey,
        today: parsed.dayKey === dayKey ? parsed.today : 1,
        week: parsed.weekKey === weekKey ? parsed.week : 1,
      };
    }
    if (!sessionStorage.getItem('studio-visit-counted')) {
      sessionStorage.setItem('studio-visit-counted', '1');
      data.today += 1;
      data.week += 1;
    }
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Graceful fallback when storage is disabled
  }

  const fmt = (n: number) => (n < 1000 ? String(n) : `${(n / 1000).toFixed(1)}k`);
  todayEls.forEach((el) => {
    el.textContent = fmt(data.today);
    el.dataset.len = String(el.textContent.length);
  });
  weekEls.forEach((el) => {
    el.textContent = fmt(data.week);
    el.dataset.len = String(el.textContent.length);
  });
}

/** Click & hover foley binding for folder tabs and links */
export function initFolderFoley(): void {
  document.querySelectorAll<HTMLElement>('[data-folder-tab], .tab, .home-pill').forEach((el, idx) => {
    if (el.dataset.foleyInit === '1') return;
    el.dataset.foleyInit = '1';
    el.addEventListener('pointerenter', () => playPaperRustle(0.35));
    el.addEventListener('click', () => playTabClick(idx % 4));
  });
}

/** Work card hover flick-frame flipbook */
export function initWorkCardFlick(): void {
  document.querySelectorAll<HTMLAnchorElement>('[data-work-card]').forEach((card) => {
    if (card.dataset.flickInit === '1') return;
    card.dataset.flickInit = '1';
    const tpl = card.querySelector<HTMLTemplateElement>('template[data-flick-frames]');
    if (!tpl) return;

    let frames: HTMLImageElement[] = [];
    let timer: number | undefined;
    let idx = -1;

    const ensureFrames = () => {
      if (frames.length) return;
      const frag = tpl.content.cloneNode(true) as DocumentFragment;
      frag.querySelectorAll('img').forEach((img) => {
        img.loading = 'eager';
        card.appendChild(img);
        frames.push(img);
      });
    };

    const stop = () => {
      if (timer !== undefined) {
        window.clearInterval(timer);
        timer = undefined;
      }
      frames.forEach((f) => f.classList.remove('is-on'));
      idx = -1;
    };

    card.addEventListener('pointerenter', () => {
      if (REDUCED()) return;
      ensureFrames();
      if (!frames.length) return;
      playPaperRustle(0.45);
      timer = window.setInterval(() => {
        frames.forEach((f) => f.classList.remove('is-on'));
        idx = (idx + 1) % (frames.length + 1);
        if (idx < frames.length) {
          frames[idx].classList.add('is-on');
          playCardTick();
        }
      }, 360);
    });
    card.addEventListener('pointerleave', stop);
    card.addEventListener('blur', stop);
  });
}
