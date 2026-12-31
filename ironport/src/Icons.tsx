import type { SVGProps } from 'react'

const paths = {
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  diagonal: 'M5 19 19 5M6 5h13v13',
  down: 'M12 4v16m-7-7 7 7 7-7',
  up: 'M12 20V4m-7 7 7-7 7 7',
  menu: 'M3 7h18M3 16h18',
  close: 'M5 5l14 14M19 5 5 19',
  copy: 'M8 8h12v13H8zM16 5V3H4v13h1',
  tick: 'm4 12 5 5L20 6',
  plus: 'M4 12h16M12 4v16',
  minus: 'M4 12h16',
  pause: 'M8 5v14m8-14v14',
  play: 'm7 5 12 7-12 7Z',
  cube: 'm12 2 9 5v10l-9 5-9-5V7l9-5Zm0 10L3 7m9 5 9-5m-9 5v10',
  reset: 'M4 10a8 8 0 1 1 .6 6M4 4v6h6',
}

export function Icon({ name, ...rest }: SVGProps<SVGSVGElement> & { name: keyof typeof paths }) {
  return <svg aria-hidden="true" width="20" height="20" fill="none" viewBox="0 0 24 24"
    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...rest}>
    <path d={paths[name]} />
  </svg>
}

export function Mark() {
  return <svg className="mark" aria-hidden="true" viewBox="0 0 42 30" fill="currentColor">
    <path d="M0 28 8 2h7.5l10 15.5L30.25 2H38l-8 26h-7.2l-10-15.4L8 28Z" />
    <path d="M12 28h6l-4-6Z" opacity=".7" />
  </svg>
}

export function Wave() {
  return <span className="wave" aria-hidden="true"><i /><i /><i /><i /><i /></span>
}
