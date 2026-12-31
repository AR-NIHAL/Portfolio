import { profile } from './data'

export const titles = {
  home: 'Home',
  about: 'About Me',
  work: 'Portfolio',
  resume: 'Resume.pdf',
  contact: 'Contact',
  network: 'Network',
  trash: 'Recycle Bin',
  winamp: 'Winamp',
  project: 'Project',
  info: 'About this portfolio',
  shutdown: 'Shut Down',
  arcade: 'Boss Rush XP',
}
export type AppId = keyof typeof titles
export type Launch = (id: AppId, project?: number) => void
// The order on the desktop and in Start is independent of the title registry.
export const startApps = ['home', 'about', 'work', 'resume', 'contact'] as const satisfies readonly AppId[]
export const icons = [...startApps, 'network', 'trash', 'winamp'] as const satisfies readonly AppId[]
export const phoneWidth = 720

const translated: Partial<Record<AppId, string>> = {
  home: 'হোম',
  about: 'আমার কথা',
  work: 'পোর্টফোলিও',
  resume: 'জীবনবৃত্তান্ত',
  contact: 'যোগাযোগ',
  network: 'নেটওয়ার্ক',
  trash: 'রিসাইকেল বিন',
  info: 'পোর্টফোলিও সম্পর্কে',
  shutdown: 'বন্ধ করুন',
}

export type Language = 'EN' | 'BN'
export function appName(id: AppId, language: Language) {
  return (language === 'BN' && translated[id]) || titles[id]
}

export type Frame = {
  id: AppId
  left: number
  top: number
  width: number
  height: number
  minimized: boolean
  maximized: boolean
  z: number
}
const dialogSizes = {
  info: [418, 216],
  shutdown: [420, 150],
  resume: [420, 204],
}
const phoneDialogHeights = { info: 248, shutdown: 208, resume: 248 }
export const isDialog = (id: AppId): id is keyof typeof dialogSizes => Object.hasOwn(dialogSizes, id)
export const label = (id: AppId) =>
  id === 'home' || id === 'about'
    ? titles[id] + ' - ' + profile.name
    : id === 'resume'
      ? 'File Download'
      : titles[id]

export function constrain(frame: Frame, w: number, h: number) {
  // Phone dialogs cannot be dragged. Re-center after rotation and leave room
  // for the taller title bar, wrapped descriptions and touch controls.
  if (w <= phoneWidth && isDialog(frame.id)) {
    const width = Math.min(dialogSizes[frame.id][0], w)
    const height = Math.min(phoneDialogHeights[frame.id], h)
    return { ...frame, width, height, left: Math.round((w - width) / 2), top: Math.round((h - height) / 2) }
  }
  const width = Math.min(Math.max(frame.width, isDialog(frame.id) || frame.id === 'winamp' ? 285 : 360), w)
  const height = Math.min(Math.max(frame.height, frame.id === 'arcade' ? 260 : 130), h)
  return {
    ...frame,
    width,
    height,
    left: Math.max(0, Math.min(w - width, frame.left)),
    top: Math.max(0, Math.min(h - height, frame.top)),
  }
}

// Keep the taskbar heights and breakpoint aligned with desktop.css.
export function initial(id: AppId, z = 1, w = innerWidth, viewportHeight = innerHeight): Frame {
  const h = Math.max(0, viewportHeight - (w <= phoneWidth ? 48 : 30))
  const main =
    w >= 1180 ? Math.min(1060, Math.max(720, Math.round((w - 100) * 0.64))) : w - (w <= 900 ? 112 : 140)
  const tall = Math.min(h - 24, 960)
  const sizes: Record<AppId, number[]> = {
    home: [main, tall, w >= 1180 ? 116 : w <= 900 ? 100 : 116, 12],
    about: [Math.min(800, w - 115), tall, 100, 12],
    work: [Math.max(730, main), Math.min(h - 64, 800), w - main - 40, 24],
    contact: [650, 486],
    ...dialogSizes,
    network: [455, 320],
    trash: [570, 355],
    winamp: [370, 244, w - 390, 24],
    project: [900, tall, Math.max(0, w - 948), 14],
    arcade: [640, 500],
  }
  const [width, height, left = Math.round((w - width) / 2), top = Math.round((h - height) / 2)] = sizes[id]
  return constrain({ id, width, height, left, top, z, minimized: false, maximized: false }, w, h)
}

export function topFrame(frames: Frame[]) {
  return frames.filter((f) => !f.minimized).sort((a, b) => b.z - a.z)[0]?.id
}

export function openFrame(frames: Frame[], id: AppId, z: number) {
  return frames.some((frame) => frame.id === id)
    ? frames.map((frame) => frame.id === id ? { ...frame, minimized: false, z } : frame)
    : [...frames, initial(id, z)]
}
