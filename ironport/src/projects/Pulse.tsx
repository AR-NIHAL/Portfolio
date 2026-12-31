import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Reset, Slider, Transport, useGridKeys } from './instrument'
import { active, startSequencer, steps, voices } from './sequencer'

const initial = { pattern: [0b00011001, 0b01000100, 0b10101010, 0b10100101], tempo: 112 }
const beats = Array.from({ length: steps }, (_, i) => i)

// A compact score of the pattern's attack envelopes, also visible before playback.
function Envelopes({ pattern, current }: { pattern: number[]; current: number }) {
  const paths = useMemo(() => beats.map(step => {
    let path = ''
    for (let i = 0; i < 24; i++) {
      const height = pattern.reduce((sum, mask, voice) => {
        if (!active(mask, step)) return sum
        return sum + [16, 13, 9, 11][voice] * Math.exp(-i / [8, 5, 3, 11][voice])
      }, 0)
      const h = Math.min(23, 1 + height * (0.68 + 0.32 * Math.cos(i * 2.15 + step)))
      path += `M${i + 0.5} ${24 - h}v${h * 2}`
    }
    return path
  }), [pattern])

  return (
    <div className="nd-envelope" aria-hidden="true">
      {paths.map((d, i) => (
        <svg key={i} viewBox="0 0 24 48" preserveAspectRatio="none" data-now={i === current}>
          <path d={d} stroke="currentColor" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        </svg>
      ))}
    </div>
  )
}

export function Pulse() {
  const [sequence, setSequence] = useState(initial)
  const [playing, setPlaying] = useState(false)
  const [current, setCurrent] = useState(-1)
  const [error, setError] = useState(false)
  const settings = useRef(sequence)
  const playback = useRef<(() => void) | null>(null)
  const cell = useGridKeys(steps, voices.length)
  useLayoutEffect(() => { settings.current = sequence }, [sequence])

  const stop = useCallback(() => {
    playback.current?.()
    playback.current = null
    setPlaying(false)
    setCurrent(-1)
  }, [])

  useEffect(() => {
    const onVisibility = () => { if (document.hidden) stop() }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      playback.current?.()
      playback.current = null
    }
  }, [stop])

  function play() {
    if (playback.current) return
    setError(false)
    const failed = () => { stop(); setError(true) }
    try {
      playback.current = startSequencer(() => settings.current, setCurrent, failed)
      setPlaying(true)
    } catch {
      failed()
    }
  }

  function toggle(row: number, step: number) {
    setSequence(prev => ({
      ...prev,
      pattern: prev.pattern.map((mask, i) => row === i ? mask ^ (1 << step) : mask),
    }))
  }

  return (
    <>
      <div className="nd-toolbar">
        <div className="nd-reading">
          <span>Pattern</span>
          <strong>8 steps</strong>
        </div>
        <Transport label={playing ? 'Stop' : 'Play'} onClick={playing ? stop : play} />
        <Reset name="Reset pattern and tempo" onReset={() => { stop(); setSequence(initial); setError(false) }} />
      </div>
      {error && <p role="alert" className="nd-help">Audio is unavailable in this browser.</p>}
      <div className="nd-studio">
        <Envelopes pattern={sequence.pattern} current={current} />
        <div className="nd-count" aria-hidden="true">
          {beats.map(i => <span key={i} data-now={i === current}>{String(i + 1).padStart(2, '0')}</span>)}
        </div>
        <div role="grid" aria-label="Beat editor. Use arrows to navigate and Space to toggle a sound." className="nd-sequence">
          {voices.map((name, row) => (
            <div key={name} role="row" className="nd-track">
              <span role="rowheader">{name}</span>
              {beats.map(i => (
                <div key={i} role="gridcell">
                  <button
                    {...cell(row * steps + i)}
                    type="button"
                    data-now={i === current}
                    aria-label={`${name}, step ${i + 1}`}
                    aria-pressed={active(sequence.pattern[row], i)}
                    onClick={() => toggle(row, i)}
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="nd-footer">
        <Slider label="Tempo" min={72} max={156} value={sequence.tempo} unit="BPM" onChange={tempo => setSequence(prev => ({ ...prev, tempo }))} />
        <button type="button" className="nd-clear" onClick={() => setSequence(prev => ({ ...prev, pattern: [0, 0, 0, 0] }))}>Clear</button>
      </div>
    </>
  )
}
