// Two screens, so a tiny history router instead of a dependency. The Worker's
// SPA fallback and the service worker serve index.html for any deep link.
import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'

export type Route = { name: 'today' } | { name: 'roster' } | { name: 'week' } | { name: 'banners' } | { name: 'calc' } | { name: 'profile'; key: string }

const PROFILE = /^\/perso\/(\d+(?:-\d+)?)\/?$/

export function parseRoute(path: string): Route {
  const m = PROFILE.exec(path)
  if (m) return { name: 'profile', key: m[1] }
  if (/^\/persos\/?$/.test(path)) return { name: 'roster' }
  if (/^\/semaine\/?$/.test(path)) return { name: 'week' }
  if (/^\/bannieres\/?$/.test(path)) return { name: 'banners' }
  if (/^\/calcul\/?$/.test(path)) return { name: 'calc' }
  return { name: 'today' }
}

export const profilePath = (key: string) => `/perso/${key}`
export const ROSTER_PATH = '/persos'
export const WEEK_PATH = '/semaine'
export const BANNERS_PATH = '/bannieres'
export const CALC_PATH = '/calcul'

if (typeof history !== 'undefined') history.scrollRestoration = 'manual'

const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export function navigate(path: string) {
  if (path === location.pathname + location.search) return
  // Remember the list's scroll, restored when the user comes back to it.
  history.replaceState({ ...(history.state as object | null), y: scrollY }, '')
  history.pushState({ app: true }, '', path)
  withTransition(() => { emit(); scrollTo({ top: 0 }) })
}

/**
 * Swap pages inside a View Transition where the browser has them: the old
 * page fades out as the new one rises, and an element named `hero-card` on
 * both pages (a roster card, the profile card) morphs from one to the other.
 */
function withTransition(update: () => void) {
  const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduce || typeof document === 'undefined' || !document.startViewTransition) return update()
  const vt = document.startViewTransition(() => flushSync(update))
  vt.finished.finally(() => document.querySelectorAll<HTMLElement>('[data-vt-hero]').forEach((el) => {
    el.style.viewTransitionName = ''
    delete el.dataset.vtHero
  }))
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
  // A card that opens a profile morphs into the profile's card.
  const hero = e.currentTarget.querySelector<HTMLElement>('[data-vt-source]')
  if (hero) { hero.style.viewTransitionName = 'hero-card'; hero.dataset.vtHero = '' }
  navigate(e.currentTarget.pathname + e.currentTarget.search)
}
