const clamp = (n: number) => Math.max(0, Math.min(1, n))
const baseline = 0.62

type Pulse = {
  at: number
  x: number
  amplitude: number
}

// Keep the simulation in fractions of the desktop so it survives rotation, browser
// zoom and changes to canvas resolution. Timestamps are in milliseconds.
export class Ripples {
  private last = -Infinity
  private lastPulse = -Infinity
  private lastFrame = -Infinity
  private pulses: Pulse[] = []
  private targetX = 0.75
  private targetY = baseline
  private velocity = 0
  private distance = 0
  x = this.targetX
  y = this.targetY
  strength = 0

  move(x: number, y: number, now: number, press: boolean) {
    const elapsed = now - this.last
    const first = elapsed > 360
    const dx = first ? 0 : x - this.targetX
    const dy = first ? 0 : y - this.targetY
    const crossed = (this.targetY - baseline) * (y - baseline) <= 0 && dy !== 0
    if (first) {
      this.x = x
      this.y = y
      this.distance = 0
      this.velocity = 0
    }
    this.distance += Math.hypot(dx, dy)
    const speed = clamp((1000 * Math.hypot(dx, dy)) / (Math.max(5, elapsed) * 1.4))
    this.velocity = Math.max(speed, this.velocity * 0.8)

    // A crossing produces two matching wave fronts. Also respond to a sweep
    // along the beam or a tap, while avoiding one new pulse per input event.
    const near = Math.abs(y - baseline) < 0.11
    if (
      (press || crossed || (near && (first || this.distance > 0.105))) &&
      now - this.lastPulse > (crossed ? 75 : 150)
    ) {
      const origin = crossed ? x - dx * ((y - baseline) / dy) : x
      const sign = Math.abs(dy) > 0.001 ? Math.sign(dy) : y < baseline ? -1 : 1
      this.pulses.push({ x: origin, at: now, amplitude: sign * (press || crossed ? 1 : 0.48 + speed * 0.36) })
      if (this.pulses.length > 8) this.pulses.shift()
      this.lastPulse = now
      this.distance = 0
    }
    this.targetX = x
    this.targetY = y
    this.last = now
  }

  leave(now: number) {
    this.last = Math.min(this.last, now - 125)
    this.velocity = 0
  }

  reset() {
    this.last = this.lastPulse = this.lastFrame = -Infinity
    this.strength = 0
    this.velocity = 0
    this.pulses.length = 0
  }

  get active() {
    return this.strength > 0 || this.pulses.length > 0
  }

  // Fill one row of displacements once per frame. The renderer uses it for
  // both the bright core and the dimmer phosphor reflection behind it.
  sample(row: Float32Array, now: number, aspect: number) {
    const dt = Math.min(60, Math.max(1, now - this.lastFrame))
    this.lastFrame = now
    const follow = 1 - Math.exp(-dt / 42)
    this.x += (this.targetX - this.x) * follow
    this.y += (this.targetY - this.y) * follow
    const energy = Math.exp(-Math.max(0, now - this.last - 100) / 240)
    this.strength += (energy - this.strength) * follow
    if (this.strength < 0.004) this.strength = 0
    row.fill(0)
    const width = row.length
    const spread = Math.max(0.017, Math.min(0.044, 0.038 / aspect))
    const local = spread * 2.7
    const pull = Math.tanh((this.y - baseline) * 11) * (0.026 + 0.01 * this.velocity) * this.strength
    if (this.strength) {
      const from = Math.max(0, Math.floor(width * (this.x - local * 3)))
      const to = Math.min(width, Math.ceil(width * (this.x + local * 3)))
      for (let i = from; i < to; i++) {
        const dx = (i / width - this.x) / local
        row[i] = pull * Math.exp(-dx * dx)
      }
    }
    while (this.pulses.length && now - this.pulses[0].at > 1350) this.pulses.shift()
    for (const pulse of this.pulses) {
      const t = clamp((now - pulse.at) / 1350)
      const offset = t * 0.33
      const amplitude = pulse.amplitude * 0.042 * (1 - t * t) ** 2 * (0.55 + 0.45 * clamp(t * 11))
      const radius = spread * (1 + t * 0.45)
      for (let side = -1; side <= 1; side += 2) {
        const center = pulse.x + side * offset
        const from = Math.max(0, Math.floor(width * (center - 3 * radius)))
        const to = Math.min(width, Math.ceil(width * (center + 3 * radius)))
        for (let i = from; i < to; i++) {
          const u = (i / width - center) / radius
          row[i] += amplitude * (1 - 1.65 * u * u) * Math.exp(-u * u)
        }
      }
    }
  }
}
