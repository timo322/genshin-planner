import { describe, expect, it } from 'vitest'
import { applyLines, defMultiplier, gainOf, hitDamage, resMultiplier, statsFromEnka, type Options, type ScalingPart } from './damage'

const stats = statsFromEnka({
  '1': 10000, '4': 1000, '7': 600, '2000': 20000, '2001': 2000, '2002': 800,
  '20': 0.5, '22': 1, '23': 1.2, '28': 100, '40': 0.466, '30': 0,
})
const opts: Options = { type: 'pyro', charLevel: 90, enemy: { level: 90, res: 0.1 }, reaction: 'none' }
const row: ScalingPart[] = [{ stat: 'atk', hits: 1, v: [1, 2, 3] }]

describe('damage formula', () => {
  it('uses the game’s defense and resistance multipliers', () => {
    expect(defMultiplier(90, 90)).toBeCloseTo(0.5)
    expect(defMultiplier(90, 100)).toBeCloseTo(190 / 390)
    expect(resMultiplier(0.1)).toBeCloseTo(0.9)
    expect(resMultiplier(-0.2)).toBeCloseTo(1.1)
    expect(resMultiplier(0.8)).toBeCloseTo(1 / 4.2)
  })

  it('multiplies stat, talent level, bonus, defense, resistance and crit', () => {
    const h = hitDamage(row, 2, stats, opts)
    const nonCrit = 2 * 2000 * 1.466 * 0.5 * 0.9
    expect(h.nonCrit).toBeCloseTo(nonCrit)
    expect(h.crit).toBeCloseTo(nonCrit * 2)
    expect(h.avg).toBeCloseTo(nonCrit * 1.5)
  })

  it('applies amplifying reactions with mastery', () => {
    const plain = hitDamage(row, 1, stats, opts).nonCrit
    const vape = hitDamage(row, 1, stats, { ...opts, reaction: 'vaporize' }).nonCrit
    expect(vape / plain).toBeCloseTo(1.5 * (1 + (2.78 * 100) / 1500))
    // Electro has no amplifying reaction: the choice is ignored.
    expect(hitDamage(row, 1, stats, { ...opts, type: 'electro', reaction: 'melt' }).nonCrit)
      .toBeCloseTo(1 * 2000 * 1 * 0.5 * 0.9)
  })

  it('caps crit rate at 100 %', () => {
    const s = { ...stats, cr: 1.4 }
    expect(hitDamage(row, 1, s, opts).avg).toBeCloseTo(hitDamage(row, 1, s, opts).crit)
  })
})

describe('stat lines', () => {
  it('scales percent lines on the base stat', () => {
    const s = applyLines(stats, [
      { prop: 'FIGHT_PROP_ATTACK_PERCENT', value: 10 },
      { prop: 'FIGHT_PROP_CRITICAL', value: 5 },
      { prop: 'FIGHT_PROP_FIRE_ADD_HURT', value: 46.6 },
    ])
    expect(s.atk).toBeCloseTo(2100)
    expect(s.cr).toBeCloseTo(0.55)
    expect(s.bonus.pyro).toBeCloseTo(0.932)
    expect(applyLines(s, [{ prop: 'FIGHT_PROP_ATTACK_PERCENT', value: 10 }], -1).atk).toBeCloseTo(2000)
  })

  it('carries existing ATK% when the weapon base ATK changes', () => {
    const s = applyLines(stats, [{ prop: 'FIGHT_PROP_BASE_ATTACK', value: 100 }], 1, 0.5)
    expect(s.baseAtk).toBe(1100)
    expect(s.atk).toBeCloseTo(2150)
  })

  it('gives the relative gain of extra stats', () => {
    // 10 % more ATK is 10 % more damage on an ATK-only row.
    expect(gainOf(row, 1, stats, opts, [{ prop: 'FIGHT_PROP_ATTACK', value: 200 }])).toBeCloseTo(0.1)
    expect(gainOf(row, 1, stats, opts, [{ prop: 'FIGHT_PROP_ELEMENT_MASTERY', value: 50 }])).toBe(0)
  })
})
