import { describe, expect, it } from 'vitest'
import artifacts from '../data/artifacts.json'
import nahida from '../data/profiles/10000073.json'
import { DEFAULT_ENEMY, type ScalingRow } from './damage'
import { buffed, buildStats, hitKey, possibleResonances, rotationDamage, setBonusOf, type BaseStats, type Build } from './teamCalc'

const sets = artifacts as Record<string, { name: { en: string }; e2?: { en: string } }>
const byName = (n: string) => sets[Object.keys(sets).find((k) => sets[k].name.en === n)!]

describe('setBonusOf', () => {
  it('reads common 2-piece bonuses', () => {
    expect(setBonusOf(byName('Gladiator\'s Finale').e2?.en).lines).toEqual([{ prop: 'FIGHT_PROP_ATTACK_PERCENT', value: 18 }])
    expect(setBonusOf(byName('Deepwood Memories').e2?.en).lines).toEqual([{ prop: 'FIGHT_PROP_GRASS_ADD_HURT', value: 15 }])
    expect(setBonusOf(byName('Noblesse Oblige').e2?.en).talent).toEqual([0, 0, 0.2])
    expect(setBonusOf(byName('Gilded Dreams').e2?.en).lines).toEqual([{ prop: 'FIGHT_PROP_ELEMENT_MASTERY', value: 80 }])
  })
})

const build: Build = {
  levelStep: 13, weaponId: 14511, setA: null, setB: null,
  sands: 'ELEMENT_MASTERY', goblet: 'GRASS_ADD_HURT', circlet: 'CRITICAL',
  rolls: { CRITICAL: 8, CRITICAL_HURT: 10 },
}
const base = nahida.base as BaseStats

describe('buildStats', () => {
  it('adds level 90 base, weapon, mains and rolls', () => {
    const s = buildStats(base, build, { type: 'catalyst', atk: 541.83, sub: { prop: 'FIGHT_PROP_ELEMENT_MASTERY', value: 264.61 } }, [])
    expect(s.baseAtk).toBeCloseTo(298.97 + 541.83, 1)
    expect(s.em).toBeCloseTo(115.2 + 264.61 + 186.5, 1)
    expect(s.cr).toBeCloseTo(0.05 + 0.311 + 8 * 0.0331, 3)
    expect(s.cd).toBeCloseTo(0.5 + 10 * 0.0662, 3)
    expect(s.bonus.dendro).toBeCloseTo(0.466, 3)
  })
})

describe('team helpers', () => {
  it('resonance needs two of an element', () => {
    expect(possibleResonances(['pyro', 'pyro', 'hydro', 'anemo'])).toEqual(['pyro'])
  })
  it('pyro resonance adds 25 % of base ATK', () => {
    const s = buildStats(base, build, null, [])
    expect(buffed(s, { atkPct: 0, atkFlat: 0, dmgPct: 0 }, { pyro: true }).atk).toBeCloseTo(s.atk + 0.25 * s.baseAtk, 3)
  })
  it('rotation damage scales with the count', () => {
    const s = buildStats(base, build, null, [])
    const m = { stats: s, scaling: nahida.scaling as ScalingRow[][], talents: [9, 9, 9] as [number, number, number], talentBonus: [0, 0, 0] as [number, number, number],
      element: 'dendro' as const, weaponType: 'catalyst', infusion: false, reaction: 'none' as const, charLevel: 90, counts: { [hitKey(1, 0, 0)]: 1 } }
    const one = rotationDamage(m, DEFAULT_ENEMY)
    expect(one).toBeGreaterThan(0)
    expect(rotationDamage({ ...m, counts: { [hitKey(1, 0, 0)]: 3 } }, DEFAULT_ENEMY)).toBeCloseTo(one * 3, 6)
  })
})
