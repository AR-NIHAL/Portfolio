/** A quiet, locally synthesized chord. Created only inside the user's Sound interaction. */
export function createAmbience() {
  const context = new AudioContext()
  const master = context.createGain()
  master.gain.value = 0
  const filter = context.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 500
  filter.connect(master).connect(context.destination)
  const notes = [73.416, 110, 146.832, 220, 293.665].map((frequency, i) => {
    const voice = context.createOscillator()
    const level = context.createGain()
    voice.type = i === 0 ? 'triangle' : 'sine'
    voice.frequency.value = frequency + i * 0.06
    level.gain.value = [0.48, 0.24, 0.20, 0.12, 0.052][i]
    const lfo = context.createOscillator()
    const depth = context.createGain()
    depth.gain.value = level.gain.value * 0.54
    lfo.frequency.value = 0.041 + i * 0.021
    lfo.connect(depth).connect(level.gain)
    voice.connect(level).connect(filter)
    lfo.start()
    voice.start()
    return { voice, frequency }
  })
  return {
    async start() {
      await context.resume()
      master.gain.setTargetAtTime(0.13, context.currentTime, 0.3)
    },
    tune(section: number) {
      const offsets = [[0, 0, 0, 0, 0], [0, 0, 2, 0, -2], [-2, -2, -2, -2, -2], [0, 0, 0, 2, 4]][section]
      notes.forEach(({ voice, frequency }, i) => {
        voice.frequency.setTargetAtTime(frequency * 2 ** (offsets[i] / 12) + i * 0.06, context.currentTime, 0.35)
      })
    },
    quiet(on: boolean) {
      master.gain.setTargetAtTime(on ? 0 : 0.13, context.currentTime, 0.09)
    },
    stop() {
      master.gain.cancelScheduledValues(context.currentTime)
      master.gain.setTargetAtTime(0, context.currentTime, 0.025)
      setTimeout(() => { void context.close().catch(() => undefined) }, 160)
    },
  }
}
