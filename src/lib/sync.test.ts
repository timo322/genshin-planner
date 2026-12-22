// @vitest-environment happy-dom
import type { SupabaseClient } from '@supabase/supabase-js'
import { beforeEach, describe, expect, it } from 'vitest'
import { syncOnce } from './sync'

/**
 * In-memory stand-in for the two Supabase tables, implementing only the query
 * shapes syncOnce uses. Enough to run the real engine across "devices".
 */
function fakeServer() {
  const events: { user: string; id: string; item: string; delta: number; at: number; seq: number }[] = []
  const kv = new Map<string, { key: string; value: unknown; updated_at: number }>()
  let seq = 0
  const client = (user: string) => ({
    from(table: string) {
      if (table === 'stock_events') {
        return {
          async upsert(rows: { id: string; item: string; delta: number; at: number }[]) {
            for (const r of rows) {
              if (!events.some((e) => e.user === user && e.id === r.id)) events.push({ ...r, user, seq: ++seq })
            }
            return { error: null }
          },
          select() {
            let after = 0
            let limit = Infinity
            const q = {
              gt(_c: string, v: number) { after = v; return q },
              order() { return q },
              limit(n: number) { limit = n; return q },
              then(res: (v: { data: unknown; error: null }) => void) {
                res({ data: events.filter((e) => e.user === user && e.seq > after).slice(0, limit), error: null })
              },
            }
            return q
          },
        }
      }
      return {
        async upsert(rows: { key: string; value: unknown; updated_at: number }[]) {
          for (const r of rows) kv.set(`${user}/${r.key}`, r)
          return { error: null }
        },
        async select() {
          return { data: [...kv].filter(([k]) => k.startsWith(`${user}/`)).map(([, v]) => v), error: null }
        },
      }
    },
  }) as unknown as SupabaseClient
  return { client, events, kv }
}

/** Each device is a localStorage snapshot swapped in and out. */
function device(initial: Record<string, unknown> = {}) {
  const store: Record<string, string> = {}
  for (const [k, v] of Object.entries(initial)) store[k] = JSON.stringify(v)
  return {
    use() { localStorage.clear(); for (const [k, v] of Object.entries(store)) localStorage.setItem(k, v) },
    save() { for (const k of Object.keys(store)) delete store[k]; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i)!; store[k] = localStorage.getItem(k)! } },
    get<T>(k: string): T { return JSON.parse(store[k]) as T },
  }
}

async function run(d: ReturnType<typeof device>, client: SupabaseClient, user = 'u1') {
  d.use()
  await syncOnce(client, user)
  d.save()
}

const total = (events: { item: string; delta: number }[], item: string) =>
  events.filter((e) => e.item === item).reduce((s, e) => s + e.delta, 0)

describe('syncOnce across two devices', () => {
  let server: ReturnType<typeof fakeServer>
  beforeEach(() => { server = fakeServer() })

  it('merges offline stock from both devices without loss', async () => {
    const phone = device({ 'gp.stockEvents': [{ id: 'p1', item: 'x', delta: 3, at: 1 }] })
    const pc = device({ 'gp.stockEvents': [{ id: 'c1', item: 'x', delta: 2, at: 2 }, { id: 'c2', item: 'y', delta: 1, at: 3 }] })
    await run(phone, server.client('u1'))
    await run(pc, server.client('u1'))
    await run(phone, server.client('u1'))
    for (const d of [phone, pc]) {
      const ev = d.get<{ item: string; delta: number; s?: 1 }[]>('gp.stockEvents')
      expect(total(ev, 'x')).toBe(5)
      expect(total(ev, 'y')).toBe(1)
      expect(ev.every((e) => e.s === 1)).toBe(true)
    }
    expect(server.events).toHaveLength(3) // nothing uploaded twice
  })

  it('keeps the newest goal and propagates a reset to default', async () => {
    // Both devices have joined the account; then each edits the same goal.
    const phone = device()
    const pc = device()
    await run(phone, server.client('u1'))
    await run(pc, server.client('u1'))
    const setGoal = (d: ReturnType<typeof device>, goal: unknown, at: number) => {
      d.use()
      localStorage.setItem('gp.targets', JSON.stringify({ '10000029': goal }))
      localStorage.setItem('gp.kvMeta', JSON.stringify({ 'target:10000029': { at, dirty: true } }))
      d.save()
    }
    setGoal(phone, { level: 80, talents: [6, 6, 6] }, 100)
    setGoal(pc, { level: 90, talents: [9, 9, 9] }, 200)
    await run(phone, server.client('u1'))
    await run(pc, server.client('u1'))
    await run(phone, server.client('u1'))
    expect(phone.get<Record<string, unknown>>('gp.targets')['10000029']).toEqual({ level: 90, talents: [9, 9, 9] })

    // Phone resets the goal later: the PC loses it too.
    phone.use()
    localStorage.setItem('gp.targets', '{}')
    localStorage.setItem('gp.kvMeta', JSON.stringify({ 'target:10000029': { at: 300, dirty: true } }))
    phone.save()
    await run(phone, server.client('u1'))
    await run(pc, server.client('u1'))
    expect(pc.get<Record<string, unknown>>('gp.targets')).toEqual({})
  })

  it('keeps accounts apart and re-uploads everything for a new account', async () => {
    const d = device({ 'gp.stockEvents': [{ id: 'a', item: 'x', delta: 4, at: 1 }], 'gp.uid': '700000001' })
    await run(d, server.client('u1'), 'u1')
    await run(d, server.client('u2'), 'u2')
    expect(server.events.filter((e) => e.user === 'u2')).toHaveLength(1)
    const other = device()
    await run(other, server.client('u1'), 'u1')
    expect(total(other.get('gp.stockEvents'), 'x')).toBe(4)
    expect(other.get<string>('gp.uid')).toBe('700000001')
  })

  it('lets the account win when a device joins it, even over newer local values', async () => {
    const pc = device({ 'gp.uid': '700000001', 'gp.kvMeta': { uid: { at: 100, dirty: true } } })
    await run(pc, server.client('u1'), 'u1')
    // Fresh device: the player had to type some UID to get past onboarding,
    // later than the account's value, before signing in.
    const priv = device({
      'gp.uid': '618285856',
      'gp.targets': { '10000029': { level: 80, talents: [6, 6, 6] } },
      'gp.kvMeta': { uid: { at: 999, dirty: true }, 'target:10000029': { at: 999, dirty: true } },
    })
    await run(priv, server.client('u1'), 'u1')
    expect(priv.get<string>('gp.uid')).toBe('700000001')
    expect(server.kv.get('u1/uid')?.value).toBe('700000001')
    // Values the account does not have yet still join it.
    expect(server.kv.has('u1/target:10000029')).toBe(true)
  })
})
