import { describe, expect, it } from 'vitest'
import type { Artifact } from './gameData'
import type { Guide } from './guide'
import { critValue, reviewBuild } from './artifactScore'

const piece = (set: number, slot: Artifact['slot'], main: string, subs: [string, number][] = []): Artifact => ({
  set, slot, rarity: 5, level: 20, icon: '', main: { prop: `FIGHT_PROP_${main}`, value: 0 },
  subs: subs.map(([p, value]) => ({ prop: `FIGHT_PROP_${p}`, value })),
})
const guide = (g: Partial<Guide>) => ({ artifacts: [], ...g }) as unknown as Guide
const DEEPWOOD = 15025, GILDED = 15026, EMBLEM = 15020
const nahida = guide({
  artifacts: [
    { kind: '4', sets: [DEEPWOOD], impact: 'key' },
    { kind: '4', sets: [GILDED], impact: 'high' },
    { kind: 'mix', bonus: ['em', 'el'], impact: 'mid' },
  ],
  mainStats: { sands: ['em'], goblet: ['el', 'em'], circlet: ['crit', 'em'] },
})
// About 7 useful rolls per piece: a very well rolled set.
const crits: [string, number][] = [['CRITICAL', 9.9], ['CRITICAL_HURT', 19.8], ['ELEMENT_MASTERY', 19.8]]

describe('reviewBuild', () => {
  it('rates the best set with the right main stats and good rolls as S', () => {
    const worn = [
      piece(DEEPWOOD, 'flower', 'HP', crits), piece(DEEPWOOD, 'plume', 'ATTACK', crits),
      piece(DEEPWOOD, 'sands', 'ELEMENT_MASTERY', crits), piece(DEEPWOOD, 'goblet', 'GRASS_ADD_HURT', crits),
      piece(EMBLEM, 'circlet', 'CRITICAL', crits),
    ]
    const r = reviewBuild(worn, nahida, 'dendro')
    expect(r.set?.index).toBe(0)
    expect(r.mains.every((m) => m.ok && m.best)).toBe(true)
    expect(r.cv).toBeCloseTo(198)
    expect(r.rolls).toBeCloseTo(35)
    expect(r.grade).toBe('S')
  })

  it('accepts an alternative main stat, and flags a wrong one', () => {
    const worn = [piece(GILDED, 'sands', 'ATTACK_PERCENT'), piece(GILDED, 'goblet', 'ELEMENT_MASTERY'), piece(GILDED, 'circlet', 'CRITICAL_HURT')]
    const [sands, goblet, circlet] = reviewBuild(worn, nahida, 'dendro').mains
    expect(sands.ok).toBe(false)
    expect(goblet).toMatchObject({ ok: true, best: false })
    expect(circlet).toMatchObject({ ok: true, best: true })
  })

  it('reads another element’s DMG goblet as wrong', () => {
    const r = reviewBuild([piece(DEEPWOOD, 'goblet', 'FIRE_ADD_HURT')], nahida, 'dendro')
    expect(r.mains[1].ok).toBe(false)
  })

  it('matches a generic 2 + 2 only without a 4-piece set', () => {
    const twoTwo = [piece(GILDED, 'flower', 'HP'), piece(GILDED, 'plume', 'ATTACK'), piece(EMBLEM, 'sands', 'ELEMENT_MASTERY'), piece(EMBLEM, 'goblet', 'ELEMENT_MASTERY')]
    expect(reviewBuild(twoTwo, nahida, 'dendro').set?.index).toBe(2)
    const offSet = Array.from({ length: 4 }, (_, i) => piece(EMBLEM, (['flower', 'plume', 'sands', 'goblet'] as const)[i], 'HP'))
    expect(reviewBuild(offSet, nahida, 'dendro').set).toBeNull()
  })

  it('judges a support on their own stats, not CRIT', () => {
    const support = guide({ mainStats: { sands: ['er'], goblet: ['hp'], circlet: ['heal'] } })
    const hp: [string, number][] = [['HP_PERCENT', 19.8], ['CHARGE_EFFICIENCY', 16.5], ['CRITICAL', 6.6]]
    const worn = (['flower', 'plume', 'sands', 'goblet', 'circlet'] as const).map((slot, i) =>
      piece(1, slot, ['HP', 'ATTACK', 'CHARGE_EFFICIENCY', 'HP_PERCENT', 'HEAL_ADD'][i], hp))
    const r = reviewBuild(worn, support, 'hydro')
    expect(r.critMatters).toBe(false)
    expect(r.rolls).toBeCloseTo(35, 0) // HP% and ER count, CRIT Rate does not
    expect(r.grade).toBe('S')
  })

  it('is strict: an alternative set, average rolls or an unfinished piece cost grades', () => {
    const avg: [string, number][] = [['CRITICAL', 6.6], ['CRITICAL_HURT', 6.6]] // 3 rolls per piece
    const worn = [
      piece(GILDED, 'flower', 'HP', avg), piece(GILDED, 'plume', 'ATTACK', avg), piece(GILDED, 'sands', 'ELEMENT_MASTERY', avg),
      piece(GILDED, 'goblet', 'GRASS_ADD_HURT', avg), { ...piece(EMBLEM, 'circlet', 'CRITICAL', avg), level: 16 },
    ]
    const r = reviewBuild(worn, nahida, 'dendro')
    expect(r.set?.index).toBe(1)
    expect(r.unfinished).toBe(1)
    expect(['C', 'D']).toContain(r.grade)
  })
})

it('critValue counts CRIT Rate twice', () => {
  expect(critValue([piece(1, 'flower', 'HP', [['CRITICAL', 3.5], ['CRITICAL_HURT', 7], ['ATTACK', 19]])])).toBe(14)
})
