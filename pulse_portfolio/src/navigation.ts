import { projects } from './data'
import { titles, type AppId } from './windows'

// URL IDs are permanent. The UI uses zero-based positions for Next, TV and sorting.
export function readRoute(hash: string, showHome = true): { id?: AppId; index: number } {
  if (hash === '#/desktop' || (!hash && !showHome)) return { index: 0 }
  const [, name, number] = hash.split('/')
  const id = Object.hasOwn(titles, name) ? name as AppId : 'home'
  const index = id === 'project' ? projects.findIndex(p => p.id === Number(number)) : 0
  return { id, index: Math.max(0, index) }
}

export function routeHash(id?: AppId, index = 0) {
  if (id === 'project') return '#/project/' + (projects[index] ?? projects[0]).id
  return '#/' + (id ?? 'desktop')
}

export function navigate(id?: AppId, index = 0, replace = false) {
  const next = routeHash(id, index)
  if (location.hash !== next) history[replace ? 'replaceState' : 'pushState'](null, '', next)
}
