// Tangential launch at perihelion, 1 AU from a solar-mass star.
// The speed control stays between circular and escape velocity.
export function solarOrbit(speedKmPerSecond: number) {
  const circularVelocity = 29.78469
  const eccentricity = (speedKmPerSecond / circularVelocity) ** 2 - 1
  const semiMajorAxis = 1 / (1 - eccentricity)
  return { eccentricity, periodDays: 365.256 * semiMajorAxis ** 1.5 }
}

export function eccentricAnomaly(mean: number, eccentricity: number) {
  // Solve Kepler's equation so the satellite speeds up near perihelion.
  let angle = mean
  for (let i = 0; i < 7; i++) {
    const error = angle - eccentricity * Math.sin(angle) - mean
    if (Math.abs(error) < 1e-10) break
    angle -= error / (1 - eccentricity * Math.cos(angle))
  }
  return angle
}

// All legal moves cost one step. A breadth-first search records the first,
// and therefore shortest, route to each open cell.
export function shortestPath(
  cols: number,
  rows: number,
  start: number,
  end: number,
  walls: ReadonlySet<number>,
) {
  const size = cols * rows
  if (start < 0 || end < 0 || start >= size || end >= size || walls.has(start) || walls.has(end)) return []
  const previous = new Int32Array(size).fill(-1)
  previous[start] = start
  const queue = [start]
  for (const cell of queue) {
    if (cell === end) {
      const route = [end]
      for (let step = end; step !== start; step = previous[step]) route.push(previous[step])
      return route.reverse()
    }
    const col = cell % cols
    const neighbors = [
      col === cols - 1 ? -1 : cell + 1, cell - cols, cell + cols, col === 0 ? -1 : cell - 1,
    ]
    for (const next of neighbors) {
      if (next < 0 || next >= size || previous[next] !== -1 || walls.has(next)) continue
      previous[next] = cell
      queue.push(next)
    }
  }
  return []
}
