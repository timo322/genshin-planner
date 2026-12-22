import { TALENT_MORA, ascensionCost, talentItems, type Character } from './lib/gameData'
import {
  TIERS, bookCost, daysToFinish, daysUntilOpen, deficit, isOpen, toEquivalent,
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

export type Plan = {
  character: Character
  target: TargetLevels
  openToday: boolean
  /** Days until the domain reopens, when closed today. */
  reopensIn: number
  need: TierCounts
  owned: TierCounts
  missing: TierCounts
  /** Highest tier still missing: the one +1/+3 act on. */
  focus: Tier | null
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

export type MaterialLine = { id: number; need: number; owned: number }

/** Lines for a need map: owned from stock, each family (shared id prefix) kept together. */
function materialLines(need: Map<number, number>, stock: Record<string, number>): MaterialLine[] {
  const families = [...new Set([...need.keys()].map((id) => Math.floor(id / 10)))]
  return [...need]
    .map(([id, n]) => ({ id, need: n, owned: stock[materialKey(id)] ?? 0 }))
    .sort((a, b) => families.indexOf(Math.floor(a.id / 10)) - families.indexOf(Math.floor(b.id / 10)) || a.id - b.id)
}

/** Level cap of each ascension phase: phase p allows up to PHASE_CAP[p]. */
const PHASE_CAP = [20, 40, 50, 60, 70, 80, 90]
export const phaseFor = (level: number) => {
  const p = PHASE_CAP.findIndex((cap) => level <= cap)
  return p === -1 ? 6 : p
}
export const materialKey = (id: number) => `m:${id}`

export const stockKey = (c: Character, tier: Tier) => `${c.series}:${tier}`

export function planFor(
  character: Character,
  target: TargetLevels,
  stock: Record<string, number>,
  weekday: number,
): Plan {
  const need = bookCost(character.talents, target.talents)
  const owned = Object.fromEntries(TIERS.map((t) => [t, stock[stockKey(character, t)] ?? 0])) as TierCounts
  const missing = deficit(need, owned)
  const missingEq = toEquivalent(missing)
  const totalEq = toEquivalent(bookCost([1, 1, 1], target.talents))
  const levelDone = character.level >= target.level

  // Ascension: every phase between the current one and the one the target
  // level needs. Stock is shared, so one item can count toward several cards.
  const phase = { from: character.ascension, to: Math.max(character.ascension, phaseFor(target.level)) }
  const ascNeed = new Map<number, number>()
  let mora = 0
  for (const p of ascensionCost(character.id).slice(phase.from, phase.to)) {
    mora += p.mora
    for (const [id, n] of p.items) ascNeed.set(id, (ascNeed.get(id) ?? 0) + n)
  }
  const ascension = materialLines(ascNeed, stock)
  const allNeed = new Map(ascNeed)
  const perLevel = talentItems(character.id)
  for (const [i, lv] of character.talents.entries()) {
    for (let l = lv; l < target.talents[i]; l++) {
      mora += TALENT_MORA[l - 1] ?? 0
      for (const [id, n] of perLevel[l - 1] ?? []) allNeed.set(id, (allNeed.get(id) ?? 0) + n)
    }
  }
  const materials = materialLines(allNeed, stock)
  // Nothing left to farm: books, level, and every other material in stock.
  const done = missingEq === 0 && levelDone && materials.every((m) => m.owned >= m.need)
  const focus = [...TIERS].reverse().find((t) => missing[t] > 0) ?? null
  return {
    character,
    target,
    openToday: isOpen(character.series, weekday),
    reopensIn: daysUntilOpen(character.series, weekday),
    need,
    owned,
    missing,
    focus,
    progress: totalEq === 0 ? 1 : (totalEq - missingEq) / totalEq,
    eta: daysToFinish(missingEq, character.series, weekday),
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
