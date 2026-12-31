import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import Icon from './Icon'
import { icons } from './windows'
import type { AppId, Launch } from './windows'

interface Point {
  x: number
  y: number
}
type Offsets = Partial<Record<AppId, Point>>
export default function Shortcuts({ name, open }: { name: (id: AppId) => string; open: Launch }) {
  const [offsets, setOffsets] = useState<Offsets>({})
  const [selected, setSelected] = useState<AppId[]>([])
  const [box, setBox] = useState<DOMRect>()
  const moved = useRef(false)
  const grid = useRef<HTMLDivElement>(null)
  const start = useRef<{
    x: number
    y: number
    items?: { id: AppId; rect: DOMRect; offset: Point }[]
  } | null>(null)
  const buttons = () => Array.from(grid.current!.querySelectorAll('button'))
  useEffect(() => {
    const reset = () => {
      setOffsets({})
      setSelected([])
    }
    window.addEventListener('resize', reset)
    return () => window.removeEventListener('resize', reset)
  }, [])
  function begin(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || !e.isPrimary) return
    moved.current = false
    const button = (e.target as HTMLElement).closest('button')
    const item = button?.dataset.id as AppId | undefined
    // A finger on open wallpaper plays with the waveform. Only an icon
    // begins a touch drag. Mouse users can still draw a selection box.
    if (!item && e.pointerType === 'touch') {
      setSelected([])
      return
    }
    const group = item ? (selected.includes(item) ? selected : [item]) : []
    setSelected(group)
    const items = item
      ? buttons().flatMap((b, i) =>
          group.includes(icons[i])
            ? [{ id: icons[i], rect: b.getBoundingClientRect(), offset: offsets[icons[i]] ?? { x: 0, y: 0 } }]
            : [],
        )
      : undefined
    start.current = { x: e.clientX, y: e.clientY, items }
    ;(button ?? e.currentTarget).setPointerCapture(e.pointerId)
  }
  function drag(e: PointerEvent<HTMLDivElement>) {
    if (!start.current || !e.isPrimary) return
    const { x, y, items } = start.current
    const dx = e.clientX - x,
      dy = e.clientY - y
    if (!moved.current && Math.hypot(dx, dy) < 5) return
    moved.current = true
    if (items) {
      const w = e.currentTarget.clientWidth,
        h = e.currentTarget.clientHeight
      const safeX = Math.max(
        ...items.map((i) => -i.rect.left),
        Math.min(dx, ...items.map((i) => w - i.rect.right)),
      )
      const safeY = Math.max(
        ...items.map((i) => -i.rect.top),
        Math.min(dy, ...items.map((i) => h - i.rect.bottom)),
      )
      setOffsets((last) => {
        const next = { ...last }
        for (const { id, offset } of items) next[id] = { x: offset.x + safeX, y: offset.y + safeY }
        return next
      })
    } else {
      const rect = new DOMRect(Math.min(x, e.clientX), Math.min(y, e.clientY), Math.abs(dx), Math.abs(dy))
      setBox(rect)
      setSelected(
        buttons().flatMap((b, i) => {
          const r = b.getBoundingClientRect()
          return r.left < rect.right && r.right > rect.left && r.top < rect.bottom && r.bottom > rect.top
            ? [icons[i]]
            : []
        }),
      )
    }
  }
  function end() {
    start.current = null
    setBox(undefined)
  }
  return (
    <div
      className="iconArea"
      onPointerDown={begin}
      onPointerMove={drag}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <div className="shortcuts" ref={grid}>
        {icons.map((id) => (
          <button
            key={id}
            data-id={id}
            style={{ left: offsets[id]?.x, top: offsets[id]?.y }}
            className={'shortcut' + (selected.includes(id) ? ' selected' : '')}
            onClick={(e) => {
              if (!moved.current || e.detail === 0) {
                setSelected([])
                open(id)
              }
            }}
          >
            <Icon name={id} size={32} />
            <span>{name(id)}</span>
          </button>
        ))}
      </div>
      {box && (
        <div
          className="selectionBox"
          style={{ left: box.left, top: box.top, width: box.width, height: box.height }}
        />
      )}
    </div>
  )
}
