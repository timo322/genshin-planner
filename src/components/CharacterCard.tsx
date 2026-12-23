import { useState } from 'react'
import type { Dict } from '../i18n'
import { TIERS, type Tier } from '../lib/game'
import { TIER_RARITY, seriesName, tierIcon, tierName } from '../lib/gameData'
import { materialKey, stockKey, type Plan, type TargetLevels } from '../plan'
import { TargetDialog } from './TargetDialog'
import { MaterialRow } from './MaterialRow'
import { Roll } from './Roll'
import { onLinkClick, profilePath } from '../lib/route'

type Props = {
  plan: Plan
  rank: number
  t: Dict
  dayName: (offset: number) => string
  onAdd: (item: string, delta: number) => void
  /** The player set this goal (vs the default 90 / 9-9-9). */
  customTarget: boolean
  onTarget: (next: TargetLevels | null) => void
}

type Float = { id: number; n: number }

export function CharacterCard({ plan, rank, t, dayName, onAdd, customTarget, onTarget }: Props) {
  const [editing, setEditing] = useState(false)
  const { character: c, target, focus, books } = plan
  const name = c.name[t.lang]
  const itemName = (series: string, tier: Tier) => tierName(series, tier, t.lang)
  const focusBook = focus && books.find((b) => b.series === focus.series)
  const farmable = plan.openToday && focus !== null
  const booksLeft = books.filter((b) => TIERS.some((tier) => b.missing[tier] > 0))
  const talentsDone = booksLeft.length === 0
  // When nothing is open today: the series whose domain reopens first.
  const next = booksLeft.find((b) => b.reopensIn === plan.reopensIn)

  // Feedback for an addition: a "+n" chip that floats off the buttons and a
  // glint across the progress bar. Both re-trigger on every press.
  const [floats, setFloats] = useState<Float[]>([])
  const [glint, setGlint] = useState(0)
  const add = (item: string, n: number) => {
    onAdd(item, n)
    if (n <= 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setGlint((g) => g + 1)
    setFloats((f) => [...f, { id: Date.now() + Math.random(), n }])
  }

  const matsMissing = plan.materials.filter((a) => a.missing > 0).length
  const levelLeft = c.level < target.level
  let line: string
  if (plan.done) line = t.done
  else if (talentsDone && plan.weaponToday === 0) line = matsMissing > 0 ? t.matsLeft(matsMissing) : t.ascReady
  else if (farmable && focusBook) line = t.missing(focusBook.missing[focus.tier], `${t.tier[focus.tier]} · ${seriesName(focus.series, t.lang)}`)
  else if (plan.weaponToday > 0) line = t.weaponToday(plan.weaponToday)
  else line = t.backOn(seriesName(next?.series ?? books[0].series, t.lang), plan.reopensIn === 1 ? t.tomorrow : dayName(plan.reopensIn))

  return (
    <article
      data-id={c.id}
      className={`card el-${c.element}${plan.openToday ? '' : ' card--later'}${plan.done ? ' card--done' : ''}`}
    >
      <span className="card__rank" aria-hidden="true">{plan.done ? '✓' : rank}</span>
      <div className="card__portrait" aria-hidden="true">
        <Portrait src={c.iconUrl} initial={name[0]} />
      </div>

      <div className="card__plate">
        <h3><a href={profilePath(c.key)} onClick={onLinkClick} aria-label={t.profile.open(name)}>{name}</a></h3>
        {c.manual && <span className="card__manual">{t.track.badge}</span>}
        <span className="card__ribbon">{t.element[c.element]}</span>
      </div>
      <button type="button" className={`card__goal${customTarget ? ' card__goal--custom' : ''}`}
        onClick={() => setEditing(true)} aria-label={`${t.targetTitle(name)} · ${t.edit}`}>
        <span>{t.level(c.level, target.level)}</span>
        <span>
          {t.talents} {c.talents.join('/')}
          {c.talents.some((v, i) => v < target.talents[i]) && <> → {target.talents.join('/')}</>}
        </span>
        <svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14"><path d="M11.3 2.3a1.6 1.6 0 0 1 2.3 2.3L5.5 12.7 2.5 13.5l.8-3z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg>
      </button>
      {editing && (
        <TargetDialog character={c} name={name} target={target} t={t}
          onSave={onTarget} onClose={() => setEditing(false)} />
      )}

      <p className="card__line" aria-live="polite">{line}</p>
      <div
        className="card__progress"
        role="progressbar"
        aria-label={`${name} · ${t.progress}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(plan.progress * 100)}
      >
        <i style={{ width: `${plan.progress * 100}%` }}>
          {glint > 0 && <b key={glint} className="card__glint" />}
        </i>
      </div>

      {farmable && focus && focusBook && (
        <div className="card__act">
          <p className="card__count">
            <BookIcon series={focus.series} tier={focus.tier} />
            <b><Roll value={focusBook.owned[focus.tier]} /></b>
            <span>/{focusBook.need[focus.tier]}</span>
            <small title={t.etaHint}>{t.eta(plan.eta)}</small>
          </p>
          <button type="button" data-magnetic className="btn-add" onClick={() => add(stockKey(focus.series, focus.tier), 1)}
            aria-label={t.add(1, itemName(focus.series, focus.tier))}>+1</button>
          <button type="button" data-magnetic className="btn-add" onClick={() => add(stockKey(focus.series, focus.tier), 3)}
            aria-label={t.add(3, itemName(focus.series, focus.tier))}>+3</button>
          {floats.map((f) => (
            <span key={f.id} className="card__float" aria-hidden="true"
              onAnimationEnd={() => setFloats((all) => all.filter((x) => x.id !== f.id))}>
              +{f.n}
            </span>
          ))}
        </div>
      )}
      {/* With weapon materials open today, the status line already says what to farm. */}
      {!farmable && !plan.done && plan.weaponToday === 0 && <p className="card__later">{talentsDone ? t.doneShort : t.nothingToday}</p>}
      {plan.done && <p className="card__later">{t.doneShort}</p>}

      {!plan.done && (
        <details className="card__details">
          <summary>{t.details}</summary>
          {!talentsDone && <h4 className="card__section">{t.books}</h4>}
          {!talentsDone && <ul>
            {books.flatMap((b) => [
              // Several series (Travelers): a label per series, rows keep the short tier name.
              ...(books.length > 1 ? [<li key={b.series} className="card__series">{seriesName(b.series, t.lang)}</li>] : []),
              ...TIERS.filter((tier) => b.need[tier] > 0 || b.owned[tier] > 0).map((tier) => (
                <li key={`${b.series}:${tier}`} className="mat" title={itemName(b.series, tier)}>
                  <BookIcon series={b.series} tier={tier} />
                  <span className="card__tier">{t.tier[tier]}</span>
                  <span className="card__tiercount">
                    <b><Roll value={b.owned[tier]} /></b>/{b.need[tier]}
                  </span>
                  <button type="button" className="btn-step" disabled={b.owned[tier] === 0}
                    onClick={() => add(stockKey(b.series, tier), -1)} aria-label={t.remove(itemName(b.series, tier))}>−</button>
                  <button type="button" className="btn-step"
                    onClick={() => add(stockKey(b.series, tier), 1)} aria-label={t.add(1, itemName(b.series, tier))}>+1</button>
                </li>
              )),
            ])}
          </ul>}
          {plan.materials.length > 0 && (
            <>
              <h4 className="card__section">
                {t.materials}
                {levelLeft && <span>{t.ascension} {t.phase(plan.phase.from, plan.phase.to)}</span>}
              </h4>
              {c.weapon && plan.weapon && (
                <p className="card__weapon">
                  <img className={`mat__icon r${c.weapon.rarity}`} src={c.weapon.iconUrl} alt="" width={32} height={32} loading="lazy" decoding="async" />
                  <span className="card__weapon-name">{c.weapon.name[t.lang]}</span>
                  <span className="card__weapon-lv">
                    {t.level(c.weapon.level, plan.weapon.target)}
                  </span>
                </p>
              )}
              <ul>
                {plan.materials.map((a) => (
                  <MaterialRow key={a.id} line={a} t={t}
                    onSet={(value) => onAdd(materialKey(a.id), value - a.owned)} />
                ))}
              </ul>
            </>
          )}
          {plan.mora > 0 && (
            <p className="card__mora" title={plan.craftMora > 0 ? `${t.moraHint} · ${t.moraCraft(plan.craftMora.toLocaleString(t.lang === 'fr' ? 'fr-FR' : 'en-GB'))}` : t.moraHint}>
              <span>{t.mora}</span>
              <b>{plan.mora.toLocaleString(t.lang === 'fr' ? 'fr-FR' : 'en-GB')}</b>
            </p>
          )}
        </details>
      )}
    </article>
  )
}

/** Book icon on its rarity colour, so green / blue / purple read at a glance. */
function BookIcon({ series, tier }: { series: string; tier: Tier }) {
  return (
    <img className={`mat__icon r${TIER_RARITY[tier]}`} src={tierIcon(series, tier)} alt=""
      width={32} height={32} loading="lazy" decoding="async" />
  )
}

/** Enka icon, falling back to the initial when it fails to load (offline, blocked). */
function Portrait({ src, initial }: { src: string; initial: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) return <span>{initial}</span>
  return <img src={src} alt="" width={256} height={256} loading="lazy" decoding="async" onError={() => setFailed(true)} />
}
