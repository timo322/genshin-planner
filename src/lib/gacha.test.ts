import { describe, expect, it } from 'vitest'
import { chanceWithin, fiveStarRate, wishesFor } from './gacha'

describe('fiveStarRate', () => {
  it('follows base rate, soft pity and hard pity', () => {
    expect(fiveStarRate('character', 1)).toBe(0.006)
    expect(fiveStarRate('character', 73)).toBe(0.006)
    expect(fiveStarRate('character', 74)).toBeCloseTo(0.066)
    expect(fiveStarRate('character', 90)).toBe(1)
    expect(fiveStarRate('weapon', 80)).toBe(1)
  })
})

describe('chanceWithin', () => {
  it('is certain within 180 wishes on the character banner', () => {
    expect(chanceWithin('character', { pity: 0, guaranteed: false }, 180)).toBeCloseTo(1, 6)
  })
  it('a guarantee at pity 89 makes the next wish certain', () => {
    expect(chanceWithin('character', { pity: 89, guaranteed: true }, 1)).toBeCloseTo(1, 6)
  })
  it('without guarantee, 90 wishes give between 50 and 100 %', () => {
    const p = chanceWithin('character', { pity: 0, guaranteed: false }, 90)
    expect(p).toBeGreaterThan(0.5)
    expect(p).toBeLessThan(1)
  })
  it('more wishes never lower the chance', () => {
    let last = 0
    for (const n of [10, 40, 75, 90, 120, 160]) {
      const p = chanceWithin('character', { pity: 20, guaranteed: false }, n)
      expect(p).toBeGreaterThanOrEqual(last)
      last = p
    }
  })
  it('two copies need more wishes than one', () => {
    const s = { pity: 0, guaranteed: false }
    expect(chanceWithin('character', s, 150, 2)).toBeLessThan(chanceWithin('character', s, 150, 1))
    expect(chanceWithin('character', s, 360, 2)).toBeCloseTo(1, 6)
  })
  it('the weapon banner is certain within 160 wishes', () => {
    expect(chanceWithin('weapon', { pity: 0, guaranteed: false }, 160)).toBeCloseTo(1, 6)
  })
})

describe('wishesFor', () => {
  it('about 76 wishes for a coin-flip 5★ on average luck at 50 %', () => {
    const n = wishesFor('character', { pity: 0, guaranteed: true }, 0.5)
    expect(n).toBeGreaterThan(70)
    expect(n).toBeLessThan(80)
  })
})
