import { useId, useMemo, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { Crosshair, RotateCcw, Undo2 } from 'lucide-react'
import './lab.css'

type Label = 'A' | 'B'
type Point = { x: number; y: number }
type Sample = Point & { label: Label }
type Tool = 'Predict' | Label

const start = { x: 50, y: 31 }

function group(label: Label, points: [number, number][]): Sample[] {
  return points.map(([x, y]) => ({ x, y, label }))
}

const samples: Sample[] = [
  ...group('A', [[10, 34], [15, 15], [16, 46], [26, 26], [30, 50], [37, 14], [40, 30], [46, 40], [54, 50]]),
  ...group('B', [[46, 13], [55, 25], [64, 12], [66, 34], [76, 24], [80, 46], [89, 16], [91, 36]]),
]

function distanceSquared(a: Point, b: Point) {
  return (a.x - b.x) ** 2 + (a.y - b.y) ** 2
}

function classify(data: Sample[], test: Point, k: number) {
  const nearest = [...data]
    .sort((a, b) => distanceSquared(a, test) - distanceSquared(b, test))
    .slice(0, k)
  const votesA = nearest.filter(point => point.label === 'A').length
  const winner: Label = votesA > k / 2 ? 'A' : 'B'
  return { nearest, winner, votes: Math.max(votesA, k - votesA) }
}

// Render the two decision regions as two SVG paths instead of thousands of nodes.
function decisionMap(data: Sample[], k: number) {
  const paths = { A: '', B: '' }
  for (let y = 1; y < 60; y += 2) {
    for (let x = 1; x < 100; x += 2) {
      const { winner } = classify(data, { x, y }, k)
      paths[winner] += `M${x} ${y}h.01`
    }
  }
  return paths
}

function keepInside(x: number, y: number) {
  return { x: Math.max(3, Math.min(97, x)), y: Math.max(3, Math.min(57, y)) }
}

export default function Lab() {
  const helpId = useId()
  const [data, setData] = useState(samples)
  const [query, setQuery] = useState(start)
  const [cursor, setCursor] = useState<Point | null>(null)
  const [k, setK] = useState(3)
  const [tool, setTool] = useState<Tool>('Predict')
  const field = useMemo(() => decisionMap(data, k), [data, k])
  const { nearest, winner, votes } = classify(data, query, k)

  function reset() {
    setData(samples)
    setQuery(start)
    setK(3)
    setCursor(null)
    setTool('Predict')
  }

  function place(event: MouseEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    const point = event.detail === 0
      ? cursor ?? query
      : keepInside(
          (event.clientX - rect.left) * 100 / rect.width,
          (event.clientY - rect.top) * 60 / rect.height,
        )
    if (tool === 'Predict') setQuery(point)
    else setData([...data, { ...point, label: tool }])
  }

  function move(event: KeyboardEvent<HTMLButtonElement>) {
    const step = event.shiftKey ? 1 : 3
    const dx = event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0
    const dy = event.key === 'ArrowUp' ? -step : event.key === 'ArrowDown' ? step : 0
    if (!dx && !dy) return
    event.preventDefault()
    const point = cursor ?? query
    const next = keepInside(point.x + dx, point.y + dy)
    if (tool === 'Predict') setQuery(next)
    else setCursor(next)
  }

  return (
    <div className="lab-demo">
      <div className="lab-board">
        <div className="lab-tools" role="group" aria-label="Map tools">
          {(['Predict', 'A', 'B'] as const).map(mode => (
            <button key={mode} type="button" aria-pressed={tool === mode} onClick={() => setTool(mode)}>
              {mode === 'Predict'
                ? <><Crosshair size={16} aria-hidden="true" /> Predict</>
                : <><span className={`lab-mark lab-${mode}`} /> Add {mode}</>}
            </button>
          ))}
          <button className="lab-undo" type="button" title="Undo last sample" aria-label="Undo last sample"
            disabled={data.length === samples.length} onClick={() => setData(data.slice(0, -1))}>
            <Undo2 size={17} aria-hidden="true" />
          </button>
          <button type="button" title="Reset experiment" aria-label="Reset experiment" onClick={reset}>
            <RotateCcw size={16} aria-hidden="true" />
          </button>
        </div>

        <button className="lab-plot" type="button" onClick={place} onKeyDown={move}
          onBlur={() => setCursor(null)} aria-describedby={helpId}
          aria-label={tool === 'Predict' ? 'Move test point on the map' : `Add a class ${tool} sample to the map`}>
          <svg viewBox="0 0 100 60" aria-hidden="true">
            <g className="lab-field" fill="none" strokeLinecap="round" strokeWidth=".37">
              <path d={field.A} className="lab-A" stroke="currentColor" />
              <path d={field.B} className="lab-B" stroke="currentColor" />
            </g>
            {nearest.map((point, index) => (
              <line key={index} className={`lab-${point.label}`} x1={query.x} y1={query.y}
                x2={point.x} y2={point.y} stroke="currentColor" strokeWidth=".26" strokeDasharray=".8 .65" />
            ))}
            {data.map((point, index) => (
              <g key={index} className={`lab-${point.label}`} fill="currentColor"
                transform={`translate(${point.x} ${point.y})`}>
                {nearest.includes(point) &&
                  <circle r="2.35" fillOpacity=".14" stroke="currentColor" strokeWidth=".2" />}
                {point.label === 'A'
                  ? <circle r="1.08" />
                  : <rect x="-1" y="-1" width="2" height="2" rx=".24" />}
              </g>
            ))}
            <g transform={`translate(${query.x} ${query.y})`}>
              <circle r="2.5" fill="none" stroke="#fff" strokeWidth=".28" />
              <circle r="1.4" fill="#fff" stroke="#0b1013" strokeWidth=".5" />
            </g>
            {cursor && <path d="M-2 0H2 M0 -2V2" transform={`translate(${cursor.x} ${cursor.y})`}
              stroke="#fff" strokeWidth=".4" />}
          </svg>
        </button>
        <span id={helpId} className="lab-help">
          {tool === 'Predict'
            ? 'Move the target with the arrow keys.'
            : 'Use the arrow keys to aim, then press Enter to add a sample.'}
        </span>
      </div>

      <div className="lab-info">
        <h3>K-nearest neighbors</h3>
        <p>Tap the map to move the white target. Each of its k nearest neighbors gets one vote.
          Add samples to see where the boundary between the two classes moves.</p>
        <div className="lab-options" role="group" aria-label="Number of neighbors">
          <span>Neighbors (k)</span>
          {[1, 3, 5].map(count => (
            <button key={count} type="button" aria-pressed={count === k} onClick={() => setK(count)}>
              {count}
            </button>
          ))}
        </div>
        <div className="lab-result" role="status" aria-atomic="true">
          <span className="lab-caption">Prediction</span>
          <div className="lab-vote">
            <strong className={`lab-${winner}`}><span className="lab-mark" />Class {winner}</strong>
            <span>{k === 1 ? '1 vote' : `${votes} of ${k} votes`}</span>
          </div>
          <div className="lab-tally" aria-hidden="true">
            {nearest.map((point, index) => <span key={index} className={`lab-${point.label}`} />)}
          </div>
          <span className="lab-description">
            {data.length} samples. The target is {Math.round(query.x)}% from the left
            and {Math.round(query.y / 0.6)}% from the top.
          </span>
        </div>
      </div>
    </div>
  )
}
