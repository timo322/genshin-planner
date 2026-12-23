// Browsing helpers shared by the search palette, the roster and profiles.
import { ROSTER, type RosterEntry } from './gameData'
import { readStored, writeStored } from './storage'

export const RECENT_KEY = 'gp.recent'
const RECENT_MAX = 8

/** Remember a profile visit, newest first, without duplicates. */
export function rememberVisit(key: string) {
  const list = readStored<string[]>(RECENT_KEY, [])
  writeStored(RECENT_KEY, [key, ...list.filter((k) => k !== key)].slice(0, RECENT_MAX))
}

const byKey = new Map(ROSTER.map((c) => [c.key, c]))
export const entriesOf = (keys: string[]) => keys.flatMap((k) => byKey.get(k) ?? [])

/** Roster order of the profile pages: newest release first, like the roster. */
const ORDER = [...ROSTER].sort((a, b) => Number(b.version) - Number(a.version) || a.name.en.localeCompare(b.name.en))

/** The characters before and after `key` in roster order (wrapping around). */
export function neighbours(key: string): [RosterEntry, RosterEntry] | null {
  const i = ORDER.findIndex((c) => c.key === key)
  if (i < 0) return null
  return [ORDER[(i - 1 + ORDER.length) % ORDER.length], ORDER[(i + 1) % ORDER.length]]
}

/**
 * Characters close to `key`: teammates from its guide first, then the same
 * element, then the same weapon type; newest first within each group.
 */
export function similar(key: string, teammates: string[], count = 6): RosterEntry[] {
  const self = byKey.get(key)
  if (!self) return []
  const score = (c: RosterEntry) =>
    (teammates.includes(c.key) ? 4 : 0) + (c.element === self.element ? 2 : 0) + (c.weapon === self.weapon ? 1 : 0)
  return ORDER.filter((c) => c.key !== key && !c.key.includes('-') && score(c) > 0)
    .map((c, i) => ({ c, s: score(c), i }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, count)
    .map((x) => x.c)
}

/** Latest game version in the data. */
export const DATA_VERSION = ORDER[0]?.version ?? ''

/** Accent- and case-insensitive match. */
export const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
