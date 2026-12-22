import { useCallback, useEffect, useMemo, useState } from 'react'
import { foldStock } from './merge'

// Everything lives in localStorage first; sync (lib/sync.ts) reads and writes
// the same keys and announces its writes so mounted hooks re-read them.

const STORED_EVENT = 'gp:stored'
/** Fired on any local change that sync should upload. */
export const CHANGED_EVENT = 'gp:changed'

export function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? fallback : (JSON.parse(raw) as T)
  } catch {
    return fallback
  }
}

/** Write from outside React (sync) and refresh every hook bound to `key`. */
export function writeStored(key: string, value: unknown) {
  try {
    if (value === undefined) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage full or disabled: the in-memory copy still updates below.
  }
  window.dispatchEvent(new CustomEvent(STORED_EVENT, { detail: key }))
}

/** State mirrored to localStorage under the given key. */
export function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => readStored(key, initial))
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Storage full or disabled: keep working in memory.
    }
  }, [key, value])
  useEffect(() => {
    const onStored = (e: Event) => {
      if ((e as CustomEvent).detail === key) setValue(readStored(key, initial))
    }
    window.addEventListener(STORED_EVENT, onStored)
    return () => window.removeEventListener(STORED_EVENT, onStored)
    // `initial` is only a fallback for a missing key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return [value, setValue] as const
}

// ---------------------------------------------------------------------------
// Last-writer-wins values (UID, resin, goals) carry a timestamp per sync key.

export const KV_META_KEY = 'gp.kvMeta'
export type KvMeta = Record<string, { at: number; dirty: boolean }>

/** Record that sync key `kvKey` (e.g. "uid", "target:10000029") just changed here. */
export function stamp(kvKey: string) {
  const meta = readStored<KvMeta>(KV_META_KEY, {})
  meta[kvKey] = { at: Date.now(), dirty: true }
  try {
    localStorage.setItem(KV_META_KEY, JSON.stringify(meta))
  } catch {
    // Without storage there is nothing to sync anyway.
  }
  window.dispatchEvent(new Event(CHANGED_EVENT))
}

// ---------------------------------------------------------------------------

/**
 * Stock as an append-only event log ("+3 Philosophies of Equity"), so sync can
 * merge devices by unioning events instead of overwriting totals.
 * `s` marks events already uploaded to the signed-in account.
 */
export type StockEvent = { id: string; item: string; delta: number; at: number; s?: 1 }
export const EVENTS_KEY = 'gp.stockEvents'

export function useStock() {
  const [events, setEvents] = useStored<StockEvent[]>(EVENTS_KEY, [])
  const stock = useMemo(() => foldStock(events), [events])
  const add = useCallback(
    (item: string, delta: number) => {
      setEvents((prev) => {
        const current = foldStock(prev.filter((e) => e.item === item))[item] ?? 0
        const applied = Math.max(-current, delta)
        if (applied === 0) return prev
        return [...prev, { id: crypto.randomUUID(), item, delta: applied, at: Date.now() }]
      })
      window.dispatchEvent(new Event(CHANGED_EVENT))
    },
    [setEvents],
  )
  return { stock, add }
}

/** Re-renders every `ms` so clocks stay live. */
export function useNow(ms = 30_000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), ms)
    return () => clearInterval(id)
  }, [ms])
  return now
}
