import { describe, expect, it } from 'vitest'
import yae from '../data/profiles/10000058.json'
import odette from '../data/profiles/10000150.json'
import valeriy from '../data/profiles/10000137.json'
import mitya from '../data/profiles/10000136.json'
import { DEFAULT_ENEMY } from './damage'
import { parseCombo, type ComboCandidate } from './combo'
import { actionsOf, runCombo, type MemberIn } from './teamKit'
import { buildStats, type BaseStats, type Build } from './teamCalc'
import type { Profile } from './kit'

const build: Build = { levelStep: 13, weaponId: null, setA: null, setB: null, sands: 'ATTACK_PERCENT', goblet: 'ELEC_ADD_HURT', circlet: 'CRITICAL', rolls: { CRITICAL: 6, CRITICAL_HURT: 12 } }
const member = (key: string, p: unknown, element: MemberIn['element'], weaponType: string, cons = 0): MemberIn => {
  const prof = p as Profile & { base: BaseStats }
  return {
    key, profile: prof, element, weaponType, weaponId: null, refine: 1, infusion: false, reaction: 'none', charLevel: 90,
    levels: [9, 9, 9], cons, toggled: [], stats: buildStats(prof.base, build, null, []),
  }
}
const team = [
  member('10000058', yae, 'electro', 'catalyst'), member('10000150', odette, 'cryo', 'sword'),
  member('10000137', valeriy, 'electro', 'polearm'), member('10000136', mitya, 'anemo', 'claymore'),
]
const cands: ComboCandidate[] = team.map((m, i) => ({
  key: m.key, names: [['yae miko'], ['odette'], ['valeriy'], ['mitya']][i], actions: new Set(Object.keys(actionsOf(m.key, m.profile))), chain: 3, team: true,
}))
const COMBO = 'yae competence + competence + competence > Odette competence1 + competence2 > valeriy competence + attaque charge + ultime > mitya competence charge + attaque charge + attaque charge + attaque charge + attaque charge + attaque charge + ultime + attaque charge + attaque charge + attaque charge + attaque charge + attaque charge'

describe('runCombo', () => {
  it('computes the example combo with every action known', () => {
    const { steps, errors } = parseCombo(COMBO, cands)
    expect(errors).toEqual([])
    const out = runCombo(team, steps, DEFAULT_ENEMY)
    expect(out.unknown).toEqual([])
    for (const m of out.members) expect(m.damage).toBeGreaterThan(0)
    expect(out.total).toBeCloseTo(out.members.reduce((s, m) => s + m.damage, 0), 6)
  })
  it('a team buff raises a teammate: Valeriy’s directive adds to Yae’s Electro hits', () => {
    const { steps } = parseCombo('yae e', cands)
    const withV = runCombo(team, steps, DEFAULT_ENEMY).members[0].damage
    const withoutV = runCombo(team.filter((m) => m.key !== '10000137'), steps, DEFAULT_ENEMY).members[0].damage
    expect(withV).toBeGreaterThan(withoutV)
  })
  it('switching a mod off lowers the damage', () => {
    const { steps } = parseCombo('yae e', cands)
    const on = runCombo(team, steps, DEFAULT_ENEMY).total
    const off = runCombo([{ ...team[0], toggled: ['kit:a4'] }, ...team.slice(1)], steps, DEFAULT_ENEMY).total
    expect(off).toBeLessThan(on)
  })
})
