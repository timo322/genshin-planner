// Pure merge rules for multi-device sync. No I/O here, so they are unit-tested.

import type { StockEvent } from './storage'

/**
 * Union of two event logs by id. Order does not matter for totals, but keeping
 * local order first then new remote events in time order makes logs stable.
 */
export function unionEvents(local: StockEvent[], remote: StockEvent[]): StockEvent[] {
  const seen = new Set(local.map((e) => e.id))
  const fresh = remote.filter((e) => !seen.has(e.id)).sort((a, b) => a.at - b.at)
  return fresh.length ? [...local, ...fresh] : local
}

/** Stock per item. Never below 0, even if two offline devices both removed. */
export function foldStock(events: StockEvent[]): Record<string, number> {
  const acc: Record<string, number> = {}
  for (const e of events) acc[e.item] = (acc[e.item] ?? 0) + e.delta
  for (const k in acc) if (acc[k] < 0) acc[k] = 0
  return acc
}

/** One last-writer-wins value: `at` is when it was last set on its device. */
export type Stamped = { value: unknown; at: number }

export type KvPlan = {
  /** Remote values newer than ours: write them locally. */
  apply: Record<string, Stamped>
  /** Local values newer than the server's (or absent there): upload them. */
  push: Record<string, Stamped>
}

/**
 * Compare local and remote stamps key by key. Ties keep the remote copy, so two
 * devices converge on the same value instead of re-uploading forever.
 */
export function planKv(local: Record<string, Stamped>, remote: Record<string, Stamped>): KvPlan {
  const apply: Record<string, Stamped> = {}
  const push: Record<string, Stamped> = {}
  for (const key of new Set([...Object.keys(local), ...Object.keys(remote)])) {
    const l = local[key]
    const r = remote[key]
    if (r && (!l || r.at >= l.at)) {
      if (!l || r.at > l.at || JSON.stringify(r.value) !== JSON.stringify(l.value)) apply[key] = r
    } else if (l) {
      push[key] = l
    }
  }
  return { apply, push }
}
