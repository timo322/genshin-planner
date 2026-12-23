import { describe, expect, it } from 'vitest'
import { parseCombo, type ComboCandidate } from './combo'

const cand = (key: string, names: string[], extra: string[] = [], team = true): ComboCandidate =>
  ({ key, names, actions: new Set(['E', 'Ehold', 'Q', 'CA', 'N1', 'N2', 'N3', ...extra]), chain: 3, team })
const cands = [
  cand('yae', ['yae miko']), cand('odette', ['odette'], ['E1', 'E2']), cand('valeriy', ['valeriy']), cand('mitya', ['mitya']),
  cand('nahida', ['nahida'], [], false),
]

describe('parseCombo', () => {
  it('reads the example combo', () => {
    const r = parseCombo('yae competence + competence + competence > Odette competence1 + competence2 > valeriy competence + attaque charge + ultime > mitya competence charge + attaque charge + attaque charge + ultime', cands)
    expect(r.errors).toEqual([])
    expect(r.steps.map((s) => `${s.key}:${s.action}`)).toEqual([
      'yae:E', 'yae:E', 'yae:E', 'odette:E1', 'odette:E2', 'valeriy:E', 'valeriy:CA', 'valeriy:Q',
      'mitya:Ehold', 'mitya:CA', 'mitya:CA', 'mitya:Q',
    ])
  })
  it('accents, repeats and a normal attack chain', () => {
    const r = parseCombo('Yae Compétence x3 > Mitya attaque + attaque + attaque + attaque + 2x ultime', cands)
    expect(r.steps.map((s) => s.action)).toEqual(['E', 'E', 'E', 'N1', 'N2', 'N3', 'N1', 'Q', 'Q'])
  })
  it('numbered skill falls back to E when the kit has no E2', () => {
    expect(parseCombo('yae e2', cands).steps).toEqual([{ key: 'yae', action: 'E', rot: 0 }])
  })
  it('reports unknown names and actions', () => {
    const r = parseCombo('zzz e > yae danse', cands)
    expect(r.errors).toEqual([{ text: 'zzz e', kind: 'name' }, { text: 'danse', kind: 'action' }])
  })
  it('each line is a rotation', () => {
    const r = parseCombo('yae e\nyae q', cands)
    expect(r.rotations).toBe(2)
    expect(r.steps).toEqual([{ key: 'yae', action: 'E', rot: 0 }, { key: 'yae', action: 'Q', rot: 1 }])
  })
  it('prefers a team member when names collide', () => {
    const r = parseCombo('miko q', [cand('a', ['yae miko'], [], false), cand('b', ['yae miko'])])
    expect(r.steps[0].key).toBe('b')
  })
})

describe('short codes', () => {
  it('reads the placeholder combo', () => {
    const r = parseCombo('mitya hE > yae E x3 > odette E1 + E2 > valeriy E + CA + Q > mitya CA x5 + Q + CA x5', cands)
    expect(r.errors).toEqual([])
    expect(r.steps.filter((s) => s.key === 'mitya').map((s) => s.action)).toEqual(['Ehold', ...Array(5).fill('CA'), 'Q', ...Array(5).fill('CA')])
  })
})
