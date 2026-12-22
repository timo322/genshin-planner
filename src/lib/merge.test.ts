import { describe, expect, it } from 'vitest'
import { foldStock, planKv, unionEvents } from './merge'

const ev = (id: string, item: string, delta: number, at = 0) => ({ id, item, delta, at })

describe('unionEvents', () => {
  it('adds only events it has not seen, oldest first', () => {
    const local = [ev('a', 'x', 1, 5)]
    const out = unionEvents(local, [ev('c', 'x', 3, 9), ev('a', 'x', 1, 5), ev('b', 'x', 2, 7)])
    expect(out.map((e) => e.id)).toEqual(['a', 'b', 'c'])
  })
  it('returns the same array when nothing is new', () => {
    const local = [ev('a', 'x', 1)]
    expect(unionEvents(local, [ev('a', 'x', 1)])).toBe(local)
  })
  it('is order-independent for totals', () => {
    const a = [ev('1', 'x', 3), ev('2', 'x', -1)]
    const b = [ev('3', 'x', 5)]
    expect(foldStock(unionEvents(a, b))).toEqual(foldStock(unionEvents(b, a)))
  })
})

describe('foldStock', () => {
  it('sums per item and never goes below zero', () => {
    // Two offline devices each removed the same 2 items.
    expect(foldStock([ev('1', 'x', 2), ev('2', 'x', -2), ev('3', 'x', -2), ev('4', 'y', 4)])).toEqual({ x: 0, y: 4 })
  })
})

describe('planKv', () => {
  it('takes the newer side per key', () => {
    const plan = planKv(
      { uid: { value: '700000001', at: 10 }, resin: { value: 50, at: 30 } },
      { uid: { value: '600000001', at: 20 }, resin: { value: 90, at: 25 } },
    )
    expect(plan.apply).toEqual({ uid: { value: '600000001', at: 20 } })
    expect(plan.push).toEqual({ resin: { value: 50, at: 30 } })
  })
  it('uploads keys the server lacks and downloads keys the device lacks', () => {
    const plan = planKv({ 'target:1': { value: null, at: 5 } }, { 'target:2': { value: { level: 80 }, at: 1 } })
    expect(plan.push).toEqual({ 'target:1': { value: null, at: 5 } })
    expect(plan.apply).toEqual({ 'target:2': { value: { level: 80 }, at: 1 } })
  })
  it('does nothing when both sides already agree', () => {
    expect(planKv({ uid: { value: 'a', at: 3 } }, { uid: { value: 'a', at: 3 } })).toEqual({ apply: {}, push: {} })
  })
  it('lets never-stamped local data (at 0) lose to the account', () => {
    const plan = planKv({ uid: { value: 'local', at: 0 } }, { uid: { value: 'account', at: 0 } })
    expect(plan.apply.uid?.value).toBe('account')
    expect(plan.push).toEqual({})
  })
})
