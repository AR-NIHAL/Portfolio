import { useEffect, useRef, useState } from 'react'
import './extras.css'

// Eight-bar miniatures in MIDI note numbers. Each step lasts half a beat.
const playlist = [
  {
    name: 'Night bus',
    bpm: 96,
    root: 45,
    chords: [0, -4, 3, -2],
    melody: [7, 12, 15, 19, 14, 0, 10, 7, 3, 0, 7, 15, 10, 7, 0, 5],
  },
  {
    name: 'Jump drive',
    bpm: 128,
    root: 50,
    chords: [0, 5, 3, 7],
    melody: [12, 0, 16, 19, 7, 9, 7, 0, 4, 7, 11, 0, 16, 0, 14, 9],
  },
  {
    name: 'Sleep mode',
    bpm: 80,
    root: 43,
    chords: [0, 5, -2, 3],
    melody: [19, 0, 0, 15, 17, 0, 10, 0, 7, 0, 14, 0, 12, 0, 7, 0],
  },
]
const duration = (index: number) => (64 * 30) / playlist[index].bpm
const stamp = (s: number) =>
  String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0')

function renderSong(ctx: AudioContext, index: number) {
  const rate = 22050
  const song = playlist[index]
  const buffer = ctx.createBuffer(1, Math.ceil(duration(index) * rate), rate)
  const samples = buffer.getChannelData(0)
  const step = 30 / song.bpm
  let noise = 1
  for (let n = 0; n < 64; n++) {
    const bar = Math.floor(n / 8)
    const bass = song.root + song.chords[bar % 4]
    const lead = song.melody[n % 16]
    const hz = (note: number) => 440 * 2 ** ((note - 69) / 12)
    const low = hz(bass - (n % 2 ? 0 : 12))
    const high = hz(bass + 12 + lead + (bar >= 4 && n % 3 === 0 ? 12 : 0))
    const start = Math.round(n * step * rate)
    const end = Math.round((n + 1) * step * rate)
    for (let i = start; i < end; i++) {
      const t = (i - start) / rate
      const envelope = Math.min(1, t * 200, (end - i) / 300) * Math.exp(-6 * t)
      const triangle = 4 * Math.abs(((t * low) % 1) - 0.5) - 1
      const pulse = Math.sin(Math.PI * 2 * t * high)
      const kick = n % 4 === 0 ? Math.sin(2 * Math.PI * (80 - 65 * t) * t) * Math.exp(-18 * t) : 0
      noise = (Math.imul(noise, 1664525) + 1013904223) >>> 0
      const hat = (noise / 2147483648 - 1) * Math.exp(-60 * t) * (n % 4 === 2 ? 0.12 : 0.04)
      samples[i] = envelope * (0.26 * triangle + (lead ? 0.13 * Math.tanh(pulse * 2) : 0)) + kick * 0.27 + hat
    }
  }
  return buffer
}

function createMixer() {
  const ctx = new AudioContext()
  const gain = ctx.createGain()
  const meter = ctx.createAnalyser()
  meter.fftSize = 512
  meter.smoothingTimeConstant = 0.68
  meter.connect(gain).connect(ctx.destination)
  return { ctx, gain, meter, songs: new Map<number, AudioBuffer>() }
}

export function AudioPlayer({ volume, setVolume }: { volume: number; setVolume: (v: number) => void }) {
  const mixer = useRef<ReturnType<typeof createMixer> | null>(null)
  const display = useRef<HTMLCanvasElement>(null)
  const repeat = useRef(false)
  const [loop, setLoop] = useState(false)
  const [error, setError] = useState(false)
  const [transport, setTransport] = useState({ index: 0, offset: 0, playing: false })
  const { index, playing } = transport
  const [time, setTime] = useState(0)

  function change(next: number, play = playing, offset = 0) {
    if (play) {
      try {
        const bus = mixer.current ?? createMixer()
        if (!mixer.current) bus.gain.gain.value = volume / 100
        mixer.current = bus
        setError(false)
        void bus.ctx.resume().catch(() => {
          setError(true)
          setTransport((t) => ({ ...t, playing: false }))
        })
      } catch {
        setError(true)
        return
      }
    }
    setTime(offset)
    setTransport({ index: (next + playlist.length) % playlist.length, offset, playing: play })
  }

  useEffect(
    () => () => {
      void mixer.current?.ctx.close()
      mixer.current = null
    },
    [],
  )
  useEffect(() => {
    const bus = mixer.current
    if (bus) bus.gain.gain.setTargetAtTime(volume / 100, bus.ctx.currentTime, 0.012)
  }, [volume])
  useEffect(() => {
    const bus = mixer.current
    const panel = display.current?.getContext('2d')
    panel?.clearRect(0, 0, 88, 20)
    if (!transport.playing || !bus) return
    const { ctx, meter, songs } = bus
    const source = ctx.createBufferSource()
    const i = transport.index
    const song = songs.get(i) ?? renderSong(ctx, i)
    songs.set(i, song)
    source.buffer = song
    source.connect(meter)
    source.onended = () => {
      setTime(0)
      setTransport({ index: repeat.current ? i : (i + 1) % playlist.length, offset: 0, playing: true })
    }
    const start = ctx.currentTime
    source.start(start, transport.offset)
    const frequencies = new Uint8Array(meter.frequencyBinCount)
    const timer = window.setInterval(() => {
      setTime(Math.min(duration(i), transport.offset + ctx.currentTime - start))
      if (!panel || !display.current?.clientWidth) return
      meter.getByteFrequencyData(frequencies)
      panel.clearRect(0, 0, 88, 20)
      for (let k = 0; k < 22; k++) {
        const peak = Math.max(frequencies[2 * k], frequencies[2 * k + 1])
        for (let row = 0; row < Math.floor(peak / 24); row++) {
          panel.fillStyle = row > 7 ? '#ff5344' : row > 5 ? '#ffdb27' : '#36ef67'
          panel.fillRect(4 * k, 18 - row * 2, 3, 1)
        }
      }
    }, 66)
    return () => {
      window.clearInterval(timer)
      source.onended = null
      source.stop()
      source.disconnect()
    }
  }, [transport])

  return (
    <div className="amp-ui">
      <div className="amp-main">
        <div className="amp-meter">
          <strong>{stamp(time)}</strong>
          <canvas ref={display} width="88" height="20" aria-hidden="true" />
        </div>
        <div className="amp-info">
          <div aria-live="polite">
            {error ? 'Audio unavailable' : index + 1 + '. ' + playlist[index].name}
          </div>
          <small>
            <b>{playlist[index].bpm}</b> BPM &nbsp; <b>22</b> kHz &nbsp; MONO
          </small>
          <label>
            VOL{' '}
            <input
              type="range"
              aria-label="Player volume"
              min={0}
              max={100}
              value={volume}
              onChange={(e) => setVolume(+e.target.value)}
            />
          </label>
        </div>
      </div>
      <input
        className="amp-progress"
        type="range"
        aria-label="Seek"
        min={0}
        step={0.01}
        max={duration(index)}
        value={time}
        onChange={(e) => change(index, playing, +e.target.value)}
      />
      <div className="amp-controls">
        <button aria-label="Previous track" title="Previous track" onClick={() => change(index - 1)}>
          Ⅰ◀
        </button>
        <button
          aria-label="Play"
          title="Play"
          onClick={() => {
            if (!playing) change(index, true, time)
          }}
        >
          ▶
        </button>
        <button aria-label="Pause" title="Pause" onClick={() => change(index, false, time)}>
          Ⅱ
        </button>
        <button aria-label="Stop" title="Stop" onClick={() => change(index, false)}>
          ■
        </button>
        <button aria-label="Next track" title="Next track" onClick={() => change(index + 1)}>
          ▶Ⅰ
        </button>
        <button
          aria-pressed={loop}
          onClick={() => {
            repeat.current = !loop
            setLoop(!loop)
          }}
        >
          Repeat
        </button>
      </div>
      <div className="amp-list" aria-label="Playlist">
        {playlist.map((song, i) => (
          <button key={song.name} aria-current={index === i} onClick={() => change(i, true)}>
            {i + 1}. {song.name}
            <span>{stamp(duration(i))}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export function Screensaver({ exit }: { exit: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const screen = canvas.current!
    const ctx = screen.getContext('2d')
    if (!ctx) return
    const stars = Array.from({ length: 1000 }, () => ({
      x: Math.random() - 0.5,
      y: Math.random() - 0.5,
      z: Math.random(),
    }))
    let id = 0
    let last = performance.now()
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    function render(now: number) {
      const dt = Math.min(0.08, (now - last) / 1000)
      last = now
      const w = screen.clientWidth,
        h = screen.clientHeight
      if (screen.width !== w || screen.height !== h) {
        screen.width = w
        screen.height = h
      }
      ctx!.clearRect(0, 0, w, h)
      ctx!.fillStyle = '#fff'
      for (const s of stars) {
        s.z -= dt * 0.105
        if (s.z <= 0) {
          s.z = 1
          s.x = Math.random() - 0.5
          s.y = Math.random() - 0.5
        }
        const x = w * (0.5 + s.x / s.z),
          y = h * (0.5 + s.y / s.z)
        if (x < 0 || y < 0 || x > w || y > h) continue
        const size = 1 + 2.3 * (1 - s.z)
        ctx!.globalAlpha = Math.min(1, (1 - s.z) * 1.7 + 0.1)
        ctx!.fillRect(Math.round(x), Math.round(y), size, size)
      }
      if (!reduced.matches) id = requestAnimationFrame(render)
    }
    const resize = () => {
      cancelAnimationFrame(id)
      render(performance.now())
    }
    resize()
    window.addEventListener('resize', resize)
    reduced.addEventListener('change', resize)
    return () => {
      cancelAnimationFrame(id)
      window.removeEventListener('resize', resize)
      reduced.removeEventListener('change', resize)
    }
  }, [])
  return (
    <canvas
      className="xp-stars"
      ref={canvas}
      aria-label="Starfield. Move the mouse or tap to return."
      onPointerMove={(e) => {
        if (e.movementX || e.movementY) exit()
      }}
      onClick={exit}
    />
  )
}

type Round = 'ready' | 'running' | 'paused' | 'lost' | 'won'
type Shot = { x: number; y: number; vx: number; vy: number }
function newGame() {
  return { time: 0, player: 0.5, target: 0.5, shots: [] as Shot[], fireAt: 0.5, invulnerable: 0, lives: 3 }
}
const boss = [
  '1000000000001',
  '0111111111110',
  '1101111111011',
  '1110011100111',
  '1112201022111',
  '0111111111110',
  '0011000001100',
  '0100111110010',
]
const ship = ['000010000', '000121000', '100121001', '101111101', '111111111', '110010011', '000202000']
const colors = ['#f978af', '#ffc15a', '#a699ff']

function drawSprite(
  ctx: CanvasRenderingContext2D,
  pixels: string[],
  x: number,
  y: number,
  scale: number,
  color: string,
) {
  const left = Math.round(x - (pixels[0].length * scale) / 2)
  const top = Math.round(y - (pixels.length * scale) / 2)
  pixels.forEach((line, row) => {
    for (let i = 0; i < line.length; i++) {
      if (line[i] === '0') continue
      ctx.fillStyle = line[i] === '1' ? color : '#fff'
      ctx.fillRect(left + i * scale, top + row * scale, scale, scale)
    }
  })
}

export function Arcade({ active }: { active: boolean }) {
  const screen = useRef<HTMLCanvasElement>(null)
  const state = useRef(newGame())
  const [mode, setMode] = useState<Round>('ready')
  const [stats, setStats] = useState({ lives: 3, time: 0 })
  const [best, setBest] = useState(() => Number(localStorage.getItem('bossRushXP')) || 0)

  function start() {
    if (mode !== 'paused') {
      state.current = newGame()
      setStats({ lives: 3, time: 0 })
    }
    setMode('running')
  }
  useEffect(() => {
    if (!active && mode === 'running') setMode('paused')
  }, [active, mode])

  useEffect(() => {
    const node = screen.current!
    const ctx = node.getContext('2d')
    if (!ctx) return
    const game = state.current
    const keys = new Set<string>()
    const pause = () => {
      if (mode === 'running') setMode('paused')
    }
    const key = (e: KeyboardEvent) => {
      if (!active || e.ctrlKey || e.altKey || e.metaKey) return
      if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(e.code)) {
        e.preventDefault()
        if (e.type === 'keydown') keys.add(e.code)
        else keys.delete(e.code)
      }
      if (e.type === 'keydown' && !e.repeat && (e.code === 'Space' || e.code === 'Enter')) {
        if (e.target instanceof HTMLButtonElement) return
        e.preventDefault()
        if (mode === 'running') pause()
        else start()
      }
    }
    let last = performance.now(),
      id = 0
    const draw = (now: number) => {
      const dt = mode === 'running' ? Math.min(0.06, (now - last) / 1000) : 0
      last = now
      game.time = Math.min(game.time + dt, 30)
      const t = game.time
      const level = Math.min(2, Math.floor(t / 10))
      const color = colors[level]
      const enemy = 0.5 + 0.32 * Math.sin(1.65 * t)
      const w = node.clientWidth,
        h = node.clientHeight
      if (node.width !== w || node.height !== h) {
        node.width = w
        node.height = h
      }
      const scale = Math.max(2, Math.round(Math.min(w / 136, h / 96)))
      const playerY = h - 32
      ctx.clearRect(0, 0, w, h)
      for (let i = 0; i < 85; i++) {
        ctx.fillStyle = i % 4 ? '#485675' : '#9ca9cd'
        ctx.fillRect((((i * 47.91) % 100) * w) / 100, (((i * 5.12 + t * 4) % 100) * h) / 100, 2, 2)
      }
      drawSprite(ctx, boss, enemy * w, 0.2 * h, scale + 1, color)
      const direction =
        Number(keys.has('ArrowRight') || keys.has('KeyD')) - Number(keys.has('ArrowLeft') || keys.has('KeyA'))
      const limit = (5 * scale) / Math.max(1, w)
      if (direction) game.target = game.player + direction * dt * 0.87
      game.target = Math.min(1 - limit, Math.max(limit, game.target))
      const diff = game.target - game.player
      game.player += Math.sign(diff) * Math.min(Math.abs(diff), dt * 1.7)
      if (t >= game.fireAt && dt > 0) {
        game.fireAt = t + 0.59 - level * 0.105
        const aim = Math.max(-0.35, Math.min(0.35, (game.player - enemy) * 0.45))
        const spread = level === 0 ? [0] : level === 1 ? [-0.17, 0.17] : [-0.27, 0, 0.27]
        for (const angle of spread)
          game.shots.push({ x: enemy, y: 0.24, vx: aim + angle, vy: 0.48 + level * 0.088 })
      }
      for (const shot of game.shots) {
        shot.x += shot.vx * dt
        shot.y += shot.vy * dt
        const x = Math.round(shot.x * w),
          y = Math.round(shot.y * h)
        ctx.fillStyle = color
        ctx.fillRect(x - 4, y - 6, 8, 12)
        ctx.fillStyle = '#fff'
        ctx.fillRect(x - 2, y - 4, 4, 8)
        if (
          dt > 0 &&
          t > game.invulnerable &&
          Math.abs(x - game.player * w) < scale * 3 + 3 &&
          Math.abs(y - playerY) < scale * 2.5 + 4
        ) {
          game.lives--
          game.invulnerable = t + 1.3
          shot.y = 2
        }
      }
      game.shots = game.shots.filter((shot) => shot.y < 1.05 && shot.x >= 0 && shot.x <= 1)
      if (t >= game.invulnerable || Math.floor(t * 10) % 2 === 0)
        drawSprite(ctx, ship, game.player * w, playerY, scale, '#67f3ea')
      if (!dt && mode !== 'running') return
      const seconds = Math.floor(t)
      setStats((old) =>
        old.lives === game.lives && old.time === seconds ? old : { lives: game.lives, time: seconds },
      )
      if (game.lives === 0 || t >= 30) {
        if (seconds > best) {
          localStorage.setItem('bossRushXP', String(seconds))
          setBest(seconds)
        }
        setMode(game.lives ? 'won' : 'lost')
      } else id = requestAnimationFrame(draw)
    }
    const observer = new ResizeObserver(() => {
      if (mode !== 'running') draw(performance.now())
    })
    observer.observe(node)
    draw(performance.now())
    window.addEventListener('keydown', key)
    window.addEventListener('keyup', key)
    window.addEventListener('blur', pause)
    document.addEventListener('visibilitychange', pause)
    return () => {
      cancelAnimationFrame(id)
      observer.disconnect()
      window.removeEventListener('keydown', key)
      window.removeEventListener('keyup', key)
      window.removeEventListener('blur', pause)
      document.removeEventListener('visibilitychange', pause)
    }
  }, [active, mode, best])

  function steer(x: number) {
    if (mode !== 'running') return
    const rect = screen.current!.getBoundingClientRect()
    state.current.target = (x - rect.left) / rect.width
  }
  const headings = { ready: 'Boss Rush XP', paused: 'Paused', won: 'All clear!', lost: 'Game over' }
  return (
    <div className="rush-xp">
      <canvas
        ref={screen}
        aria-label="Dodge the falling shots by moving left or right."
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          steer(e.clientX)
        }}
        onPointerMove={(e) => {
          if (e.buttons) steer(e.clientX)
        }}
      />
      <div className="rush-hud">
        <span aria-label={stats.lives + ' lives'}>
          {'♥'.repeat(stats.lives)}
          {'♡'.repeat(3 - stats.lives)}
        </span>
        <span>Wave {Math.min(3, Math.floor(stats.time / 10) + 1)}/3</span>
        <span>{30 - stats.time}s</span>
        {mode === 'running' && <button onClick={() => setMode('paused')}>Pause</button>}
      </div>
      {mode !== 'running' && (
        <div className="rush-panel">
          <strong>{headings[mode]}</strong>
          <span>
            {mode === 'ready'
              ? 'Survive three waves in 30 seconds.'
              : 'Survived ' + stats.time + 's · Best ' + best + 's'}
          </span>
          <small>Use ← → or drag to dodge.</small>
          <button onClick={start}>
            {mode === 'ready' ? 'Start game' : mode === 'paused' ? 'Resume' : 'Play again'}
          </button>
        </div>
      )}
    </div>
  )
}
