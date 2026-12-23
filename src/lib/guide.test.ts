import { describe, expect, it } from 'vitest'
import data from '../data/game-data.json'
import weapons from '../data/weapons.json'
import artifactSets from '../data/artifacts.json'
import type { Guide } from './guide'

const files = import.meta.glob<Guide>('../data/guides/*.json', { eager: true, import: 'default' })
const guides = Object.entries(files).map(([path, g]) => [path.split('/').pop()!.replace('.json', ''), g] as const)
const characters = data.characters as Record<string, { weapon: string }>
const weaponIds = weapons.weapons as Record<string, { name: { en: string } }>
const named = (n: { fr: string; en: string }) => n.fr.trim().length > 0 && n.en.trim().length > 0

describe.each(guides)('guide %s', (key, g) => {
  it('belongs to a known character', () => expect(characters[key]).toBeDefined())
  it('has every text in both languages', () => {
    const texts = [g.role, ...g.dps, g.combo.note, ...g.teams.flatMap((t) => [t.name, t.note]),
      ...[...g.constellations, ...g.weapons, ...g.artifacts].flatMap((x) => (x.note ? [x.note] : [])),
      ...g.combo.steps.flatMap((s) => (s.note ? [s.note] : []))]
    for (const n of texts) expect(named(n), JSON.stringify(n)).toBe(true)
  })
  it('lists real team members, including the character', () => {
    for (const t of g.teams) {
      expect(t.members).toHaveLength(4)
      expect(t.members).toContain(key)
      for (const m of t.members) expect(characters[m], m).toBeDefined()
    }
  })
  it('rates each constellation at most once', () => {
    const cs = g.constellations.map((c) => c.c)
    expect(new Set(cs).size).toBe(cs.length)
    for (const c of cs) expect(c >= 1 && c <= 6).toBe(true)
  })
  it('names real weapons, one signature at most', () => {
    for (const w of g.weapons) expect(weaponIds[w.id], String(w.id)).toBeDefined()
    expect(g.weapons.filter((w) => w.signature).length).toBeLessThanOrEqual(1)
  })
  it('recommends real artifact sets: one 4-piece set, or two 2-piece sets', () => {
    const sets = artifactSets as Record<string, { e2?: unknown; e4?: unknown }>
    for (const a of g.artifacts) {
      if (a.kind === 'mix') { expect(a.bonus.length).toBeGreaterThan(0); continue }
      expect(a.sets).toHaveLength(a.kind === '4' ? 1 : 2)
      for (const id of a.sets) expect(sets[id], String(id)).toBeDefined()
      if (a.kind === '4') expect(sets[a.sets[0]].e4).toBeDefined()
      else for (const id of a.sets) expect(sets[id].e2).toBeDefined()
    }
  })
  it('cites a listed source for every figure', () => {
    for (const x of [...g.constellations, ...g.weapons]) if (x.gain) expect(g.sources[x.gain.source]).toBeDefined()
    expect(g.sources.length).toBeGreaterThan(0)
  })
})

describe('plainText', () => {
  it('drops game markup and bold markers', async () => {
    const { plainText } = await import('./guide')
    expect(plainText('<color=#FFD780FF>Volonté</color> **Nettoyeuse**')).toBe('Volonté Nettoyeuse')
  })
})
