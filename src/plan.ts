import { TALENT_MORA, ascensionCost, fusionChain, talentLevelCost, type BookSeries, type Character } from './lib/gameData'
import {
  TIERS, daysToFinish, daysUntilOpen, deficit, isOpen, levelBook, toEquivalent, zero,
  type Tier, type TierCounts,
} from './lib/game'

/** Goal for one character: level, and normal attack / skill / burst levels. */
export type TargetLevels = { level: number; talents: [number, number, number] }
export const DEFAULT_TARGET: TargetLevels = { level: 90, talents: [9, 9, 9] }
/** Levels a target can name: ascension caps, where materials change. */
export const LEVEL_STEPS = [20, 40, 50, 60, 70, 80, 90]

/**
 * The target actually planned: never below what the character already has, so
 * a stale goal (character levelled in game since) reads as done, not negative.
 */
export function effectiveTarget(c: Character, t: TargetLevels | undefined): TargetLevels {
  const base = t ?? DEFAULT_TARGET
  return {
    level: Math.max(c.level, base.level),
    talents: base.talents.map((v, i) => Math.max(c.talents[i], v)) as TargetLevels['talents'],
  }
}

/** Books of one series for one character. Most characters use one series; Travelers rotate three. */
export type BookPlan = {
  series: BookSeries
  need: TierCounts
  owned: TierCounts
  missing: TierCounts
  /** Domain open today. */
  open: boolean
  /** Days until the domain reopens (0 when open today). */
  reopensIn: number
}

export type Plan = {
  character: Character
  target: TargetLevels
  /** Some missing book can be farmed today. */
  openToday: boolean
  /** Days until a domain with missing books reopens, when none is open today. */
  reopensIn: number
  /** One entry per book series the remaining talent levels use, in talent order. */
  books: BookPlan[]
  /** What +1/+3 act on: today's series, highest tier still missing. */
  focus: { series: BookSeries; tier: Tier } | null
  progress: number
  eta: number
  /** Ascension materials for the phases still ahead, by material id. */
  ascension: MaterialLine[]
  /**
   * Everything to gather besides books: ascension plus talent items (enemy
   * drops, weekly boss, crown). One line per id, since both draw on one stock.
   */
  materials: MaterialLine[]
  /** Phase now and phase the target level requires. */
  phase: { from: number; to: number }
  /** Mora for the remaining ascensions plus talent level-ups (not character EXP). */
  mora: number
  done: boolean
}

/** `missing` counts what lower tiers cannot cover by fusion (3 -> 1), like books. */
export type MaterialLine = { id: number; need: number; owned: number; missing: number }

/** Lines for a need map, each fusion chain kept together, lowest tier first. */
function materialLines(need: Map<number, number>, stock: Record<string, number>): MaterialLine[] {
  const lines: MaterialLine[] = []
  const seen = new Set<number>()
  for (const id of need.keys()) {
    const chain = fusionChain(id)
    if (seen.has(chain[0])) continue
    seen.add(chain[0])
    let carry = 0
    for (const tier of chain) {
      const owned = stock[materialKey(tier)] ?? 0
      const n = need.get(tier) ?? 0
      const diff = owned + carry - n
      if (n > 0) lines.push({ id: tier, need: n, owned, missing: Math.max(0, -diff) })
      carry = diff > 0 ? Math.floor(diff / 3) : 0
    }
  }
  return lines
}

/** Level cap of each ascension phase: phase p allows up to PHASE_CAP[p]. */
const PHASE_CAP = [20, 40, 50, 60, 70, 80, 90]
export const phaseFor = (level: number) => {
  const p = PHASE_CAP.findIndex((cap) => level <= cap)
  return p === -1 ? 6 : p
}
export const materialKey = (id: number) => `m:${id}`

export const stockKey = (series: BookSeries, tier: Tier) => `${series}:${tier}`

/** Books per series to take each talent from `from` to `to`, keyed in first-use order. */
function booksBySeries(c: Character, from: readonly number[], to: readonly number[]) {
  const out = new Map<BookSeries, TierCounts>()
  for (const [i, lv] of from.entries()) {
    for (let l = lv; l < to[i]; l++) {
      const { series } = talentLevelCost(c.key, i, l)
      const [tier, n] = levelBook(l)
      const counts = out.get(series) ?? zero()
      counts[tier] += n
      out.set(series, counts)
    }
  }
  return out
}

export function planFor(
  character: Character,
  target: TargetLevels,
  stock: Record<string, number>,
  weekday: number,
): Plan {
  const books: BookPlan[] = [...booksBySeries(character, character.talents, target.talents)].map(([series, need]) => {
    const owned = Object.fromEntries(TIERS.map((t) => [t, stock[stockKey(series, t)] ?? 0])) as TierCounts
    return {
      series, need, owned,
      missing: deficit(need, owned),
      open: isOpen(series, weekday),
      reopensIn: daysUntilOpen(series, weekday),
    }
  })
  const left = books.filter((b) => toEquivalent(b.missing) > 0)
  const missingEq = left.reduce((sum, b) => sum + toEquivalent(b.missing), 0)
  const totalEq = [...booksBySeries(character, [1, 1, 1], target.talents).values()]
    .reduce((sum, c) => sum + toEquivalent(c), 0)
  const today = left.find((b) => b.open)
  const focusTier = today && [...TIERS].reverse().find((t) => today.missing[t] > 0)
  const levelDone = character.level >= target.level

  // Ascension: every phase between the current one and the one the target
  // level needs. Stock is shared, so one item can count toward several cards.
  const phase = { from: character.ascension, to: Math.max(character.ascension, phaseFor(target.level)) }
  const ascNeed = new Map<number, number>()
  let mora = 0
  for (const p of ascensionCost(character.key).slice(phase.from, phase.to)) {
    mora += p.mora
    for (const [id, n] of p.items) ascNeed.set(id, (ascNeed.get(id) ?? 0) + n)
  }
  const ascension = materialLines(ascNeed, stock)
  const allNeed = new Map(ascNeed)
  for (const [i, lv] of character.talents.entries()) {
    for (let l = lv; l < target.talents[i]; l++) {
      mora += TALENT_MORA[l - 1] ?? 0
      for (const [id, n] of talentLevelCost(character.key, i, l).items) allNeed.set(id, (allNeed.get(id) ?? 0) + n)
    }
  }
  const materials = materialLines(allNeed, stock)
  // Nothing left to farm: books, level, and every other material in stock.
  const done = missingEq === 0 && levelDone && materials.every((m) => m.missing === 0)
  return {
    character,
    target,
    openToday: today !== undefined,
    reopensIn: today || left.length === 0 ? 0 : Math.min(...left.map((b) => b.reopensIn)),
    books,
    focus: today && focusTier ? { series: today.series, tier: focusTier } : null,
    progress: totalEq === 0 ? 1 : (totalEq - missingEq) / totalEq,
    // Series farm on different days, so they progress in parallel: the slowest one sets the date.
    eta: Math.max(0, ...left.map((b) => daysToFinish(toEquivalent(b.missing), b.series, weekday))),
    ascension,
    materials,
    phase,
    mora,
    done,
  }
}

/** Farmable today first (closest to goal first), then by reopening day, finished last. */
export function sortPlans(plans: Plan[]): Plan[] {
  const rank = (p: Plan) => (p.done ? 2 : p.openToday && p.focus ? 0 : 1)
  return [...plans].sort(
    (a, b) => rank(a) - rank(b) || a.reopensIn - b.reopensIn || b.progress - a.progress,
  )
}
