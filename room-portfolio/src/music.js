// Windowlight — an original 24-bar miniature for electric keys and brushed drums.
// Bake it once, in short work slices. The audio thread can then loop one buffer
// independently of the 3D frame rate. There are no requests for external media.
const RATE = 24000
const BAR = Math.round(RATE * 4 * 60 / 74)
const BEAT = BAR / 4
const SIZE = 24 * BAR
const TAU = 2 * Math.PI
const yieldFrame = () => new Promise(resolve => setTimeout(resolve, 0))

// Each voicing starts with the bass note. The bridge changes the harmony
// beneath the same rhythmic motif, then the first eight bars return.
const F = [41, 57, 60, 64, 67]
const Em = [40, 55, 58, 62, 64]
const A7 = [33, 55, 58, 61, 64]
const Dm = [38, 53, 57, 60, 64]
const Cm = [36, 51, 58, 62, 67]
const F7 = [41, 51, 57, 62, 67]
const Bb = [34, 53, 57, 60, 62]
const Bbm = [34, 53, 55, 60, 61]
const Am = [33, 55, 59, 60, 64]
const D7 = [38, 54, 57, 60, 64]
const Gm = [31, 53, 58, 62, 65]
const C7 = [36, 52, 58, 62, 69]
const G7 = [31, 53, 57, 59, 64]
const verse = [[F], [Em,A7], [Dm], [Cm,F7], [Bb], [Bbm], [Am,D7], [Gm,C7]]
const bridge = [[Dm], [G7], [Gm], [C7], [Am], [D7], [Gm], [C7]]
const changes = [...verse, ...bridge, ...verse]

// Swung eighth notes. A dash holds the previous note, a dot leaves space.
const melody = [
  '. . 72 - 67 69 72 -', '70 - . 67 64 - . .',
  '. 65 69 72 76 - 74 72', '. . 70 - 69 - 67 .',
  '65 - - . 69 72 74 -', '73 - 72 . 67 - 65 .',
  '. 64 67 72 . 69 66 -', '67 - 65 . . . . .',
  '. . . 69 72 - 76 -', '74 - 71 . 69 - - .',
  '. 70 74 - 77 - 74 .', '76 - 74 72 . . . .',
  '72 - 71 69 . 67 64 -', '. . 66 69 72 - 76 .',
  '74 - - . 70 69 67 -', '. . . . . . 64 67',
  '69 - 72 - . 67 69 72', '70 - 67 . 64 - 61 .',
  '62 - . 65 69 - 72 74', '75 74 72 - 69 - . .',
  '. 65 69 72 74 - 77 -', '73 - 72 . 67 - 65 .',
  '64 - 67 72 . 69 66 -', '67 - . . . . . .'
]
const swing = eighth => eighth / 2 + (eighth % 2 ? .058 : 0)

export async function compose(ctx) {
  const buffer = ctx.createBuffer(2, SIZE, RATE)
  const left = buffer.getChannelData(0)
  const right = buffer.getChannelData(1)
  let seed = 814
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const sin = Math.sin, exp = Math.exp

  function sample(root, seconds, attack, wave) {
    const samples = new Float32Array(Math.round(seconds * RATE))
    const angular = TAU * 440 * 2 ** ((root - 69) / 12)
    for (let i = 0; i < samples.length; i++) {
      const t = i / RATE
      samples[i] = wave(t, angular * t) * Math.min(1, t / attack)
    }
    return { root, samples }
  }

  const keys = sample(60, 3.2, .014, (t, p) => exp(-1.13*t) * (
    .64*sin(p + .31*exp(-5*t)*sin(2*p)) + .23*sin(1.0027*p)
    + .12*exp(-1.7*t)*sin(2.002*p) + .06*exp(-6*t)*sin(4.1*p)))
  await yieldFrame()
  const bell = sample(72, 2.1, .009, (t, p) => exp(-2.6*t) * (
    .82*sin(p + .055*sin(29*t)) + .12*sin(2*p)*exp(-2*t) + .06*sin(3.04*p)*exp(-8*t)))
  const bass = sample(36, 2.9, .023, (t, p) => exp(-1.32*t) * (
    .73*sin(p) + .22*sin(2*p) + .06*sin(3*p)*exp(-2*t)))
  await yieldFrame()
  const kick = sample(0, .65, .003, t => sin(TAU*(49*t + 3.2*(1-exp(-31*t)))) * exp(-9*t))
  let filtered = 0, previous = 0
  const brush = sample(0, .42, .004, t => {
    filtered += .51 * (2*random() - 1 - filtered)
    return filtered*exp(-15*t) + .34*sin(TAU*189*t)*exp(-28*t)
  })
  const hat = sample(0, .21, .001, t => {
    const noise = 2*random() - 1
    const value = (noise - previous)*exp(-40*t)
    previous = noise
    return value
  })

  // Linear interpolation gives fractional pitches. Wrap tails over the end
  // of the piece so the last chord rings into the first on every repeat.
  function note({root,samples}, pitch, when, length, level, pan = 0) {
    const speed = 2 ** ((pitch-root)/12)
    const frames = Math.min(Math.round(length*BEAT), Math.floor((samples.length-1)/speed))
    const release = Math.min(frames/3, RATE*.158)
    const l = level*Math.sqrt(1-pan), r = level*Math.sqrt(1+pan)
    let out = Math.round(when*BEAT) % SIZE
    for (let i = 0; i < frames; i++) {
      const phase = i*speed, j = Math.floor(phase)
      const s = samples[j] + (samples[j+1]-samples[j])*(phase-j)
      const value = s*Math.min(1, (frames-i-1)/release)
      left[out] += value*l
      right[out] += value*r
      if (++out === SIZE) out = 0
    }
  }

  for (let bar = 0; bar < changes.length; bar++) {
    const at = bar*4
    const sparse = bar === 0 || bar === 23
    const chords = changes[bar]
    for (let i = 0; i < chords.length; i++) {
      const [low, ...voices] = chords[i]
      const start = at + i*2
      voices.forEach((pitch, n) => {
        note(keys,pitch,start + n*.011 + random()*.007,chords.length === 1 ? 3.48 : 2.07,
          .109 + random()*.017, (n-1.5)*.232)
        if (chords.length === 1 && !sparse && n !== 0) {
          note(keys,pitch,start + (bar % 2 ? 1.56 : 2.56) + n*.008,1.18,.052,.14)
        }
      })
      note(bass,low,start+.018,chords.length === 1 ? 2.15 : 1.79,.265)
      if (chords.length === 1) note(bass,low+7,start+2.56,1.16,.186)
    }
    const line = melody[bar].split(' ')
    line.forEach((symbol, i) => {
      const pitch = Number(symbol)
      if (!pitch) return
      let end = i + 1
      while (line[end] === '-') end++
      const start = at + swing(i) + .021
      const length = swing(end) - swing(i) + .38
      note(bell,pitch,start,length,.133+random()*.021,.095)
      note(bell,pitch,start+.75,length,.031,-.54)
      note(bell,pitch,start+1.5,length,.012,.43)
    })
    if (!sparse) {
      note(kick,0,at,1,.216)
      note(kick,0,at+(bar%4 === 2 ? 2 : 2.56),1,.166)
      if (bar%4 === 2) note(kick,0,at+2.56,1,.112)
      for (const beat of [1,3]) note(brush,0,at+beat+.032,.6,.119,-.16)
      for (let i = 0; i < 8; i++) {
        if ((bar%4 === 3 && i > 5) || (bar < 4 && i%2)) continue
        note(hat,0,at+swing(i)+random()*.014,.34,i%2 ? .023 : .042,.26)
      }
    }
    if (bar%2) await yieldFrame()
  }
  // Round the louder transients. No processing nodes run between gestures.
  for (const channel of [left,right]) {
    for (let i = 0; i < SIZE; i++) {
      const v = channel[i]*1.46
      channel[i] = v/Math.sqrt(1+v*v)
    }
    await yieldFrame()
  }
  return buffer
}

export function createMusic() {
  let ctx, gain, loop, rendering, suspendTimer
  let playing = false, volume = .35
  const fade = value => gain.gain.setTargetAtTime(value, ctx.currentTime, .018)
  function setVolume(value) {
    if (!Number.isFinite(value)) return
    volume = Math.min(1, Math.max(0, value))
    if (playing && gain) fade(volume)
  }
  async function play() {
    clearTimeout(suspendTimer)
    if (!ctx) {
      const Audio = window.AudioContext || window.webkitAudioContext
      if (!Audio) throw new Error('Web Audio is unavailable.')
      ctx = new Audio()
      gain = ctx.createGain()
      gain.gain.value = 0
      gain.connect(ctx.destination)
    }
    const session = ctx
    playing = true
    try {
      // Resume directly in the click handler, before any asynchronous work.
      await session.resume()
      if (session !== ctx || !playing) return
      if (!loop) {
        rendering ??= compose(session)
        const buffer = await rendering
        if (session !== ctx || !playing) return
        if (!loop) {
          loop = ctx.createBufferSource()
          loop.buffer = buffer
          loop.loop = true
          loop.connect(gain)
          loop.start()
        }
      }
      fade(volume)
    } catch (error) {
      if (session === ctx) {
        rendering = null
        pause()
      }
      throw error
    }
  }
  function pause() {
    playing = false
    if (!ctx) return
    clearTimeout(suspendTimer)
    fade(0)
    // Suspending preserves the playhead without stacking sources on resume.
    suspendTimer = setTimeout(() => {
      if (ctx && !playing) ctx.suspend().catch(() => {})
    }, 140)
  }
  async function dispose() {
    clearTimeout(suspendTimer)
    playing = false
    const session = ctx
    loop?.stop()
    loop?.disconnect()
    gain?.disconnect()
    loop = rendering = gain = ctx = null
    if (session && session.state !== 'closed') await session.close()
  }
  return {play,pause,setVolume,dispose}
}
