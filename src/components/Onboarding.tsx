import { useId, useState } from 'react'
import type { Dict } from '../i18n'
import { serverFromUid } from '../lib/game'

type Props = { t: Dict; onUid: (uid: string) => void; onSample: () => void }

export function Onboarding({ t, onUid, onSample }: Props) {
  const [error, setError] = useState(false)
  const id = useId()
  return (
    <section className="onboard">
      <h1>{t.onboardTitle}</h1>
      <p>{t.onboardBody}</p>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          const uid = String(new FormData(e.currentTarget).get('uid') ?? '').trim()
          if (serverFromUid(uid)) onUid(uid)
          else setError(true)
        }}
      >
        <label htmlFor={id}>{t.uidLabel}</label>
        <div className="onboard__row">
          <input id={id} name="uid" inputMode="numeric" autoComplete="off" placeholder="700000000"
            aria-invalid={error} aria-describedby={`${id}-help`}
            onChange={() => error && setError(false)} />
          <button type="submit" data-magnetic className="btn-primary">{t.uidSubmit}</button>
        </div>
        <p id={`${id}-help`} className={error ? 'onboard__error' : 'onboard__help'} role={error ? 'alert' : undefined}>
          {error ? t.uidInvalid : t.uidHelp}
        </p>
      </form>
      <button type="button" className="btn-link" onClick={onSample}>{t.sample}</button>
    </section>
  )
}
