// Two screens, so a tiny history router instead of a dependency. The Worker's
// SPA fallback and the service worker serve index.html for any deep link.
import { useSyncExternalStore } from 'react'

export type Route = { name: 'today' } | { name: 'roster' } | { name: 'profile'; key: string }

const PROFILE = /^\/perso\/(\d+(?:-\d+)?)\/?$/

export function parseRoute(path: string): Route {
  const m = PROFILE.exec(path)
  if (m) return { name: 'profile', key: m[1] }
  return /^\/persos\/?$/.test(path) ? { name: 'roster' } : { name: 'today' }
}

export const profilePath = (key: string) => `/perso/${key}`
export const ROSTER_PATH = '/persos'

if (typeof history !== 'undefined') history.scrollRestoration = 'manual'

const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export function navigate(path: string) {
  if (path === location.pathname) return
  // Remember the list's scroll, restored when the user comes back to it.
  history.replaceState({ ...(history.state as object | null), y: scrollY }, '')
  history.pushState({ app: true }, '', path)
  emit()
  scrollTo({ top: 0 })
}

/** Back to the page the user came from (it keeps its scroll), or to `fallback` on a direct visit. */
export function goBack(fallback = '/') {
  if ((history.state as { app?: boolean } | null)?.app) history.back()
  else { history.replaceState(null, '', fallback); emit() }
}

function subscribe(l: () => void) {
  listeners.add(l)
  addEventListener('popstate', l)
  return () => { listeners.delete(l); removeEventListener('popstate', l) }
}

export function useRoute(): Route {
  const path = useSyncExternalStore(subscribe, () => location.pathname)
  return parseRoute(path)
}

/** Plain left clicks navigate in place; modified clicks keep the browser's behaviour (new tab...). */
export function onLinkClick(e: React.MouseEvent<HTMLAnchorElement>) {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  navigate(e.currentTarget.pathname)
}
