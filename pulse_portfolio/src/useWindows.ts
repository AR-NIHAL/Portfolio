import { useEffect, useRef, useState, type PointerEvent as Pointer } from 'react'
import { navigate, readRoute } from './navigation'
import { projects } from './data'
import { getPreference } from './preferences'
import { initial, constrain, topFrame, isDialog, openFrame, phoneWidth } from './windows'
import type { Frame, AppId, Launch } from './windows'

function currentRoute() {
  return readRoute(location.hash, getPreference('showHome') !== 'no')
}

function firstWindows() {
  const { id } = currentRoute()
  return id ? [initial(id)] : []
}

// Own window state in one place. Minimized frames stay mounted, while closing
// removes the component and its state. Each app has at most one frame.
export function useWindows(dismiss: () => void) {
  const [frames, setFrames] = useState(firstWindows)
  const [project, setProject] = useState(() => currentRoute().index)
  const z = useRef(2)
  const area = useRef<HTMLElement>(null)
  const active = topFrame(frames)

  function update(id: AppId, change: Partial<Frame>) {
    setFrames((fs) => fs.map((f) => (f.id === id ? { ...f, ...change } : f)))
  }

  const launch: Launch = (id, index = project) => {
    dismiss()
    const selected = projects[index] ? index : 0
    if (id === 'project') setProject(selected)
    const level = ++z.current
    setFrames((fs) => openFrame(fs, id, level))
    navigate(id, selected)
  }

  function hide(id: AppId, close = false) {
    const next = close
      ? frames.filter((f) => f.id !== id)
      : frames.map((f) => (f.id === id ? { ...f, minimized: true } : f))
    setFrames(next)
    navigate(topFrame(next), project, true)
  }
  function focus(f: Frame) {
    if (f.id !== active) {
      update(f.id, { z: ++z.current })
      navigate(f.id, project, true)
    }
  }
  function toggleMax(f: Frame) {
    if (!isDialog(f.id) && f.id !== 'winamp') update(f.id, { maximized: !f.maximized })
  }

  function reset(restart: boolean) {
    dismiss()
    history.replaceState(null, '', location.pathname + location.search)
    setFrames(restart ? firstWindows() : [])
    setProject(0)
  }

  function move(e: Pointer, f: Frame, resize = false) {
    if (e.button !== 0 || f.maximized || innerWidth <= phoneWidth || (e.target as HTMLElement).closest('button'))
      return
    const { clientX: x, clientY: y, currentTarget: target, pointerId } = e
    target.setPointerCapture(pointerId)
    const drag = (event: Event) => {
      const dx = (event as PointerEvent).clientX - x,
        dy = (event as PointerEvent).clientY - y
      const { clientWidth: w, clientHeight: h } = area.current!
      const change = resize
        ? { width: Math.min(w - f.left, f.width + dx), height: Math.min(h - f.top, f.height + dy) }
        : { left: f.left + dx, top: f.top + dy }
      const { left, top, width, height } = constrain({ ...f, ...change }, w, h)
      update(f.id, { left, top, width, height })
    }
    target.addEventListener('pointermove', drag)
    target.addEventListener('lostpointercapture', () => target.removeEventListener('pointermove', drag), {
      once: true,
    })
  }
  useEffect(() => {
    let small = innerWidth <= phoneWidth
    const resize = () => {
      const toDesktop = small && innerWidth > phoneWidth
      small = innerWidth <= phoneWidth
      setFrames((fs) =>
        fs.map((f) => {
          if (toDesktop) return { ...initial(f.id, f.z), maximized: f.maximized, minimized: f.minimized }
          if (small && !isDialog(f.id) && f.id !== 'winamp') return f
          return constrain(f, area.current!.clientWidth, area.current!.clientHeight)
        }),
      )
    }

    const restoreFromHistory = () => {
      // Restoring a history entry must not push a new one. Doing so would
      // erase Forward, especially when Back returns to the bare root URL.
      dismiss()
      const { id, index } = currentRoute()
      if (!id) {
        setFrames(fs => fs.map(f => ({ ...f, minimized: true })))
        return
      }
      if (id === 'project') setProject(index)
      const level = ++z.current
      setFrames(fs => openFrame(fs, id, level))
    }
    window.addEventListener('resize', resize)
    window.addEventListener('popstate', restoreFromHistory)
    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('popstate', restoreFromHistory)
    }
  }, [dismiss])

  return { area, frames, active, project, launch, hide, focus, toggleMax, move, reset }
}
