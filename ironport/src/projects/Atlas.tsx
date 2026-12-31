import { useMemo, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { Reset, useGridKeys } from './instrument'
import { shortestPath } from './math'

const map = [
  '...#....#..',
  '...#....#..',
  '.#.#..#....',
  '.#....###B.',
  '.A###.#....',
  '......#.#..',
  '.#....#.#..',
]
const cols = map[0].length
const initial = {
  start: map.join('').indexOf('A'),
  end: map.join('').indexOf('B'),
  walls: new Set([...map.join('')].flatMap((c, i) => c === '#' ? [i] : [])),
}
const tools = { walls: 'Walls', start: 'Move A', end: 'Move B' }
type Tool = keyof typeof tools
interface Stroke {
  pointer: number
  last: number
  solid: boolean
  moved: boolean
}

export function Atlas() {
  const [board, setBoard] = useState(initial)
  const [tool, setTool] = useState<Tool>('walls')
  const stroke = useRef<Stroke | null>(null)
  const grid = useRef<HTMLDivElement>(null)
  const cell = useGridKeys(cols, map.length)
  const route = useMemo(() => shortestPath(cols, map.length, board.start, board.end, board.walls), [board])
  const path = route.map(i => `${i % cols + 0.5},${Math.floor(i / cols) + 0.5}`).join(' ')

  function paint(indices: number[], solid: boolean) {
    setBoard(prev => {
      const walls = new Set(prev.walls)
      for (const index of indices) {
        if (index === prev.start || index === prev.end) continue
        if (solid) walls.add(index)
        else walls.delete(index)
      }
      return { ...prev, walls }
    })
  }

  function edit(index: number) {
    if (tool === 'walls') {
      if (index === board.start) setTool('start')
      else if (index === board.end) setTool('end')
      else paint([index], !board.walls.has(index))
      return
    }
    setBoard(prev => {
      const walls = new Set(prev.walls)
      walls.delete(index)
      const other = tool === 'start' ? 'end' : 'start'
      return { ...prev, walls, [tool]: index, [other]: prev[other] === index ? prev[tool] : prev[other] }
    })
    setTool('walls')
  }

  // Leave touch scrolling to the dialog. A mouse can paint a continuous stroke.
  function startStroke(event: PointerEvent, index: number) {
    stroke.current = null
    if (event.pointerType !== 'mouse' || event.button !== 0 || tool !== 'walls') return
    if (index === board.start || index === board.end) return
    stroke.current = { pointer: event.pointerId, last: index, solid: !board.walls.has(index), moved: false }
  }

  function extendStroke(event: PointerEvent, index: number) {
    const drag = stroke.current
    if (!drag || event.buttons !== 1 || event.pointerId !== drag.pointer) return
    // Fast pointer movement can skip cells between successive browser events.
    const x = drag.last % cols
    const y = Math.floor(drag.last / cols)
    const dx = index % cols - x
    const dy = Math.floor(index / cols) - y
    const distance = Math.max(Math.abs(dx), Math.abs(dy))
    if (!distance) return
    const indices = Array.from({ length: distance + 1 }, (_, n) =>
      Math.round(y + dy * n / distance) * cols + Math.round(x + dx * n / distance))
    paint(indices, drag.solid)
    drag.last = index
    drag.moved = true
  }

  return (
    <>
      <div className="nd-toolbar">
        <div className="nd-reading" role="status">
          <span>Shortest path</span>
          <strong>{route.length ? `${route.length - 1} ${route.length === 2 ? 'step' : 'steps'}` : 'No route'}</strong>
        </div>
        <button type="button" className="nd-clear" onClick={() => { setTool('walls'); setBoard({ ...board, walls: new Set() }) }}>Clear</button>
        <Reset name="Reset map" onReset={() => { setBoard(initial); setTool('walls') }} />
      </div>
      <div className="nd-map" onPointerLeave={() => { stroke.current = null }} onPointerCancel={() => { stroke.current = null }}>
        <div ref={grid} role="grid" aria-label="Route map. Use arrows to move and Space to edit.">
          {map.map((row, y) => (
            <div key={y} role="row">
              {[...row].map((_, x) => {
                const index = y * cols + x
                const marker = board.start === index ? 'A' : board.end === index ? 'B' : ''
                const wall = board.walls.has(index)
                const onRoute = route.includes(index)
                const state = marker === 'A' ? 'Start A' : marker === 'B' ? 'Finish B' : wall ? 'Wall' : onRoute ? 'Path' : 'Open'
                return (
                  <div key={index} role="gridcell">
                    <button
                      {...cell(index)}
                      type="button"
                      data-marker={marker}
                      data-route={onRoute}
                      data-wall={wall}
                      aria-label={`${state}, row ${y + 1}, column ${x + 1}`}
                      onPointerDown={e => startStroke(e, index)}
                      onPointerEnter={e => extendStroke(e, index)}
                      onClick={e => { if (e.detail === 0 || !stroke.current?.moved) edit(index) }}
                    >{marker && <span>{marker}</span>}</button>
                  </div>
                )
              })}
            </div>
          ))}
        </div>
        <svg aria-hidden="true" viewBox={`0 0 ${cols} ${map.length}`} preserveAspectRatio="none" fill="none">
          <polyline points={path} stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div className="nd-footer nd-map-tools">
        <div role="group" aria-label="Edit map">
          {(Object.keys(tools) as Tool[]).map(key => (
            <button
              type="button"
              key={key}
              aria-pressed={tool === key}
              onClick={event => {
                setTool(key)
                if (key !== 'walls' && event.detail === 0) {
                  grid.current?.querySelector<HTMLButtonElement>(`[data-cell="${board[key]}"]`)?.focus()
                }
              }}
            >{tools[key]}</button>
          ))}
        </div>
        <p className="nd-help" aria-live="polite">
          {tool === 'walls' ? 'Select a cell to toggle a wall.' : tool === 'start' ? 'Choose a new starting cell.' : 'Choose a new destination.'}
        </p>
      </div>
    </>
  )
}
