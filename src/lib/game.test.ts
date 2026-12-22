import { describe, expect, it } from 'vitest'
import {
  bookCost, currentResin, daysUntilOpen, deficit, gameWeekday, isOpen, nextReset,
  RESIN_MAX, resinFullAt, serverFromUid,
} from './game'
import { TALENT_MORA } from './gameData'

// Expected values are the game's published numbers, not re-derived from the code.

describe('serverFromUid', () => {
  it.each([
    ['612345678', 'america'],
    ['712345678', 'europe'],
    ['812345678', 'asia'],
    ['1812345678', 'asia'],
    ['912345678', 'tw_hk_mo'],
  ])('%s is %s', (uid, server) => expect(serverFromUid(uid)).toBe(server))

  it.each(['512345678', '12345', '7123456789', 'abc', ''])('rejects %j', (uid) => {
    expect(serverFromUid(uid)).toBeNull()
  })
})

describe('daily reset at 04:00 server time', () => {
  // 2026-12-21 is a Monday. Europe is UTC+1, so its reset is 03:00 UTC.
  it('Europe flips Sunday -> Monday at 03:00 UTC', () => {
    expect(gameWeekday('europe', new Date('2026-12-21T02:59:00Z'))).toBe(0)
    expect(gameWeekday('europe', new Date('2026-12-21T03:00:00Z'))).toBe(1)
  })

  it('America (UTC-5) resets at 09:00 UTC', () => {
    expect(gameWeekday('america', new Date('2026-12-21T08:59:00Z'))).toBe(0)
    expect(gameWeekday('america', new Date('2026-12-21T09:00:00Z'))).toBe(1)
    expect(nextReset('america', new Date('2026-12-21T05:00:00Z')).toISOString()).toBe('2026-12-21T09:00:00.000Z')
  })

  it('Asia (UTC+8) resets at 20:00 UTC the day before', () => {
    expect(gameWeekday('asia', new Date('2026-12-20T20:00:00Z'))).toBe(1)
    expect(nextReset('asia', new Date('2026-12-20T20:00:00Z')).toISOString()).toBe('2026-12-21T20:00:00.000Z')
  })

  it('next reset is always in the future and at most 24 h away', () => {
    for (const iso of ['2026-12-21T02:00:00Z', '2026-12-21T03:00:00Z', '2026-12-21T23:59:59Z']) {
      const now = new Date(iso)
      const ms = nextReset('europe', now).getTime() - now.getTime()
      expect(ms).toBeGreaterThan(0)
      expect(ms).toBeLessThanOrEqual(86_400_000)
    }
  })
})

describe('domain schedule', () => {
  it('Prosperity drops Monday, Thursday and Sunday only', () => {
    expect([0, 1, 2, 3, 4, 5, 6].filter((d) => isOpen('prosperity', d))).toEqual([0, 1, 4])
  })

  it('counts days until the domain reopens', () => {
    expect(daysUntilOpen('prosperity', 1)).toBe(0) // open today
    expect(daysUntilOpen('prosperity', 2)).toBe(2) // Tuesday -> Thursday
    expect(daysUntilOpen('prosperity', 5)).toBe(2) // Friday -> Sunday
  })
})

describe('talent costs', () => {
  it('one talent 1 -> 10 takes 3 teachings, 21 guides, 38 philosophies', () => {
    expect(bookCost([1], [10])).toEqual({ teachings: 3, guide: 21, philosophies: 38 })
  })

  it('three talents 4 -> 9 take 45 guides and 66 philosophies', () => {
    expect(bookCost([4, 4, 4], [9, 9, 9])).toEqual({ teachings: 0, guide: 45, philosophies: 66 })
  })

  it('uses each talent its own target, and skips talents already there', () => {
    expect(bookCost([1, 9, 10], [6, 9, 9])).toEqual({ teachings: 3, guide: 21, philosophies: 0 })
  })

  it('one talent 1 -> 10 costs 1,652,500 mora', () => {
    expect(TALENT_MORA.reduce((a, b) => a + b, 0)).toBe(1_652_500)
  })
})

describe('deficit with crafting (3 lower = 1 higher)', () => {
  it('crafts spare teachings into the guides still missing', () => {
    const need = { teachings: 0, guide: 2, philosophies: 0 }
    expect(deficit(need, { teachings: 6, guide: 0, philosophies: 0 }).guide).toBe(0)
    expect(deficit(need, { teachings: 5, guide: 0, philosophies: 0 }).guide).toBe(1)
  })

  it('never crafts downward', () => {
    const need = { teachings: 3, guide: 0, philosophies: 0 }
    expect(deficit(need, { teachings: 0, guide: 5, philosophies: 0 }).teachings).toBe(3)
  })
})

describe('resin', () => {
  const at = Date.UTC(2026, 11, 21, 12)
  it('regenerates 1 every 8 minutes, capped at 200', () => {
    expect(currentResin({ value: 150, at }, at + 8 * 60_000 - 1)).toBe(150)
    expect(currentResin({ value: 150, at }, at + 8 * 60_000)).toBe(151)
    expect(currentResin({ value: 150, at }, at + 24 * 3_600_000)).toBe(RESIN_MAX)
  })

  it('ignores a clock reading taken just before the snapshot (was showing 149)', () => {
    expect(currentResin({ value: 150, at }, at - 1)).toBe(150)
  })

  it('is full 50 x 8 minutes after 150, and now when already full', () => {
    expect(resinFullAt({ value: 150, at })).toBe(at + 400 * 60_000)
    expect(resinFullAt({ value: 200, at })).toBe(at)
  })
})
