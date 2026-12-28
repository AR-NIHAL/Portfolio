/**
 * Zero-dependency Web Audio API procedural foley engine.
 * Muted by default until the visitor flips the spiky Sound toggle.
 */

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let muted = true;

function ensureContext(): AudioContext | null {
  if (typeof window === 'undefined' || muted) return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  if (!noiseBuffer && audioCtx) {
    const sampleRate = audioCtx.sampleRate;
    const len = sampleRate * 0.4;
    noiseBuffer = audioCtx.createBuffer(1, len, sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }
  return audioCtx;
}

export function setSoundMuted(nextMuted: boolean): void {
  muted = nextMuted;
  if (!muted) {
    ensureContext();
    playToggleOn();
  }
}

export function isSoundMuted(): boolean {
  return muted;
}

function playToggleOn(): void {
  const ctx = ensureContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);
  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.11);
}

export function playTabClick(pitchOffset = 0): void {
  const ctx = ensureContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(240 + pitchOffset * 35, now);
  osc.frequency.exponentialRampToValueAtTime(95, now + 0.045);
  gain.gain.setValueAtTime(0.075, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.055);
}

export function playPaperRustle(intensity = 0.5): void {
  const ctx = ensureContext();
  if (!ctx || !noiseBuffer) return;
  const now = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1600 + Math.random() * 800, now);
  filter.Q.setValueAtTime(1.4, now);

  const gain = ctx.createGain();
  const vol = Math.min(0.08, 0.025 + intensity * 0.045);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(vol, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(now, Math.random() * 0.15, 0.16);
}

export function playCardTick(): void {
  const ctx = ensureContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(920 + Math.random() * 140, now);
  osc.frequency.exponentialRampToValueAtTime(420, now + 0.022);
  gain.gain.setValueAtTime(0.016, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.03);
}

export function playShutter(): void {
  const ctx = ensureContext();
  if (!ctx || !noiseBuffer) return;
  const now = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(1900, now);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.055, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(now, 0, 0.06);
}

export function playPop(): void {
  const ctx = ensureContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(340, now);
  osc.frequency.exponentialRampToValueAtTime(640, now + 0.06);
  gain.gain.setValueAtTime(0.06, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.075);
}

export function bindSoundToggle(): void {
  const apply = () => {
    document.documentElement.dataset.sound = muted ? 'off' : 'on';
    document.querySelectorAll<HTMLButtonElement>('[data-sound-toggle]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(!muted));
    });
  };
  apply();
  document.querySelectorAll<HTMLButtonElement>('[data-sound-toggle]').forEach((btn) => {
    if (btn.dataset.soundReady === '1') return;
    btn.dataset.soundReady = '1';
    btn.addEventListener('click', () => {
      setSoundMuted(!muted);
      apply();
      document.dispatchEvent(new CustomEvent('sound-change', { detail: { off: muted } }));
    });
  });
}
