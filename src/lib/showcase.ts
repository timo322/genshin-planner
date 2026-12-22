import { useCallback, useEffect, useState } from 'react'
import { SAMPLE_SHOWCASE, SAMPLE_UID } from '../data/sample'
import type { ShowcaseError } from '../i18n'
import type { Showcase } from './gameData'
import { useStored } from './storage'

type State =
  | { status: 'loading'; data: Showcase | null }
  | { status: 'ready'; data: Showcase }
  | { status: 'error'; error: ShowcaseError; data: Showcase | null }

const KNOWN: ShowcaseError[] = ['invalid_uid', 'not_found', 'empty_showcase', 'maintenance', 'rate_limited', 'upstream']

async function fetchShowcase(uid: string, signal: AbortSignal): Promise<Showcase> {
  const res = await fetch(`/api/showcase/${uid}`, { signal })
  const body = await res.json().catch(() => null)
  if (!res.ok) {
    const code = body?.error
    throw (KNOWN.includes(code) ? code : 'upstream') as ShowcaseError
  }
  return body as Showcase
}

/**
 * The player's Enka showcase. The last good result is kept in localStorage, so
 * the screen opens instantly and still works offline; a fresh copy replaces it.
 */
export function useShowcase(uid: string | null) {
  const [saved, setSaved] = useStored<Showcase | null>('gp.showcase', null)
  const cached = saved && saved.uid === uid ? saved : null
  const [state, setState] = useState<State>({ status: 'loading', data: cached })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!uid) return
    if (uid === SAMPLE_UID) {
      setState({ status: 'ready', data: SAMPLE_SHOWCASE })
      return
    }
    const ctrl = new AbortController()
    setState({ status: 'loading', data: cached })
    fetchShowcase(uid, ctrl.signal).then(
      (data) => {
        setSaved(data)
        setState({ status: 'ready', data })
      },
      (err) => {
        if (ctrl.signal.aborted) return
        const error: ShowcaseError = typeof err === 'string' ? (err as ShowcaseError) : 'network'
        setState({ status: 'error', error, data: cached })
      },
    )
    return () => ctrl.abort()
    // `cached` is read as the fallback for this uid, not a trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid, attempt, setSaved])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  return { ...state, retry }
}
