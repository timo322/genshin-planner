import { useEffect } from 'react'
import type { Dict } from '../i18n'
import { characterSummary, profileOf, ROSTER, type Tracked } from '../lib/gameData'
import { neighbours, rememberVisit } from '../lib/explore'

// The ambient backdrop is blurred to mush: the 25 KB thumbnail is plenty.
const ROSTER_THUMB = new Map(ROSTER.map((r) => [r.key, r.thumbUrl]))
import { CALC_PATH, goBack, navigate, onLinkClick, profilePath, ROSTER_PATH } from '../lib/route'
import type { Plan } from '../plan'
import { GuideSections } from './GuideSections'
import { ProfileCard } from './ProfileCard'
import { TrackForm } from './TrackForm'

type Props = {
  charKey: string; plan: Plan | undefined; t: Dict
  /** Follow-by-hand state; the form shows for characters the showcase lacks. */
  tracked: Tracked | undefined; hasUid: boolean; onTrack: (next: Tracked | null) => void
}

function BackLink({ t }: { t: Dict }) {
  return (
    <a className="profile__back" href={ROSTER_PATH} aria-label={t.profile.backLabel}
      onClick={(e) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        goBack(ROSTER_PATH)
      }}>
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {t.profile.back}
    </a>
  )
}

export function ProfilePage({ charKey, plan, t, tracked, hasUid, onTrack }: Props) {
  // Any character has a profile; the plan part only exists for showcase ones.
  const c = plan?.character ?? (() => {
    const s = characterSummary(charKey)
    return s && { ...s, key: charKey, level: 0, talents: [] as number[], weapon: null, artifacts: [] }
  })()
  const profile = c ? profileOf(c.key) : null
  const name = c?.name[t.lang]

  useEffect(() => {
    if (!name) return
    const before = document.title
    document.title = `${name} · ${t.appName}`
    return () => { document.title = before }
  }, [name, t.appName])

  useEffect(() => { rememberVisit(charKey) }, [charKey])
  // ← → walk the roster, like flipping through a game's character list.
  const around = neighbours(charKey)
  useEffect(() => {
    if (!around) return
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select, [contenteditable], dialog[open]')) return
      if (e.key === 'ArrowLeft') navigate(profilePath(around[0].key))
      else if (e.key === 'ArrowRight') navigate(profilePath(around[1].key))
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [around])

  if (!c || !profile || !name) {
    return (
      <section className="profile profile--missing">
        <BackLink t={t} />
        <p>{t.profile.notFound}</p>
      </section>
    )
  }

  const title = profile.title?.[t.lang]
  const region = profile.region?.[t.lang]
  const pct = plan ? Math.round(plan.progress * 100) : 0
  const w = c.weapon

  return (
    <article className={`profile el-${c.element}`}>
      {/* Ambient backdrop: the splash art, blurred far behind everything. */}
      <div className="profile__ambient" aria-hidden="true" style={{ backgroundImage: `url(${ROSTER_THUMB.get(c.key) ?? profile.splashUrl})` }} />
      <div className="profile__topbar">
        <BackLink t={t} />
        {around && (
          <nav className="profile__flip" aria-label={t.extra.keysHint}>
            {around.map((n, i) => (
              <a key={n.key} href={profilePath(n.key)} onClick={onLinkClick} aria-label={`${i ? t.extra.next : t.extra.prev} : ${n.name[t.lang]}`}
                aria-keyshortcuts={i ? 'ArrowRight' : 'ArrowLeft'} className={`flip flip--${i ? 'next' : 'prev'}`}>
                {i === 0 && <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                <img src={n.iconUrl} alt="" width={28} height={28} />
                <span>{n.name[t.lang]}</span>
                {i === 1 && <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>}
              </a>
            ))}
          </nav>
        )}
      </div>
      <div className="profile__grid">
        <div className="profile__aside">
          <ProfileCard name={name} title={title} element={c.element} rarity={profile.rarity}
            splashUrl={profile.splashUrl} iconUrl={c.iconUrl} t={t} />
          <p className="profile__calc">
            <a className="btn-link" href={`${CALC_PATH}?perso=${encodeURIComponent(charKey)}`} onClick={onLinkClick}>{t.calc.fromProfile}</a>
          </p>
        </div>
        <div className="profile__body">
        <div className="profile__info">
          <p className={`profile__kicker profile__kicker--r${profile.rarity}`}>
            <span aria-hidden="true">{'★'.repeat(profile.rarity)}</span>
            <span className="sr-only-h">{t.profile.stars(profile.rarity)}</span>
            {region && <> · {region}</>}
          </p>
          <h1>{name}</h1>
          {title && <p className="profile__title">{title}</p>}
          <ul className="profile__chips">
            <li className="chip chip--el">{t.element[c.element]}</li>
            <li className="chip">{t.weaponTypes[profile.weapon]}</li>
            {region && <li className="chip">{region}</li>}
          </ul>

          {plan ? (<>
          <dl className="profile__stats">
            <div>
              <dt>{t.profile.now}</dt>
              <dd>{t.level(c.level, c.level)}</dd>
              <dd className="profile__sub">{t.talents} {c.talents.join(' / ')}</dd>
            </div>
            <div>
              <dt>{t.profile.goal}</dt>
              <dd>{t.level(plan.target.level, plan.target.level)}</dd>
              <dd className="profile__sub">{t.talents} {plan.target.talents.join(' / ')}</dd>
            </div>
            {!plan.character.manual && <div className="profile__weapon">
              <dt>{t.profile.equipped}</dt>
              {w ? (
                <dd>
                  <img src={w.iconUrl} alt="" width={40} height={40} loading="lazy" decoding="async" className={`r${w.rarity}`} />
                  <span>
                    {w.name[t.lang]}
                    <small>{t.level(w.level, w.level)} · {'★'.repeat(w.rarity)}</small>
                  </span>
                </dd>
              ) : <dd className="profile__sub">{t.profile.noWeapon}</dd>}
            </div>}
          </dl>

          <div className="profile__progress">
            <p>{plan.done ? t.done : t.profile.progress(pct)}</p>
            <div className="card__progress" role="progressbar" aria-label={`${name} · ${t.progress}`}
              aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
              <i style={{ width: `${pct}%` }} />
            </div>
          </div>
          {plan.character.manual && <TrackForm name={name} tracked={tracked} hasUid={hasUid} onTrack={onTrack} t={t} />}
          </>) : <TrackForm name={name} tracked={tracked} hasUid={hasUid} onTrack={onTrack} t={t} />}
        </div>
        <GuideSections charKey={c.key} element={c.element} worn={c.artifacts} t={t} />
        </div>
      </div>
    </article>
  )
}
