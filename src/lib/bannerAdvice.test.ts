import { describe, expect, it } from 'vitest'
import { characterAdvice, verdictOf, weaponAdvice } from './bannerAdvice'
import type { Guide } from './guide'

const guide = (over: Partial<Guide> = {}): Guide => ({
  role: { fr: '', en: '' }, dps: [], combo: { steps: [], note: { fr: '', en: '' } }, artifacts: [], sources: [],
  teams: [{ name: { fr: '', en: '' }, members: ['A', 'B', 'C', 'D'], note: { fr: '', en: '' } }],
  constellations: [{ c: 1, impact: 'low' }, { c: 2, impact: 'key' }],
  weapons: [{ id: 99, signature: true, impact: 'high', gain: { value: '+20 %', source: 0 } }],
  ...over,
})

describe('characterAdvice', () => {
  it('a new character with owned teammates is worth pulling', () => {
    const a = characterAdvice('A', undefined, guide(), new Set(['B', 'X']))
    expect(a).toEqual({ kind: 'new', teammates: ['B'] })
    expect(verdictOf(a)).toBe('pull')
  })
  it('a new character with no teammates owned is a maybe', () => {
    expect(verdictOf(characterAdvice('A', undefined, guide(), new Set()))).toBe('maybe')
  })
  it('owned at C1: the key C2 says pull', () => {
    const a = characterAdvice('A', { key: 'A', cons: 1 }, guide(), new Set(['A']))
    expect(a).toEqual({ kind: 'cons', next: 2, impact: 'key' })
    expect(verdictOf(a)).toBe('pull')
  })
  it('owned at C0: a low C1 says skip', () => {
    expect(verdictOf(characterAdvice('A', { key: 'A', cons: 0 }, guide(), new Set(['A'])))).toBe('skip')
  })
  it('C6 is maxed', () => {
    expect(characterAdvice('A', { key: 'A', cons: 6 }, guide(), new Set(['A'])).kind).toBe('maxed')
  })
  it('a hand-followed character has no known constellation', () => {
    expect(characterAdvice('A', { key: 'A', cons: null }, guide(), new Set(['A'])).kind).toBe('consUnknown')
  })
})

describe('weaponAdvice', () => {
  const sigs = { '99': ['A'] }
  it('signature of an owned character, with the guide figure', () => {
    const a = weaponAdvice(99, sigs, new Set(['A']), new Map([['A', guide()]]))
    expect(a).toEqual({ kind: 'weaponOwned', owners: ['A'], impact: 'high', gain: '+20 %' })
    expect(verdictOf(a)).toBe('pull')
  })
  it('signature of someone not owned: skip', () => {
    expect(verdictOf(weaponAdvice(99, sigs, new Set(), new Map()))).toBe('skip')
  })
  it('no known owner', () => {
    expect(weaponAdvice(5, sigs, new Set(['A']), new Map()).kind).toBe('weaponNone')
  })
})
