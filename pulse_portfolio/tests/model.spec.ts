import { test, expect } from '@playwright/test'
import { projects } from '../src/data'
import { readRoute, routeHash } from '../src/navigation'
import { constrain, icons, initial, isDialog, openFrame, titles, topFrame, type AppId } from '../src/windows'

test('URLs use permanent project IDs and route safely on invalid input', () => {
  projects.forEach((p, index) => {
    const hash = '#/project/' + p.id
    expect(routeHash('project', index)).toBe(hash)
    expect(readRoute(hash)).toEqual({ id: 'project', index })
  })
  for (const hash of ['#/project', '#/project/0', '#/project/NaN', '#/project/-9', '#/project/1.5']) {
    expect(readRoute(hash)).toEqual({ id: 'project', index: 0 })
  }
  expect(readRoute('#/constructor').id).toBe('home')
  expect(readRoute('#/nonexistent').id).toBe('home')
  expect(readRoute('', false).id).toBeUndefined()
  expect(readRoute('#/home', false).id).toBe('home')
  expect(readRoute(routeHash()).id).toBeUndefined()
  for (const id of icons) expect(readRoute(routeHash(id)).id).toBe(id)
})

test('every window fits the work area, including both sides of the mobile breakpoint', () => {
  for (const id of Object.keys(titles) as AppId[]) {
    for (const [w, h] of [[320, 568], [568, 320], [720, 540], [721, 540], [844, 390], [1366, 720], [1920, 1080]]) {
      const height = h - (w <= 720 ? 48 : 30)
      const frame = initial(id, 1, w, h)
      const dragged = constrain({ ...frame, left: -1100, top: 2000 }, w, height)
      for (const f of [frame, dragged]) {
        expect(f.left).toBeGreaterThanOrEqual(0)
        expect(f.top).toBeGreaterThanOrEqual(0)
        expect(f.left + f.width).toBeLessThanOrEqual(w)
        expect(f.top + f.height).toBeLessThanOrEqual(height)
        if (w <= 720 && isDialog(id)) {
          expect(f.left).toBe(Math.round((w - f.width) / 2))
          expect(f.top).toBe(Math.round((height - f.height) / 2))
        }
      }
    }
  }
})

test('restoring an existing window preserves its bounds and brings it to the front', () => {
  const home = { ...initial('home', 2, 1440, 900), left: 81, minimized: true }
  const about = initial('about', 3, 1440, 900)
  const frames = [home, about]
  expect(topFrame(frames)).toBe('about')
  const restored = openFrame(frames, 'home', 4)
  expect(restored).toEqual([{ ...home, minimized: false, z: 4 }, about])
  expect(topFrame(restored)).toBe('home')
  expect(home.minimized).toBe(true)
  expect(topFrame([home])).toBeUndefined()
})
