import type { Dict, ShowcaseError } from '../i18n'

type Props = {
  t: Dict
  state: { status: 'loading' | 'ready' | 'error'; error?: ShowcaseError; retry: () => void }
  unsupported: number
  /** Cards are on screen (fresh or cached), so problems become a notice, not a page. */
  hasData: boolean
}

/** Loading, error and partial-data notices above the grid. */
export function ShowcaseStatus({ t, state, unsupported, hasData }: Props) {
  if (state.status === 'error' && state.error) {
    const offline = state.error === 'network' && hasData
    return (
      <div className={`notice${hasData ? '' : ' notice--block'}`} role="alert">
        <p>{offline ? t.stale : t.errors[state.error]}</p>
        {state.error !== 'invalid_uid' && state.error !== 'not_found' && (
          <button type="button" className="btn-link" onClick={state.retry}>{t.retry}</button>
        )}
      </div>
    )
  }
  if (state.status === 'loading' && hasData) {
    return <p className="notice notice--quiet" role="status">{t.loading}</p>
  }
  if (state.status === 'loading') return <p className="sr-only" role="status">{t.loading}</p>
  if (unsupported > 0) return <p className="notice notice--quiet">{t.unsupported(unsupported)}</p>
  return null
}
