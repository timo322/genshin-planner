import { describe, expect, it } from 'vitest'
import artifacts from '../data/artifacts.json'
import nahida from '../data/profiles/10000073.json'
import { DEFAULT_ENEMY, type ScalingRow } from './damage'
import { buffed, buildStats, hitKey, possibleResonances, recommendedBuild, rotationDamage, setBonusOf, type BaseStats, type Build } from './teamCalc'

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

describe('recommendedBuild', () => {
  it('takes the guide’s signature weapon, set and main stats', async () => {
    const guide = (await import('../data/guides/10000058.json')).default
    const b = recommendedBuild(guide, 'electro', 'catalyst', null)
    expect(b.levelStep).toBe(13)
    expect(b.weaponId).toBe(guide.weapons.find((w: { signature?: boolean }) => w.signature)?.id ?? guide.weapons[0].id)
    expect(b.setA).toBe(15032)
    expect(b.setB).toBe(15032)
    expect([b.sands, b.goblet, b.circlet]).toEqual(['ATTACK_PERCENT', 'ELEC_ADD_HURT', 'CRITICAL'])
    expect(b.rolls.CRITICAL_HURT).toBe(10)
  })
  it('turns a 2 + 2 mix and the substat order into pieces and rolls', () => {
    const guide = {
      artifacts: [{ kind: 'mix', bonus: ['em', 'em'] }, { kind: '4', sets: [15046] }],
      mainStats: { sands: ['em'], goblet: ['em'], circlet: ['cr'] },
      subStats: { order: ['crit', 'em', 'er'], er: 120 },
    }
    const b = recommendedBuild(guide, 'dendro', 'catalyst', null)
    expect([b.setA, b.setB]).toEqual([15026, 15003])
    expect([b.sands, b.goblet, b.circlet]).toEqual(['ELEMENT_MASTERY', 'ELEMENT_MASTERY', 'CRITICAL'])
    expect(b.rolls).toEqual({ CHARGE_EFFICIENCY: 4, CRITICAL: 4, CRITICAL_HURT: 7, ELEMENT_MASTERY: 5 })
  })
  it('falls back to a CRIT build without a guide', () => {
    const b = recommendedBuild(null, 'pyro', 'sword', null)
    expect([b.weaponId, b.goblet, b.circlet]).toEqual([null, 'FIRE_ADD_HURT', 'CRITICAL'])
  })
})
