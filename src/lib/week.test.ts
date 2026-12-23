import { describe, expect, it } from 'vitest'
import { RUN_YIELD } from './game'
import { domainsOf, weekPlan, WEAPON_RUN_YIELD } from './week'
import type { Plan } from '../plan'

const zero = { teachings: 0, guide: 0, philosophies: 0 }
const plan = (key: string, books: [string, number][], mats: [number, number][] = []) =>
  ({
    character: { key },
    books: books.map(([series, phil]) => ({ series, missing: { ...zero, philosophies: phil } })),
    materials: mats.map(([id, missing]) => ({ id, need: missing, owned: 0, missing })),
  }) as unknown as Plan

describe('domainsOf', () => {
  it('merges characters sharing a book series and counts runs', () => {
    const d = domainsOf([plan('a', [['freedom', 10]]), plan('b', [['freedom', 5]])])
    expect(d).toHaveLength(1)
    expect(d[0].chars).toEqual(['a', 'b'])
    expect(d[0].runs).toBe(Math.ceil((15 * 9) / RUN_YIELD))
  })
  it('weighs weapon tiers 1/3/9/27 inside one family', () => {
    const d = domainsOf([plan('a', [], [[114001, 3], [114004, 1]])])
    expect(d[0].kind).toBe('weapon')
    expect(d[0].runs).toBe(Math.ceil((3 + 27) / WEAPON_RUN_YIELD))
  })
  it('books and weapon materials open the same day share it', () => {
    // Monday: Freedom books and the 114001 family both open.
    const { days } = weekPlan([plan('a', [['freedom', 100]], [[114004, 20]])], 1)
    expect(days[0].runs.map((r) => r.domain.kind).sort()).toEqual(['books', 'weapon'])
  })
  it('skips what is already in stock', () => {
    expect(domainsOf([plan('a', [['freedom', 0]], [[114001, 0]])])).toEqual([])
  })
})

describe('weekPlan', () => {
  it('only runs a domain on its open days (Monday/Thursday/Sunday for Freedom)', () => {
    const { days } = weekPlan([plan('a', [['freedom', 60]])], 1)
    const used = days.filter((d) => d.runs.length).map((d) => d.weekday)
    expect(used.every((w) => [1, 4, 0].includes(w))).toBe(true)
    expect(days[1].runs).toEqual([]) // Tuesday
  })
  it('never spends more runs than a day has', () => {
    const { days } = weekPlan([plan('a', [['freedom', 200], ['ballad', 200]]), plan('b', [['elysium', 200]])], 0)
    for (const d of days) expect(d.runs.reduce((s, r) => s + r.runs, 0) + d.spare).toBe(9)
  })
  it('a small need leaves spare runs and is fully planned', () => {
    const { days, left } = weekPlan([plan('a', [['freedom', 4]])], 1)
    expect(left.get('b:freedom')).toBe(0)
    expect(days[0].spare).toBeGreaterThan(0)
  })
  it('the domain with fewer chances left in the week goes first', () => {
    // From Saturday, on Sunday: Ballad opens again only on Wednesday (2 chances),
    // Freedom on Monday and Thursday (3 chances), so Ballad takes the day.
    const { days } = weekPlan([plan('a', [['freedom', 200], ['ballad', 200]])], 6)
    expect(days[1].weekday).toBe(0)
    const runsOf = (id: string) => days[1].runs.find((r) => r.domain.id === id)?.runs ?? 0
    expect(runsOf('b:ballad')).toBeGreaterThan(runsOf('b:freedom'))
    expect(runsOf('b:ballad') + runsOf('b:freedom')).toBe(9)
  })
})
