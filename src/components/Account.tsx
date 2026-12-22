import { useEffect, useId, useRef, useState } from 'react'
import type { Dict } from '../i18n'
import type { useSync } from '../lib/sync'

type Sync = ReturnType<typeof useSync>
type Props = { sync: Sync; t: Dict; locale: string }

/** Header button showing sync state; opens sign-in or account details. */
export function Account({ sync, t, locale }: Props) {
  const [open, setOpen] = useState(false)
  const signedIn = !!sync.email
  return (
    <>
      <button type="button" className={`acct acct--${sync.status}`} onClick={() => { void sync.prepare(); setOpen(true) }}
        aria-label={signedIn ? `${t.account} · ${t.syncStatus[sync.status]}` : t.syncCta}>
        <svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18">
          <path d="M5.5 15.5h9a3.5 3.5 0 0 0 .4-7A5 5 0 0 0 5.3 7.6 4 4 0 0 0 5.5 15.5z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
        <span className="acct__label">{signedIn ? t.syncStatus[sync.status] : t.syncCta}</span>
        {signedIn && <i className="acct__dot" aria-hidden="true" />}
      </button>
      {open && <AccountDialog sync={sync} t={t} locale={locale} onClose={() => setOpen(false)} />}
    </>
  )
}

function AccountDialog({ sync, t, locale, onClose }: Props & { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const emailId = useId()
  const codeId = useId()
  const [sent, setSent] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // See TargetDialog: no close() in cleanup (StrictMode would close it at once).
  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
  }, [])

  const close = () => ref.current?.close()
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const email = String(new FormData(e.currentTarget).get('email') ?? '').trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError(t.emailInvalid)
    setBusy(true)
    setError(null)
    try {
      await sync.signIn(email)
      setSent(email)
    } catch (err) {
      const status = (err as { status?: number }).status
      setError(status === 429 ? t.emailRateLimited : t.emailFailed)
    } finally {
      setBusy(false)
    }
  }

  const submitCode = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!sent) return
    const code = String(new FormData(e.currentTarget).get('code') ?? '').replace(/\D/g, '')
    if (code.length < 6) return setError(t.codeInvalid)
    setBusy(true)
    setError(null)
    try {
      await sync.verifyCode(sent, code)
      close()
    } catch (err) {
      const status = (err as { status?: number }).status
      setError(status === 429 ? t.emailRateLimited : t.codeWrong)
    } finally {
      setBusy(false)
    }
  }

  const last = sync.lastSync
    ? new Date(sync.lastSync).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
    : null

  return (
    <dialog ref={ref} className="sheet" aria-labelledby={titleId} onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) close() }}>
      <div className="sheet__body">
        <header className="sheet__head sheet__head--plain">
          <div>
            <h2 id={titleId}>{sync.email ? t.account : t.syncTitle}</h2>
            <p>{sync.email ? sync.email : t.syncPitch}</p>
          </div>
        </header>

        {sync.email ? (
          <>
            <p className={`sync-state sync-state--${sync.status}`} role="status">
              <i aria-hidden="true" />
              <span>{t.syncStatus[sync.status]}{last && sync.status === 'synced' ? ` · ${t.syncedAt(last)}` : ''}</span>
            </p>
            {(sync.status === 'error' || sync.status === 'offline') && (
              <button type="button" className="btn-ghost" onClick={() => void sync.syncNow()}>{t.retry}</button>
            )}
            <p className="sheet__note">{t.syncNote}</p>
            <footer className="sheet__foot">
              <button type="button" className="btn-link" onClick={() => { void sync.signOut(); close() }}>{t.signOut}</button>
              <span className="sheet__spacer" />
              <button type="button" className="btn-primary" onClick={close}>{t.close}</button>
            </footer>
          </>
        ) : sent ? (
          <>
            <p className="sync-sent" role="status">{t.emailSent(sent)}</p>
            <form className="sheet__form" onSubmit={submitCode} noValidate>
              <label htmlFor={codeId} className="sheet__label">{t.codeLabel}</label>
              <input id={codeId} name="code" type="text" inputMode="numeric" autoComplete="one-time-code"
                pattern="[0-9]*" maxLength={10} required autoFocus className="field field--code" placeholder="123456"
                aria-invalid={!!error} aria-describedby={error ? `${codeId}-err` : undefined} />
              {error && <p id={`${codeId}-err`} className="field-error" role="alert">{error}</p>}
              <footer className="sheet__foot">
                <button type="button" className="btn-link" onClick={() => { setSent(null); setError(null) }}>{t.emailOther}</button>
                <span className="sheet__spacer" />
                <button type="submit" className="btn-primary" disabled={busy} aria-busy={busy}>
                  {busy ? t.codeChecking : t.codeSubmit}
                </button>
              </footer>
            </form>
          </>
        ) : (
          <form className="sheet__form" onSubmit={submit} noValidate>
            <label htmlFor={emailId} className="sheet__label">{t.emailLabel}</label>
            <input id={emailId} name="email" type="email" autoComplete="email" inputMode="email" required
              className="field" placeholder="nom@exemple.fr" aria-invalid={!!error} aria-describedby={error ? `${emailId}-err` : undefined} />
            {error && <p id={`${emailId}-err`} className="field-error" role="alert">{error}</p>}
            <footer className="sheet__foot">
              <button type="button" className="btn-ghost" onClick={close}>{t.cancel}</button>
              <span className="sheet__spacer" />
              <button type="submit" className="btn-primary" disabled={busy} aria-busy={busy}>
                {busy ? t.emailSending : t.emailSend}
              </button>
            </footer>
          </form>
        )}
      </div>
    </dialog>
  )
}
