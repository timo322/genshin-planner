import { beforeAll, describe, expect, it } from 'vitest'
import data from './data/game-data.json'
import { ascensionCost, toCharacter, weaponsReady, type Character } from './lib/gameData'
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
    expect(owned.done).toBe(false)
    const levelled = planFor(character(KLEE, 90, 6, [9, 9, 9]), DEFAULT_TARGET, {}, MONDAY)
    expect(levelled.ascension).toEqual([])
    expect(levelled.done).toBe(true)
  })
})

describe('talent materials', () => {
  const SCROLLS = [112008, 112009, 112010] // Divining, Sealed, Forbidden Curse
  const RING = 113007 // Ring of Boreas, weekly boss
  const CROWN = 104319
  const need = (p: ReturnType<typeof planFor>, id: number) => p.materials.find((m) => m.id === id)?.need ?? 0

  it('Klee talents 1 -> 9 at level 90: enemy drops and weekly boss for all three', () => {
    const plan = planFor(character(KLEE, 90, 6, [1, 1, 1]), DEFAULT_TARGET, {}, MONDAY)
    expect(SCROLLS.map((id) => need(plan, id))).toEqual([3 * 6, 3 * (3 + 4 + 6 + 9), 3 * (4 + 6 + 9)])
    expect(need(plan, RING)).toBe(3 * (1 + 1 + 2))
    expect(need(plan, CROWN)).toBe(0)
  })

  it('a crown per talent taken to 10', () => {
    const plan = planFor(character(KLEE, 90, 6, [9, 9, 1]), { level: 90, talents: [10, 10, 1] }, {}, MONDAY)
    expect(need(plan, CROWN)).toBe(2)
    expect(need(plan, RING)).toBe(4)
  })

  it('adds ascension and talent needs for an item both use, on one line', () => {
    const c = character(KLEE, 70, 4, [1, 1, 1])
    const plan = planFor(c, DEFAULT_TARGET, {}, MONDAY)
    const asc = plan.ascension.find((a) => a.id === 112010)?.need ?? 0
    expect(asc).toBeGreaterThan(0)
    expect(need(plan, 112010)).toBe(asc + 3 * (4 + 6 + 9))
    expect(plan.materials.filter((m) => m.id === 112010)).toHaveLength(1)
  })

  it('is not done while a talent material is missing, even with every book', () => {
    const c = character(KLEE, 90, 6, [9, 9, 9])
    const target = { level: 90, talents: [10, 10, 10] as [number, number, number] }
    const books = { [stockKey('freedom', 'philosophies')]: 48 }
    expect(planFor(c, target, books, MONDAY).done).toBe(false)
    const all = { ...books, [materialKey(112010)]: 36, [materialKey(RING)]: 6, [materialKey(CROWN)]: 3 }
    expect(planFor(c, target, all, MONDAY).done).toBe(true)
  })
})

describe('material fusion', () => {
  const [DIVINING, SEALED, FORBIDDEN] = [112008, 112009, 112010]
  const line = (p: ReturnType<typeof planFor>, id: number) => p.materials.find((m) => m.id === id)!
  const klee = () => character(KLEE, 90, 6, [1, 1, 1]) // 18 / 66 / 57 scrolls

  it('carries a lower tier surplus up, 3 for 1', () => {
    const stock = { [materialKey(DIVINING)]: 18 + 9, [materialKey(SEALED)]: 60 }
    const plan = planFor(klee(), DEFAULT_TARGET, stock, MONDAY)
    expect(line(plan, DIVINING).missing).toBe(0)
    expect(line(plan, SEALED)).toMatchObject({ owned: 60, need: 66, missing: 3 }) // 9 spare -> 3
  })

  it('carries across two tiers and can finish a line by fusion alone', () => {
    const stock = { [materialKey(DIVINING)]: 18, [materialKey(SEALED)]: 66 + 3 * 57, [materialKey(FORBIDDEN)]: 0 }
    const plan = planFor(klee(), DEFAULT_TARGET, stock, MONDAY)
    expect(line(plan, FORBIDDEN)).toMatchObject({ owned: 0, missing: 0 })
  })

  it('adds the crafting mora for what fusion covers', () => {
    const stock = { [materialKey(DIVINING)]: 18 + 9, [materialKey(SEALED)]: 60 }
    const plan = planFor(klee(), DEFAULT_TARGET, stock, MONDAY)
    expect(plan.craftMora).toBe(3 * 25) // 3 Sealed Scrolls crafted at 25 mora each
    const none = planFor(klee(), DEFAULT_TARGET, {}, MONDAY)
    expect(none.craftMora).toBe(0)
    expect(plan.mora - none.mora).toBe(75)
  })

  it('counts book crafting too', () => {
    const c = character(XIAO, 90, 6, [9, 9, 5]) // 9 Guides, 22 Philosophies of Prosperity
    const plan = planFor(c, DEFAULT_TARGET, { [stockKey('prosperity', 'guide')]: 9 + 6 }, MONDAY)
    expect(plan.craftMora).toBe(2 * 550)
  })

  it('never carries down, and a shortfall stays put', () => {
    const plan = planFor(klee(), DEFAULT_TARGET, { [materialKey(FORBIDDEN)]: 100 }, MONDAY)
    expect(line(plan, DIVINING).missing).toBe(18)
    expect(line(plan, SEALED).missing).toBe(66)
  })
})

describe('progress', () => {
  it('counts materials, not just books', () => {
    const c = character(KLEE, 90, 6, [9, 9, 9])
    const target = { level: 90, talents: [10, 10, 10] as [number, number, number] }
    const books = { [stockKey('freedom', 'philosophies')]: 48 }
    const plan = planFor(c, target, books, MONDAY)
    expect(plan.progress).toBeCloseTo(0.5) // books all in, no talent material yet
    const all = { ...books, [materialKey(112010)]: 36, [materialKey(113007)]: 6, [materialKey(104319)]: 3 }
    expect(planFor(c, target, all, MONDAY).progress).toBe(1)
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
    expect(small.books[0].need.philosophies).toBe(0)
    expect(small.phase).toEqual({ from: 4, to: 5 })
    expect(small.mora).toBeLessThan(full.mora)
  })
})

describe('today', () => {
  it('counts owned books toward the goal and focuses the highest tier missing', () => {
    const c = character(XIAO, 90, 6, [9, 9, 5])
    const plan = planFor(c, DEFAULT_TARGET, { [stockKey('prosperity', 'philosophies')]: 4 }, MONDAY)
    expect(plan.books).toHaveLength(1)
    expect(plan.books[0].need.philosophies).toBe(22) // 4 + 6 + 12 for one talent 6 -> 9
    expect(plan.books[0].missing.philosophies).toBe(18)
    expect(plan.focus).toEqual({ series: 'prosperity', tier: 'philosophies' })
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

describe('Travelers', () => {
  const AETHER = 10000005
  const GEO = 506 // skill depot
  const geo = (talents: number[]) => {
    const order = (data.characters as Record<string, { skillOrder: number[] | null }>)[`${AETHER}-${GEO}`].skillOrder!
    const c = toCharacter({ id: AETHER, depot: GEO, level: 90, ascension: 6, skills: Object.fromEntries(order.map((s, i) => [s, talents[i]])) })
    if (!c) throw new Error('no Geo Traveler')
    return c
  }

  it('picks the element from the skill depot and keeps the avatar id for stock and targets', () => {
    const c = geo([1, 1, 1])
    expect(c.element).toBe('geo')
    expect(c.id).toBe(String(AETHER))
    expect(toCharacter({ id: AETHER, level: 90, ascension: 6, skills: {} })).toBeNull()
  })

  it('rotates books through three series; Geo normal attack uses Mondstadt books', () => {
    const plan = planFor(geo([1, 1, 1]), DEFAULT_TARGET, {}, MONDAY)
    expect(plan.books.map((b) => b.series)).toEqual(['freedom', 'resistance', 'ballad', 'prosperity', 'diligence', 'gold'])
    const by = Object.fromEntries(plan.books.map((b) => [b.series, b.need]))
    // Levels 1->2, 4->5, 7->8 use the first series of the rotation.
    expect(by.freedom).toEqual({ teachings: 3, guide: 6, philosophies: 6 })
    expect(by.prosperity).toEqual({ teachings: 6, guide: 12, philosophies: 12 })
    const total = plan.books.reduce((sum, b) => sum + b.need.philosophies, 0)
    expect(total).toBe(3 * (4 + 6 + 12))
  })

  it('focuses on a series open today and finishes only when every series is in stock', () => {
    const c = geo([9, 9, 8])
    const plan = planFor(c, DEFAULT_TARGET, {}, TUESDAY)
    // Burst 8 -> 9 needs 12 Philosophies of Diligence (Liyue, Tue/Fri).
    expect(plan.books).toHaveLength(1)
    expect(plan.focus).toEqual({ series: 'diligence', tier: 'philosophies' })
    expect(planFor(c, DEFAULT_TARGET, {}, MONDAY).openToday).toBe(false)
    expect(planFor(c, DEFAULT_TARGET, {}, MONDAY).reopensIn).toBe(1)
  })
})

describe('weapons', () => {
  beforeAll(() => weaponsReady)

  const SKYWARD_HARP = 15501 // Boreal Wolf materials (Tue/Fri)
  const DULL_BLADE = 11101 // 1 star: caps at 70
  const NOSTALGIA = 114008
  const withWeapon = (level: number, talents: number[], weapon: [number, number, number] | null) => {
    const order = (data.characters as Record<string, { skillOrder: number[] | null }>)[KLEE].skillOrder!
    const c = toCharacter({
      id: KLEE, level, ascension: phaseFor(level), skills: Object.fromEntries(order.map((s, i) => [s, talents[i]])),
      weapon: weapon ? { id: weapon[0], level: weapon[1], ascension: weapon[2] } : undefined,
    })
    if (!c) throw new Error('no Klee')
    return c
  }

  it('adds the weapon phases up to the character level goal', () => {
    const plan = planFor(withWeapon(90, [9, 9, 9], [SKYWARD_HARP, 80, 5]), DEFAULT_TARGET, {}, MONDAY)
    expect(plan.weapon).toEqual({ target: 90, phase: { from: 5, to: 6 } })
    expect(plan.materials.find((m) => m.id === NOSTALGIA)?.need).toBe(6)
    expect(plan.mora).toBe(65000)
  })

  it('caps 1-2 star weapons at 70', () => {
    const plan = planFor(withWeapon(90, [9, 9, 9], [DULL_BLADE, 70, 4]), DEFAULT_TARGET, {}, MONDAY)
    expect(plan.weapon?.target).toBe(70)
    expect(plan.materials).toEqual([])
    expect(plan.done).toBe(true)
  })

  it('counts its domain material as farmable on its days only', () => {
    const c = withWeapon(90, [9, 9, 9], [SKYWARD_HARP, 80, 5])
    expect(planFor(c, DEFAULT_TARGET, {}, MONDAY)).toMatchObject({ openToday: false, weaponToday: 0 })
    const tuesday = planFor(c, DEFAULT_TARGET, {}, TUESDAY)
    expect(tuesday).toMatchObject({ openToday: true, weaponToday: 1 })
    expect(tuesday.materials.find((m) => m.id === NOSTALGIA)?.domainToday).toBe(true)
  })

  it('is not done until the weapon reaches its goal, even with every material', () => {
    const c = withWeapon(90, [9, 9, 9], [SKYWARD_HARP, 80, 5])
    const all = { [materialKey(NOSTALGIA)]: 6, [materialKey(112022)]: 27, [materialKey(112013)]: 18 }
    const plan = planFor(c, DEFAULT_TARGET, all, MONDAY)
    expect(plan.materials.every((m) => m.missing === 0)).toBe(true)
    expect(plan.done).toBe(false)
  })

  it('follows its own goal when set, within the weapon cap, never below its level', () => {
    const c = withWeapon(80, [9, 9, 9], [SKYWARD_HARP, 70, 4])
    expect(planFor(c, { ...DEFAULT_TARGET, weapon: 80 }, {}, MONDAY).weapon).toEqual({ target: 80, phase: { from: 4, to: 5 } })
    expect(planFor(c, { ...DEFAULT_TARGET, weapon: 60 }, {}, MONDAY).weapon?.target).toBe(70)
    const dull = withWeapon(80, [9, 9, 9], [DULL_BLADE, 40, 1])
    expect(planFor(dull, { ...DEFAULT_TARGET, weapon: 90 }, {}, MONDAY).weapon?.target).toBe(70)
    expect(effectiveTarget(c, { ...DEFAULT_TARGET, weapon: 80 }).weapon).toBe(80)
  })

  it('works without a weapon (showcases cached before weapons)', () => {
    const plan = planFor(withWeapon(90, [9, 9, 9], null), DEFAULT_TARGET, {}, MONDAY)
    expect(plan.weapon).toBeNull()
    expect(plan.done).toBe(true)
  })
})
