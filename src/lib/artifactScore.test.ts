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
const crits: [string, number][] = [['CRITICAL', 10], ['CRITICAL_HURT', 20]] // 40 CV per piece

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
    expect(r.cv).toBe(200)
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

  it('leaves CRIT value out of a support’s grade', () => {
    const support = guide({ mainStats: { sands: ['er'], goblet: ['hp'], circlet: ['heal'] } })
    const worn = [piece(1, 'sands', 'CHARGE_EFFICIENCY'), piece(1, 'goblet', 'HP_PERCENT'), piece(1, 'circlet', 'HEAL_ADD')]
    const r = reviewBuild(worn, support, 'hydro')
    expect(r.critMatters).toBe(false)
    expect(r.cv).toBe(0)
    expect(r.grade).toBe('S')
  })
})

it('critValue counts CRIT Rate twice', () => {
  expect(critValue([piece(1, 'flower', 'HP', [['CRITICAL', 3.5], ['CRITICAL_HURT', 7], ['ATTACK', 19]])])).toBe(14)
})
