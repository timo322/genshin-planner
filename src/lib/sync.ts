import type { Session, SupabaseClient } from '@supabase/supabase-js'
import { useCallback, useEffect, useRef, useState } from 'react'
import { planKv, unionEvents, type Stamped } from './merge'
import {
  CHANGED_EVENT, EVENTS_KEY, KV_META_KEY, readStored, writeStored,
  type KvMeta, type StockEvent,
} from './storage'

// Optional account sync. Without these two variables the app stays local-only
// and the account button is hidden. The publishable key is public by design:
// row-level security (supabase/migrations) is what protects each account.
const URL = import.meta.env.VITE_SUPABASE_URL as string | undefined
const KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined
/** Sync is configured for this build (env vars present). */
const ENABLED = !!(URL && KEY)
let clientPromise: Promise<SupabaseClient> | null = null
/**
 * The Supabase client, loaded on first use: supabase-js is about a third of
 * the bundle and the Today screen never needs it to render.
 */
export function getClient(): Promise<SupabaseClient> | null {
  if (!ENABLED) return null
  clientPromise ??= import('@supabase/supabase-js').then(({ createClient }) => createClient(URL!, KEY!))
  return clientPromise
}

/**
 * Whether supabase-js is worth loading now: a session is stored on this device
 * (its default `sb-<ref>-auth-token` key), or the page is a sign-in link
 * return. Otherwise it waits for the account dialog, so visitors who never
 * sync never download it.
 */
function sessionLikely(): boolean {
  if (/[#&](access_token|error)=|[?&]code=/.test(window.location.hash + window.location.search)) return true
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (k?.startsWith('sb-') && k.endsWith('-auth-token')) return true
  }
  return false
}

const CURSOR_KEY = 'gp.sync.cursor'
const USER_KEY = 'gp.sync.user'
const LAST_KEY = 'gp.sync.last'
/** Re-read this many rows behind the cursor: identity values can commit out of order. */
const SEQ_OVERLAP = 50
const PAGE = 1000

// --- local <-> sync-key mapping ---------------------------------------------
// "uid" -> gp.uid, "resin" -> gp.resin, "target:<id>" -> gp.targets[id],
// "track:<key>" -> gp.tracked[key].
const MAPS = { 'target:': 'gp.targets', 'track:': 'gp.tracked' } as const

function readLocalKv(meta: KvMeta): Record<string, Stamped> {
  const out: Record<string, Stamped> = {}
  const at = (k: string) => meta[k]?.at ?? 0 // never-stamped data loses to the server
  const uid = readStored<string | null>('gp.uid', null)
  if (uid !== null || meta.uid) out.uid = { value: uid, at: at('uid') }
  const resin = readStored<unknown>('gp.resin', null)
  if (resin !== null || meta.resin) out.resin = { value: resin, at: at('resin') }
  for (const [prefix, storeKey] of Object.entries(MAPS)) {
    const map = readStored<Record<string, unknown>>(storeKey, {})
    const keys = new Set([...Object.keys(map).map((id) => prefix + id), ...Object.keys(meta).filter((k) => k.startsWith(prefix))])
    for (const k of keys) out[k] = { value: map[k.slice(prefix.length)] ?? null, at: at(k) }
  }
  return out
}

function applyLocalKv(apply: Record<string, Stamped>) {
  const maps = new Map<string, Record<string, unknown>>()
  for (const [k, { value }] of Object.entries(apply)) {
    if (k === 'uid' || k === 'resin') { writeStored(`gp.${k}`, value); continue }
    const prefix = (Object.keys(MAPS) as (keyof typeof MAPS)[]).find((p) => k.startsWith(p))
    if (!prefix) continue
    const map = maps.get(prefix) ?? { ...readStored<Record<string, unknown>>(MAPS[prefix], {}) }
    maps.set(prefix, map)
    if (value === null) delete map[k.slice(prefix.length)]
    else map[k.slice(prefix.length)] = value
  }
  for (const [prefix, map] of maps) writeStored(MAPS[prefix as keyof typeof MAPS], map)
}

// --- one sync pass ------------------------------------------------------------

type EventRow = { id: string; item: string; delta: number; at: number; seq: number }
type KvRow = { key: string; value: unknown; updated_at: number }

export async function syncOnce(client: SupabaseClient, userId: string) {
  // A different account signed in on this device: everything local is "new" to it.
  if (readStored<string | null>(USER_KEY, null) !== userId) {
    writeStored(EVENTS_KEY, readStored<StockEvent[]>(EVENTS_KEY, []).map(({ s: _s, ...e }) => e))
    // Joining an account: its values win over this device's, however recent
    // (a fresh device had to type a UID before it could sign in). Stamps drop
    // to 0, so planKv applies every key the account has and only uploads the
    // ones it lacks.
    const meta = readStored<KvMeta>(KV_META_KEY, {})
    for (const k in meta) meta[k] = { at: 0, dirty: true }
    localStorage.setItem(KV_META_KEY, JSON.stringify(meta))
    localStorage.removeItem(CURSOR_KEY)
    localStorage.setItem(USER_KEY, JSON.stringify(userId))
  }

  // 1. Upload events not yet on the server. Re-sending one is harmless.
  const pending = readStored<StockEvent[]>(EVENTS_KEY, []).filter((e) => !e.s)
  for (let i = 0; i < pending.length; i += PAGE) {
    const rows = pending.slice(i, i + PAGE).map(({ id, item, delta, at }) => ({ id, item, delta, at }))
    const { error } = await client.from('stock_events').upsert(rows, { onConflict: 'user_id,id', ignoreDuplicates: true })
    if (error) throw error
  }
  const sent = new Set(pending.map((e) => e.id))

  // 2. Download events after the cursor and union them in.
  let cursor = readStored<number>(CURSOR_KEY, 0)
  const remote: StockEvent[] = []
  for (let from = Math.max(0, cursor - SEQ_OVERLAP); ; ) {
    const { data, error } = await client.from('stock_events')
      .select('id,item,delta,at,seq').gt('seq', from).order('seq').limit(PAGE)
    if (error) throw error
    const rows = data as EventRow[]
    for (const r of rows) remote.push({ id: r.id, item: r.item, delta: r.delta, at: Number(r.at), s: 1 })
    if (rows.length) cursor = Math.max(cursor, Number(rows[rows.length - 1].seq))
    if (rows.length < PAGE) break
    from = Number(rows[rows.length - 1].seq)
  }
  // Re-read: the player may have tapped +1 while we were on the network.
  const local = readStored<StockEvent[]>(EVENTS_KEY, []).map((e) => (sent.has(e.id) ? { ...e, s: 1 as const } : e))
  writeStored(EVENTS_KEY, unionEvents(local, remote))
  localStorage.setItem(CURSOR_KEY, JSON.stringify(cursor))

  // 3. Last-writer-wins values: download all (a few dozen rows), compare, upload ours.
  const { data: kvData, error: kvError } = await client.from('user_kv').select('key,value,updated_at')
  if (kvError) throw kvError
  const remoteKv: Record<string, Stamped> = {}
  for (const r of kvData as KvRow[]) remoteKv[r.key] = { value: r.value, at: Number(r.updated_at) }
  const meta = readStored<KvMeta>(KV_META_KEY, {})
  const { apply, push } = planKv(readLocalKv(meta), remoteKv)
  applyLocalKv(apply)
  for (const [k, s] of Object.entries(apply)) meta[k] = { at: s.at, dirty: false }
  const rows = Object.entries(push).map(([key, s]) => ({ key, value: s.value, updated_at: s.at }))
  if (rows.length) {
    const { error } = await client.from('user_kv').upsert(rows, { onConflict: 'user_id,key' })
    if (error) throw error
  }
  for (const [k, s] of Object.entries(push)) meta[k] = { at: s.at, dirty: false }
  localStorage.setItem(KV_META_KEY, JSON.stringify(meta))
  localStorage.setItem(LAST_KEY, JSON.stringify(Date.now()))
}

// --- React hook ---------------------------------------------------------------

export type SyncStatus = 'off' | 'signed-out' | 'syncing' | 'synced' | 'offline' | 'error'

/**
 * Session plus automatic sync: after sign-in, on every local change (debounced),
 * when the tab regains focus and when the connection comes back.
 */
export function useSync() {
  const [session, setSession] = useState<Session | null>(null)
  const [status, setStatus] = useState<SyncStatus>(ENABLED ? 'signed-out' : 'off')
  const [supabase, setClient] = useState<SupabaseClient | null>(null)
  const [lastSync, setLastSync] = useState<number | null>(() => readStored<number | null>(LAST_KEY, null))
  const running = useRef<Promise<void> | null>(null)
  const again = useRef(false)
  const userId = session?.user.id ?? null

  // Load the client and follow the session: at once when a session is likely,
  // else on the first call to connect() (account dialog, sign-in).
  const connected = useRef<Promise<SupabaseClient | null> | null>(null)
  const unsub = useRef<(() => void) | null>(null)
  const connect = useCallback((): Promise<SupabaseClient | null> => {
    connected.current ??= (getClient() ?? Promise.resolve(null)).then((client) => {
      if (!client) return null
      setClient(client)
      client.auth.getSession().then(({ data }) => setSession(data.session))
      const { data } = client.auth.onAuthStateChange((_e, s) => setSession(s))
      unsub.current = () => data.subscription.unsubscribe()
      return client
    })
    return connected.current
  }, [])
  useEffect(() => {
    if (ENABLED && sessionLikely()) void connect()
    return () => unsub.current?.()
  }, [connect])

  const run = useCallback(async () => {
    if (!supabase || !userId) return
    if (running.current) {
      again.current = true // a change landed mid-sync: go once more after
      return running.current
    }
    if (!navigator.onLine) {
      setStatus('offline')
      return
    }
    setStatus('syncing')
    running.current = (async () => {
      try {
        do {
          again.current = false
          await syncOnce(supabase, userId)
        } while (again.current)
        setStatus('synced')
        setLastSync(Date.now())
      } catch (err) {
        console.warn('sync failed', err)
        setStatus(navigator.onLine ? 'error' : 'offline')
      } finally {
        running.current = null
      }
    })()
    return running.current
  }, [supabase, userId])

  useEffect(() => {
    if (!supabase) return
    if (!userId) {
      setStatus('signed-out')
      return
    }
    void run()
    let timer: number | undefined
    const soon = () => {
      clearTimeout(timer)
      timer = window.setTimeout(run, 1500)
    }
    const onVisible = () => document.visibilityState === 'visible' && void run()
    window.addEventListener(CHANGED_EVENT, soon)
    window.addEventListener('online', soon)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearTimeout(timer)
      window.removeEventListener(CHANGED_EVENT, soon)
      window.removeEventListener('online', soon)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [supabase, userId, run])

  const signIn = useCallback(async (email: string) => {
    const client = await connect()
    if (!client) throw new Error('sync disabled')
    const { error } = await client.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: window.location.origin, shouldCreateUser: true },
    })
    if (error) throw error
  }, [connect])

  // The emailed code signs in *this* device even when the link would open
  // elsewhere (mail on the PC, app on the phone, private window).
  const verifyCode = useCallback(async (email: string, code: string) => {
    const client = await connect()
    if (!client) throw new Error('sync disabled')
    const { error } = await client.auth.verifyOtp({ email, token: code, type: 'email' })
    if (error) throw error
  }, [connect])

  // Local data stays on the device: signing out only stops syncing.
  const signOut = useCallback(async () => {
    await (await getClient())?.auth.signOut()
  }, [])

  return {
    enabled: ENABLED, email: session?.user.email ?? null, status, lastSync,
    /** Start loading the client ahead of a sign-in (account dialog opened). */
    prepare: connect,
    signIn, verifyCode, signOut, syncNow: run,
  }
}
