import { useId } from 'react'

// The build-time renderer and the UI share these atlas coordinates. Two
// transparent pixels around each tile prevent bleed at fractional zoom.
const names = [
  'home', 'about', 'work', 'resume', 'contact', 'network', 'trash', 'winamp',
  'play', 'speaker', 'shutdown', 'arcade', 'accessories', 'power', 'pulse',
]
const rows: [number, string[]][] = [
  [16, names],
  [19, ['speaker']],
  [21, ['pulse']],
  [23, ['accessories', 'network', 'resume']],
  [24, names],
  [32, names.slice(0, 8)],
  [33, ['resume', 'shutdown']],
  [40, ['pulse']],
  [54, ['trash']],
]
const aliases = new Map([['pc', 'about'], ['folder', 'work'], ['project', 'work'], ['file', 'resume']])
export const atlasWidth = Math.max(...rows.map(([size, icons]) => (size + 4) * icons.length))
export const atlasHeight = rows.reduce((height, [size]) => height + size + 4, 0)
export const tiles = rows.flatMap(([size, icons], index) => {
  const y = rows.slice(0, index).reduce((offset, [n]) => offset + n + 4, 2)
  return icons.map((name, col) => ({ name, size, x: col * (size + 4) + 2, y }))
})
const skin = 'image-set(url("/icon-skin/desktop.png") 1x, url("/icon-skin/desktop@2x.png") 2x, url("/icon-skin/desktop@3x.png") 3x)'

export default function Icon({ name, size = 16 }: { name: string; size?: number }) {
  const key = aliases.get(name) ?? (names.includes(name) ? name : 'pulse')
  const tile = tiles.find(t => t.name === key && t.size === size)
    ?? tiles.find(t => t.name === key && t.size === (size >= 24 ? 24 : 16))!
  const { x, y, size: n } = tile
  // Preserve the existing SVG box and selectors for focus, selection and menu sizing.
  return (
    <svg width={size} height={size} aria-hidden="true" style={{
      flex: 'none',
      verticalAlign: 'middle',
      backgroundImage: skin,
      backgroundRepeat: 'no-repeat',
      backgroundSize: `${100 * atlasWidth / n}% ${100 * atlasHeight / n}%`,
      backgroundPosition: `${100 * x / (atlasWidth - n)}% ${100 * y / (atlasHeight - n)}%`,
    }} />
  )
}

// Source artwork. Regenerate the transparent bitmaps with node scripts/render-icons.mjs.
export function IconDrawing({ name, size = 16 }: { name: string; size?: number }) {
  const id = useId()
  const paint = (kind: string) => 'url(#' + id + kind + ')'
  function gradient(kind: string, start: string, end: string) {
    return (
      <linearGradient id={id + kind} x2="0" y2="1">
        <stop stopColor={start} />
        <stop offset="1" stopColor={end} />
      </linearGradient>
    )
  }
  const art = () => {
    switch (name) {
      case 'home':
        return (
          <>
            <path d="M5 13H27V29H5Z" fill="#fff4d7" />
            <path d="M21 5h4v9h-4z" fill="#fafafa" />
            <path d="M2 15v-3h3V9h4V6h4V3h6v3h4v3h4v3h3v3Z" fill={paint('red')} />
            <path d="M8 28V17h7v11" fill="#ad8c6d" />
            <path d="M18 17h7v6h-7z" fill="#5784b8" />
            <path d="M3 29h26M21 17v6m-3-3h7" stroke="#817668" />
          </>
        )
      case 'pc':
      case 'about':
      case 'shutdown':
        return (
          <>
            <path d="M12 20h8v6h5v4H7v-4h5z" fill={paint('gray')} />
            <rect x="2" y="3" width="28" height="21" rx="2" fill={paint('gray')} />
            <path d="M5 6h22v14H5Z" fill={name === 'shutdown' ? '#232839' : paint('blue')} />
            <path d="M14 11h4v4h-4z" fill="#a7ff5a" stroke="none" />
            <path d="M23 22h3" stroke="#058c14" />
          </>
        )
      case 'folder':
      case 'work':
      case 'project':
        return (
          <>
            <path d="M2 5h11l2 3h15v20H2Z" fill="#da9f26" />
            <path d="M2 11h28v17H2Z" fill={paint('yellow')} />
            <path d="M3 12h26M4 13v14" stroke="#fff9c5" />
          </>
        )
      case 'file':
      case 'resume':
        return (
          <>
            <path fill="white" stroke="#000" strokeWidth="2" d="M5 1h15l7 7v23H5Z" />
            <path d="M20 1v8h7M8 15h9M8 19h15M8 23h15M8 27h12" strokeWidth="2" stroke="#000" fill="none" />
            <path d="M8 6h4V4h3v2h3v3h-3v2h-3v2H8Z" fill="#222" />
          </>
        )
      case 'contact':
        return (
          <>
            <path d="M1 6h30v21H1Z" fill={paint('paper')} />
            <path d="m2 7 14 10L30 7" stroke="#353634" fill="#fffef0" />
            <path stroke="white" d="M3 25h26" />
          </>
        )
      case 'network':
        return (
          <>
            <circle cx="16" cy="16" r="14" fill={paint('blue')} />
            <path
              stroke="none"
              d="M3 12l4-6h8v6l-4 2v4H5zm14 4 6-3 5 4-3 8-5 3-4-5ZM9 20l3 3v5l-5-4z"
              fill="#73d240"
            />
            <path stroke="#f0ffff" opacity=".8" d="M7 9l6-4h6l3 3-10 1z" fill="#fff" />
          </>
        )
      case 'trash':
        return (
          <>
            <path d="M5 9h22l-2 20H7Z" fill={paint('gray')} />
            <path d="M4 11V6h7V3h10v3h7v5Z" fill="#e4e6e7" />
            <path d="M11 12v14m5-14v14m5-14v14" strokeWidth="2" stroke="#575e6e" />
          </>
        )
      case 'play':
        return <path d="M5 3 28 16 5 29Z" strokeWidth="2" fill={paint('green')} />
      case 'winamp':
        return (
          <>
            <rect x="3" y="3" width="26" height="26" rx="3" fill="#f37a10" />
            <path d="M17 3h8l-7 11h6L10 30l3-12H8Z" fill="white" stroke="none" />
          </>
        )
      case 'speaker':
        return (
          <g stroke="#001423" strokeWidth="2">
            <path d="M2 12h7l8-8v24l-8-8H2Z" fill="white" />
            <path d="M21 11q5 5 0 10M25 7q9 9 0 18" fill="none" />
          </g>
        )
      case 'arcade':
        return (
          <path
            d="M3 10h6V5h3v5h8V5h3v5h6v14h-4v4h-4v-4H11v4H7v-4H3zM8 14v4h4v-4zm12 0v4h4v-4z"
            fill="#a6ed48"
            fillRule="evenodd"
          />
        )
      case 'accessories':
        return (
          <>
            {[4, 16].flatMap((x) =>
              [4, 16].map((y) => (
                <rect
                  key={x + ':' + y}
                  x={x}
                  y={y}
                  width="10"
                  height="10"
                  fill={paint('blue')}
                  strokeWidth="2"
                />
              )),
            )}
          </>
        )
      case 'power':
        return (
          <g stroke="white" strokeWidth="2.5">
            <rect x="1" y="1" width="30" height="30" rx="5" fill={paint('red')} />
            <path d="M16 6v10M11 10a8 8 0 1 0 10 0" fill="none" />
          </g>
        )
      default:
        return <image href="/pulse.svg" width="32" height="32" />
    }
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      style={{ flex: 'none', verticalAlign: 'middle' }}
      shapeRendering={size >= 24 ? 'crispEdges' : undefined}
      stroke="#33343c"
    >
      <defs>
        {gradient('gray', '#fffeec', '#adb7c3')}
        {gradient('blue', '#84c5ff', '#1057d4')}
        {gradient('paper', '#c8c5be', '#fffde6')}
        {gradient('yellow', '#fff288', '#e9ac1d')}
        {gradient('green', '#b8ffad', '#17c330')}
        {gradient('red', '#ffad84', '#e43710')}
      </defs>
      {art()}
    </svg>
  )
}
