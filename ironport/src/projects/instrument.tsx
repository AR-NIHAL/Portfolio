import { useState } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'

export function Reset({ name, onReset }: { name: string; onReset: () => void }) {
  return (
    <button type="button" className="nd-reset" aria-label={name} title={name} onClick={onReset}>
      <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
        <path d="M3.1 8a7 7 0 1 1 .3 5M3 2v6h6" />
      </svg>
    </button>
  )
}

export function Transport({ label, onClick }: { label: 'Play' | 'Pause' | 'Stop'; onClick: () => void }) {
  return (
    <button type="button" className="nd-transport" onClick={onClick}>
      <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
        <path d={label === 'Play' ? 'M2 0 12 6 2 12Z' : label === 'Pause' ? 'M1 1h3.5v10H1zm6.5 0H11v10H7.5z' : 'M1 1h10v10H1z'} />
      </svg>
      {label}
    </button>
  )
}

interface SliderProps {
  label: string
  unit: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (value: number) => void
}

export function Slider({ label, unit, value, min, max, step = 1, onChange }: SliderProps) {
  const formatted = value.toFixed(step < 1 ? 1 : 0) + (unit === '°' ? '' : ' ') + unit
  return (
    <label className="nd-slider">
      <span>{label}</span>
      <span aria-hidden="true">{formatted}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        aria-valuetext={formatted}
        style={{ '--fill': `${(value - min) * 100 / (max - min)}%` } as CSSProperties}
        onChange={event => onChange(event.currentTarget.valueAsNumber)}
        onKeyDown={event => {
          if (event.key.startsWith('Arrow') || ['Home', 'End', 'PageUp', 'PageDown'].includes(event.key)) event.stopPropagation()
        }}
      />
    </label>
  )
}

// Keep a single tab stop in each editor. Space and Enter are handled by native buttons.
export function useGridKeys(cols: number, rows: number) {
  const [current, setCurrent] = useState(0)
  return (index: number) => ({
    'data-cell': index,
    tabIndex: index === current ? 0 : -1,
    onFocus: () => setCurrent(index),
    onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
      const col = index % cols
      const rowStart = index - col
      const destinations: Record<string, number> = {
        ArrowUp: Math.max(col, index - cols),
        ArrowDown: Math.min((rows - 1) * cols + col, index + cols),
        ArrowLeft: Math.max(rowStart, index - 1),
        ArrowRight: Math.min(rowStart + cols - 1, index + 1),
        Home: event.ctrlKey ? 0 : rowStart,
        End: event.ctrlKey ? cols * rows - 1 : rowStart + cols - 1,
      }
      const next = destinations[event.key]
      if (next === undefined) return
      event.preventDefault()
      event.stopPropagation()
      const grid = event.currentTarget.closest('[role="grid"]')
      grid?.querySelector<HTMLButtonElement>(`[data-cell="${next}"]`)?.focus()
    },
  })
}
