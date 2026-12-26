const glyphs = {
  medal:'<path d="m7.4 12.5-3 9 4.3-1.4 2.1 2.1L13 15m3.6-2.5 3 9-4.3-1.4-1.5 1.6" fill="#ec7696" stroke="#b74868" stroke-width="1.15"/><circle cx="12" cy="8.8" r="7.3" fill="#ffd47b" stroke="#c97835" stroke-width="1.35"/><path d="m12 4.3 1.35 2.85 3.14.47-2.28 2.18.54 3.2L12 11.45 9.23 13l.55-3.2L7.5 7.62l3.15-.47z" fill="#fff7df" stroke="#de913d" stroke-width=".8"/>',
  arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
  play:'<path d="M6 5q0-2 2-1l12 7q1.5 1 0 2L8 20q-2 1-2-1Z" fill="currentColor" stroke="none"/>',
  pause:'<rect x="5.5" y="4" width="4.5" height="16" rx="1.2" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4.5" height="16" rx="1.2" fill="currentColor" stroke="none"/>',
  expand:'<path d="M3 9V4a1 1 0 0 1 1-1h5m6 0h5a1 1 0 0 1 1 1v5M3 15v5a1 1 0 0 0 1 1h5m6 0h5a1 1 0 0 0 1-1v-5"/>',
  collapse:'<path d="M9 3v6H3m12-6v6h6M9 21v-6H3m12 0h-6v6"/>',
  folder:'<path d="M3 18V5a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v2"/><path d="M2.9 18.5 5 11a1.5 1.5 0 0 1 1.5-1H21a1.4 1.4 0 0 1 1.4 1.8l-2 7A1.6 1.6 0 0 1 19 20H4.5a1.6 1.6 0 0 1-1.6-1.5Z"/>',
  moon:'<path d="M20.6 14.1A9 9 0 0 1 9.9 3.4a9 9 0 1 0 10.7 10.7Z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  reset:'<path d="M3 5v6h6M3.4 10.5a8.7 8.7 0 1 1 1.7 7.1"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  minus:'<path d="M5 12h14"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  drag:'<path d="M8 13V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v7a7 7 0 0 1-7 7c-2.5 0-4.4-.8-6-3l-4.5-6c-1-1.7 1.3-3.1 2.6-1.9L8 14"/>',
  mouse:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>',
  mail:'<rect x="2" y="4.5" width="20" height="15" rx="3"/><path d="m3 6 9 7 9-7"/>',
  person:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-5h4a6 6 0 0 1 6 5v2"/>',
  pin:'<circle cx="12" cy="12" r="6" fill="currentColor" stroke="none"/>'
}
export const icon = (name) => '<svg class="icon" width="22" height="22" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9">'+glyphs[name]+'</svg>'
