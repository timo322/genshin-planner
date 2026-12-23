// Game rules for the "Today" screen: server time, daily reset, domain schedule,
// talent-book costs and resin regeneration.

import { seriesDays, type BookSeries, type Tier } from './gameData'

export type { BookSeries, Element, Tier } from './gameData'
export type Server = 'america' | 'europe' | 'asia' | 'tw_hk_mo'

export const TIERS: Tier[] = ['teachings', 'guide', 'philosophies']
const TIER_WEIGHT: Record<Tier, number> = { teachings: 1, guide: 3, philosophies: 9 }

/** UTC offset in hours. Genshin servers ignore daylight saving time. */
const SERVER_OFFSET: Record<Server, number> = { america: -5, europe: 1, asia: 8, tw_hk_mo: 8 }
const RESET_HOUR = 4

/** First digit of the UID names the server. Returns null for unknown prefixes. */
export function serverFromUid(uid: string): Server | null {
  if (!/^[1-9]\d{8,9}$/.test(uid)) return null
  const first = uid.length === 10 ? uid[0] + uid[1] : uid[0]
  if (first === '6') return 'america'
  if (first === '7') return 'europe'
  if (first === '8' || first === '18') return 'asia'
  if (first === '9') return 'tw_hk_mo'
  return null
}

/** Game weekday (0 = Sunday) for the server, where a day starts at 04:00 server time. */
export function gameWeekday(server: Server, now: Date): number {
  const shifted = now.getTime() + (SERVER_OFFSET[server] - RESET_HOUR) * 3_600_000
  return new Date(shifted).getUTCDay()
}

/** Next daily reset as a real instant. */
export function nextReset(server: Server, now: Date): Date {
  const shifted = new Date(now.getTime() + (SERVER_OFFSET[server] - RESET_HOUR) * 3_600_000)
  const startOfGameDay = Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate())
  return new Date(startOfGameDay + 86_400_000 - (SERVER_OFFSET[server] - RESET_HOUR) * 3_600_000)
}

/** Open on its two weekdays (from genshin-db) and on Sunday, when every domain is. */
export function isOpen(series: BookSeries, weekday: number): boolean {
  return weekday === 0 || seriesDays(series).includes(weekday)
}

/** Days until the series opens again (0 = today). */
export function daysUntilOpen(series: BookSeries, weekday: number): number {
  for (let d = 0; d < 7; d++) if (isOpen(series, (weekday + d) % 7)) return d
  return 0
}

/**
 * Book cost to raise one talent from level L to L+1, indexed by L (1..9). The
 * same for every character; scripts/build-game-data.mjs fails if genshin-db
 * ever disagrees.
 */
const LEVEL_COST: Record<number, [Tier, number]> = {
  1: ['teachings', 3], 2: ['guide', 2], 3: ['guide', 4], 4: ['guide', 6], 5: ['guide', 9],
  6: ['philosophies', 4], 7: ['philosophies', 6], 8: ['philosophies', 12], 9: ['philosophies', 16],
}

/** Tier and count of the book to raise a talent from `level` to level + 1. */
export const levelBook = (level: number): [Tier, number] => LEVEL_COST[level]

export type TierCounts = Record<Tier, number>
export const zero = (): TierCounts => ({ teachings: 0, guide: 0, philosophies: 0 })

/** Books to raise each talent to its own target (same index in both arrays). */
export function bookCost(talents: readonly number[], targets: readonly number[]): TierCounts {
  const out = zero()
  for (const [i, from] of talents.entries()) {
    for (let lv = from; lv < targets[i]; lv++) {
      const [tier, n] = LEVEL_COST[lv]
      out[tier] += n
    }
  }
  return out
}

/** Deficit per tier after crafting surplus upward (3 lower = 1 higher). */
export function deficit(need: TierCounts, owned: TierCounts): TierCounts {
  const out = zero()
  let carry = 0
  for (const tier of TIERS) {
    const have = owned[tier] + carry
    const diff = have - need[tier]
    out[tier] = Math.max(0, -diff)
    carry = diff > 0 ? Math.floor(diff / 3) : 0
  }
  return out
}

export const toEquivalent = (c: TierCounts) =>
  TIERS.reduce((sum, t) => sum + c[t] * TIER_WEIGHT[t], 0)

/** Average yield of one Lv. IV talent domain run, in teachings-equivalent. */
export const RUN_YIELD = 2.2 * 1 + 1.97 * 3 + 0.23 * 9
export const RUN_COST = 20
export const DAILY_RESIN = 180

/**
 * Calendar days until the deficit is farmed, assuming the daily resin goes to
 * this series on every day it is open. 0 = done today.
 */
export function daysToFinish(deficitEq: number, series: BookSeries, weekday: number): number {
  if (deficitEq <= 0) return 0
  let farmDays = Math.ceil(Math.ceil(deficitEq / RUN_YIELD) / (DAILY_RESIN / RUN_COST))
  for (let d = 0; d < 365; d++) {
    if (isOpen(series, (weekday + d) % 7)) farmDays--
    if (farmDays <= 0) return d
  }
  return 365
}

// Resin: 200 max, +1 every 8 minutes.
export const RESIN_MAX = 200
const RESIN_MS = 8 * 60_000

export type ResinSnapshot = { value: number; at: number }

export function currentResin(s: ResinSnapshot, now: number): number {
  // `now` may come from a UI tick slightly older than the snapshot: clamp to 0.
  return Math.min(RESIN_MAX, s.value + Math.floor(Math.max(0, now - s.at) / RESIN_MS))
}

export function resinFullAt(s: ResinSnapshot): number {
  return s.at + Math.max(0, RESIN_MAX - s.value) * RESIN_MS
}
