import { describe, expect, it } from 'vitest'
import data from './data/game-data.json'
import { ascensionCost, toCharacter, type Character } from './lib/gameData'
import { DEFAULT_TARGET, effectiveTarget, materialKey, phaseFor, planFor, sortPlans, stockKey } from './plan'

const KLEE = 10000029 // Pyro, Freedom books (Mon/Thu/Sun); Philanemo Mushroom
const XIAO = 10000026 // Anemo, Prosperity books (Mon/Thu/Sun)
const NAHIDA = 10000073 // Dendro, Ingenuity books (Tue/Fri/Sun)

function character(id: number, level: number, ascension: number, talents: number[]): Character {
  // Real [normal, skill, burst] ids, as Enka sends them.
  const order = (data.characters as Record<string, { skillOrder: number[] | null }>)[id].skillOrder!
  const c = toCharacter({ id, level, ascension, skills: Object.fromEntries(order.map((s, i) => [s, talents[i]])) })
  if (!c) throw new Error(`unknown character ${id}`)
  return c
}

const MONDAY = 1
const TUESDAY = 2

describe('ascension', () => {
  it('maps levels to the phase they belong to', () => {
    expect([20, 40, 50, 60, 70, 80, 90].map(phaseFor)).toEqual([0, 1, 2, 3, 4, 5, 6])
  })

  it('every character pays 420,000 mora across the six ascensions', () => {
    for (const id of [KLEE, XIAO, NAHIDA]) {
      expect(ascensionCost(String(id)).reduce((s, p) => s + p.mora, 0)).toBe(420_000)
    }
  })

  it('Klee 70 -> 90 with talents 4 -> 9: 105 mushrooms and 2,912,500 mora', () => {
    const plan = planFor(character(KLEE, 70, 4, [4, 4, 4]), DEFAULT_TARGET, {}, MONDAY)
    expect(plan.phase).toEqual({ from: 4, to: 6 })
    expect(plan.ascension.find((a) => a.id === 100025)?.need).toBe(105) // Philanemo Mushroom
    expect(plan.mora).toBe(220_000 + 3 * 897_500)
    expect(plan.mora).toBe(2_912_500)
  })

  it('reads ascension stock and stays ready once the level is reached', () => {
    const c = character(KLEE, 70, 4, [9, 9, 9])
    const owned = planFor(c, DEFAULT_TARGET, { [materialKey(100025)]: 40 }, MONDAY)
    expect(owned.ascension.find((a) => a.id === 100025)?.owned).toBe(40)
    expect(owned.ascensionReady).toBe(false)
    const levelled = planFor(character(KLEE, 90, 6, [9, 9, 9]), DEFAULT_TARGET, {}, MONDAY)
    expect(levelled.ascension).toEqual([])
    expect(levelled.done).toBe(true)
  })
})

describe('targets', () => {
  it('never plans below what the character already has', () => {
    const c = character(XIAO, 90, 6, [10, 9, 5])
    expect(effectiveTarget(c, { level: 80, talents: [6, 6, 6] })).toEqual({ level: 90, talents: [10, 9, 6] })
  })

  it('defaults to 90 and 9/9/9', () => {
    expect(effectiveTarget(character(XIAO, 80, 5, [1, 1, 1]), undefined)).toEqual(DEFAULT_TARGET)
  })

  it('a lower goal shrinks the books, the mora and the ascension list', () => {
    const c = character(KLEE, 70, 4, [4, 4, 4])
    const full = planFor(c, DEFAULT_TARGET, {}, MONDAY)
    const small = planFor(c, effectiveTarget(c, { level: 80, talents: [6, 6, 6] }), {}, MONDAY)
    expect(small.need.philosophies).toBe(0)
    expect(small.phase).toEqual({ from: 4, to: 5 })
    expect(small.mora).toBeLessThan(full.mora)
  })
})

describe('today', () => {
  it('counts owned books toward the goal and focuses the highest tier missing', () => {
    const c = character(XIAO, 90, 6, [9, 9, 5])
    const plan = planFor(c, DEFAULT_TARGET, { [stockKey(c, 'philosophies')]: 4 }, MONDAY)
    expect(plan.need.philosophies).toBe(22) // 4 + 6 + 12 for one talent 6 -> 9
    expect(plan.missing.philosophies).toBe(18)
    expect(plan.focus).toBe('philosophies')
    expect(plan.openToday).toBe(true)
  })

  it('sorts farmable-today first, closed domains next, finished last', () => {
    const plans = [
      planFor(character(NAHIDA, 90, 6, [6, 9, 9]), DEFAULT_TARGET, {}, MONDAY), // closed Monday
      planFor(character(KLEE, 90, 6, [9, 9, 9]), DEFAULT_TARGET, {}, MONDAY), // done
      planFor(character(XIAO, 90, 6, [9, 9, 5]), DEFAULT_TARGET, {}, MONDAY), // open Monday
    ]
    expect(sortPlans(plans).map((p) => p.character.id)).toEqual([String(XIAO), String(NAHIDA), String(KLEE)])
  })

  it('Nahida is closed on Monday and back tomorrow', () => {
    const plan = planFor(character(NAHIDA, 90, 6, [6, 9, 9]), DEFAULT_TARGET, {}, MONDAY)
    expect(plan.openToday).toBe(false)
    expect(plan.reopensIn).toBe(1)
    expect(planFor(character(NAHIDA, 90, 6, [6, 9, 9]), DEFAULT_TARGET, {}, TUESDAY).openToday).toBe(true)
  })
})
