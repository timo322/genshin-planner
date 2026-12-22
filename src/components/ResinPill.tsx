import { useId, useState } from 'react'
import type { Dict } from '../i18n'
import { RESIN_MAX, currentResin, resinFullAt, type ResinSnapshot } from '../lib/game'
import { REMINDER_LEAD_MIN, downloadIcs, resinIcs } from '../lib/reminder'

type Props = {
  snapshot: ResinSnapshot | null
  now: Date
  locale: string
  t: Dict
  onSet: (s: ResinSnapshot) => void
}

const R = 9
const C = 2 * Math.PI * R

/** Ring gauge: how full the resin is, at a glance. */
function Gauge({ ratio }: { ratio: number }) {
  return (
    <svg className="gauge" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r={R} className="gauge__track" />
      <circle cx="12" cy="12" r={R} className="gauge__fill"
        strokeDasharray={C} strokeDashoffset={C * (1 - ratio)} />
    </svg>
  )
}

export function ResinPill({ snapshot, now, locale, t, onSet }: Props) {
  const [editing, setEditing] = useState(false)
  const inputId = useId()
  const value = snapshot ? currentResin(snapshot, now.getTime()) : null
  const full = value !== null && value >= RESIN_MAX
  const fullAt = snapshot
    ? new Date(resinFullAt(snapshot)).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
    : null

  if (editing) {
    return (
      <form
        className="pill pill--form"
        onSubmit={(e) => {
          e.preventDefault()
          const raw = Number(new FormData(e.currentTarget).get('resin'))
          if (Number.isFinite(raw)) onSet({ value: Math.max(0, Math.min(RESIN_MAX, Math.round(raw))), at: Date.now() })
          setEditing(false)
        }}
      >
        <label htmlFor={inputId}>{t.resin}</label>
        <input id={inputId} name="resin" type="number" inputMode="numeric" min={0} max={RESIN_MAX}
          defaultValue={value ?? ''} placeholder="0" autoFocus
          onKeyDown={(e) => e.key === 'Escape' && setEditing(false)} />
        <button type="submit" className="pill__ok">{t.resinSave}</button>
      </form>
    )
  }

  // Empty state: say what to do instead of showing a dash.
  if (value === null) {
    return (
      <button type="button" className="pill pill--empty" onClick={() => setEditing(true)}>
        <Gauge ratio={0} />
        <span className="pill__stack">
          <small>{t.resin}</small>
          <b className="pill__cta">{t.resinAdd}</b>
        </span>
      </button>
    )
  }

  const remind = () => {
    const at = resinFullAt(snapshot!)
    downloadIcs(resinIcs({
      fullAt: at,
      now: Date.now(),
      summary: t.reminderTitle(fullAt!),
      description: t.reminderBody(REMINDER_LEAD_MIN),
      url: window.location.origin,
    }), 'resine-pleine.ics')
  }

  return (
    <span className="resin">
      <button type="button" className={`pill${full ? ' pill--full' : ''}`} onClick={() => setEditing(true)}
        aria-label={`${t.resin} ${value}/${RESIN_MAX}, ${full ? t.resinFull : t.resinFullAt(fullAt!)}. ${t.resinEdit}`}>
        <Gauge ratio={value / RESIN_MAX} />
        <span className="pill__stack">
          <small>{t.resin} · {full ? t.resinFull : t.resinFullAt(fullAt!)}</small>
          <b className="pill__num">{value}<span>/{RESIN_MAX}</span></b>
        </span>
      </button>
      {!full && (
        <button type="button" className="pill-remind" onClick={remind}
          aria-label={t.reminderAdd(fullAt!)} title={t.reminderAdd(fullAt!)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="4" y="5" width="16" height="15" rx="3" />
            <path d="M8 3v4M16 3v4M4 10h16M12 13v4M10 15h4" />
          </svg>
        </button>
      )}
    </span>
  )
}
