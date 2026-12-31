export interface Sequence {
  pattern: number[]
  tempo: number
}

export const steps = 8
export const voices = ['Kick', 'Clap', 'Hat', 'Bass']

export function active(mask: number, step: number) {
  return (mask & (1 << step)) !== 0
}

// Schedule on the audio clock. The UI timer refills a short queue, so a
// late animation frame won't move a drum hit that is already scheduled.
export function startSequencer(
  settings: () => Sequence,
  onStep: (step: number) => void,
  onFailure: () => void,
) {
  const audio = new AudioContext()
  let timer = 0
  let stopped = false

  function stop() {
    if (stopped) return
    stopped = true
    window.clearInterval(timer)
    void audio.close().catch(() => {})
  }

  function play() {
    if (stopped) return
    const bus = audio.createGain()
    bus.gain.value = 0.42
    bus.connect(audio.destination)
    const hiss = audio.createBuffer(1, Math.ceil(audio.sampleRate * 0.25), audio.sampleRate)
    const data = hiss.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1

    function hit(voice: number, step: number, time: number) {
      const duration = [0.31, 0.18, 0.08, 0.27][voice]
      const envelope = audio.createGain()
      envelope.connect(bus)
      envelope.gain.setValueAtTime(0, time)
      envelope.gain.linearRampToValueAtTime([0.88, 0.66, 0.36, 0.48][voice], time + 0.004)
      envelope.gain.exponentialRampToValueAtTime(0.0001, time + duration)
      if (voice === 0 || voice === 3) {
        const tone = audio.createOscillator()
        if (voice === 0) {
          tone.frequency.setValueAtTime(165, time)
          tone.frequency.exponentialRampToValueAtTime(45, time + 0.1)
        } else {
          tone.type = 'triangle'
          const notes = [0, 7, 12, 10, 5, 3, 7, 10]
          tone.frequency.setValueAtTime(65.41 * 2 ** (notes[step] / 12), time)
        }
        tone.connect(envelope)
        tone.start(time)
        tone.stop(time + duration)
      } else {
        const noise = audio.createBufferSource()
        noise.buffer = hiss
        const filter = audio.createBiquadFilter()
        filter.type = voice === 1 ? 'bandpass' : 'highpass'
        filter.frequency.value = voice === 1 ? 1600 : 6500
        noise.connect(filter).connect(envelope)
        noise.start(time)
        noise.stop(time + duration)
      }
    }

    let step = 0
    let next = audio.currentTime + 0.025
    const pending: { step: number; time: number }[] = []
    function tick() {
      const now = audio.currentTime
      if (next < now) next = now + 0.01
      while (next < now + 0.1) {
        const { pattern, tempo } = settings()
        pattern.forEach((mask, voice) => {
          if (active(mask, step)) hit(voice, step, next)
        })
        pending.push({ step, time: next })
        next += 30 / tempo
        step = (step + 1) % steps
      }
      while (pending.length && pending[0].time <= now) onStep(pending.shift()!.step)
    }
    tick()
    timer = window.setInterval(tick, 25)
  }

  void audio.resume().then(play).catch(() => {
    if (!stopped) {
      stop()
      onFailure()
    }
  })
  return stop
}
