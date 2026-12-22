import {
  BOOK_CRAFT_MORA, TALENT_MORA, ascensionCost, fusionChain, material, talentLevelCost, weaponAscensionCost,
  type BookSeries, type Character,
} from './lib/gameData'
import {
  TIERS, daysToFinish, daysUntilOpen, deficit, isOpen, levelBook, toEquivalent, zero,
  type Tier, type TierCounts,
} from './lib/game'

/** Goal for one character: level, and normal attack / skill / burst levels. */
export type TargetLevels = {
  level: number
  talents: [number, number, number]
  /** Weapon level goal; absent = follow the character's level goal. */
  weapon?: number
}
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
    ...(base.weapon !== undefined && { weapon: base.weapon }),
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
  /** Something missing can be farmed today: books, or a weapon domain material. */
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
  /** Part of `mora` spent crafting stock surplus up a tier. */
  craftMora: number
  /** Equipped weapon's level goal (the character's, capped by the weapon) and phases, when known. */
  weapon: { target: number; phase: { from: number; to: number } } | null
  /** Weapon domain materials still missing whose domain is open today. */
  weaponToday: number
  /** Phase now and phase the target level requires. */
  phase: { from: number; to: number }
  /** Mora for the remaining ascensions plus talent level-ups (not character EXP). */
  mora: number
  done: boolean
}

/** `missing` counts what lower tiers cannot cover by fusion (3 -> 1), like books. */
export type MaterialLine = {
  id: number; need: number; owned: number; missing: number
  /** Weapon domain material whose domain is open today. */
  domainToday?: boolean
}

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
  // Weapon: its own goal if set, else the character's, up to the weapon's cap. Its items share the
  // stock (enemy drops overlap with the character's), so they join one list.
  const w = character.weapon
  let weapon: Plan['weapon'] = null
  if (w) {
    const goal = Math.max(w.level, Math.min(target.weapon ?? target.level, w.maxLevel))
    weapon = { target: goal, phase: { from: w.ascension, to: Math.max(w.ascension, phaseFor(goal)) } }
    for (const p of weaponAscensionCost(w.id).slice(weapon.phase.from, weapon.phase.to)) {
      mora += p.mora
      for (const [id, n] of p.items) allNeed.set(id, (allNeed.get(id) ?? 0) + n)
    }
  }
  const domainOpen = (id: number) => {
    const days = material(id)?.days
    return days !== undefined && (weekday === 0 || days.includes(weekday))
  }
  const materials = materialLines(allNeed, stock).map((m) => (domainOpen(m.id) ? { ...m, domainToday: true } : m))
  const weaponToday = materials.filter((m) => m.missing > 0 && m.domainToday).length
  // Crafting the surplus up (3 -> 1) costs mora per item made.
  const crafted = (need: number, owned: number, missing: number) => Math.max(0, need - owned) - missing
  let craftMora = 0
  for (const b of books) {
    craftMora += crafted(b.need.guide, b.owned.guide, b.missing.guide) * BOOK_CRAFT_MORA.guide
    craftMora += crafted(b.need.philosophies, b.owned.philosophies, b.missing.philosophies) * BOOK_CRAFT_MORA.philosophies
  }
  for (const m of materials) craftMora += crafted(m.need, m.owned, m.missing) * (material(m.id)?.fromMora ?? 0)
  mora += craftMora
  const weaponDone = !w || !weapon || w.level >= weapon.target
  // Nothing left to farm: books, levels, and every other material in stock.
  const done = missingEq === 0 && levelDone && weaponDone && materials.every((m) => m.missing === 0)
  return {
    character,
    target,
    openToday: today !== undefined || weaponToday > 0,
    reopensIn: today || left.length === 0 ? 0 : Math.min(...left.map((b) => b.reopensIn)),
    books,
    focus: today && focusTier ? { series: today.series, tier: focusTier } : null,
    progress: done ? 1 : progressOf(totalEq, missingEq, materials),
    // Series farm on different days, so they progress in parallel: the slowest one sets the date.
    eta: Math.max(0, ...left.map((b) => daysToFinish(toEquivalent(b.missing), b.series, weekday))),
    ascension,
    materials,
    weapon,
    weaponToday,
    phase,
    mora,
    craftMora,
    done,
  }
}

/**
 * Share of the goal in hand: books (counted from talent level 1, so levels
 * already reached count) and other materials (what the remaining levels
 * need, after fusion), averaged when both are left to gather.
 */
function progressOf(totalEq: number, missingEq: number, materials: MaterialLine[]): number {
  const parts: number[] = []
  if (totalEq > 0) parts.push((totalEq - missingEq) / totalEq)
  const need = materials.reduce((sum, m) => sum + m.need, 0)
  if (need > 0) parts.push(materials.reduce((sum, m) => sum + m.need - m.missing, 0) / need)
  return parts.length === 0 ? 1 : parts.reduce((a, b) => a + b, 0) / parts.length
}

/** Farmable today first (closest to goal first), then by reopening day, finished last. */
export function sortPlans(plans: Plan[]): Plan[] {
  const rank = (p: Plan) => (p.done ? 2 : p.openToday ? 0 : 1)
  return [...plans].sort(
    (a, b) => rank(a) - rank(b) || a.reopensIn - b.reopensIn || b.progress - a.progress,
  )
}
