import { useMemo } from 'react'
import type { Dict } from '../i18n'
import { RUN_COST } from '../lib/game'
import { itemIconUrl, material, seriesName, tierIcon } from '../lib/gameData'
import { onLinkClick, profilePath } from '../lib/route'
import { RUNS_PER_DAY, weekPlan, type Domain } from '../lib/week'
import type { Plan } from '../plan'

type Props = { plans: Plan[]; weekday: number; dayName: (offset: number) => string; t: Dict }

function domainLabel(d: Domain, t: Dict) {
  if (d.kind === 'books') return { name: seriesName(d.series, t.lang), icon: tierIcon(d.series, 'philosophies'), kind: t.week.books }
  const top = material(d.family[d.family.length - 1])
  return { name: top?.name[t.lang] ?? '?', icon: top ? itemIconUrl(top.icon) : '', kind: t.week.weapon }
}

/** The next 7 game days: which domains to run, how many times, for whom. */
export function WeekPage({ plans, weekday, dayName, t }: Props) {
  const { days, domains, left } = useMemo(() => weekPlan(plans, weekday), [plans, weekday])
  const byKey = useMemo(() => new Map(plans.map((p) => [p.character.key, p.character])), [plans])
  const planned = days.reduce((s, d) => s + d.runs.reduce((a, r) => a + r.runs, 0), 0)
  const overflow = domains.filter((d) => (left.get(d.id) ?? 0) > 0)

  return (
    <div className="week">
      <div className="hello">
        <h1>{t.week.title}</h1>
        <p>{domains.length === 0 ? t.week.nothing : t.week.summary(planned, planned * RUN_COST)}</p>
        <p className="guide__note">{t.week.hint(RUNS_PER_DAY)}</p>
      </div>
      {domains.length > 0 && (
        <ol className="week__days">
          {days.map((d) => (
            <li key={d.offset} className="wday" data-today={d.offset === 0 || undefined} data-sunday={d.weekday === 0 || undefined}>
              <h2 className="wday__name">
                {d.offset === 0 ? t.week.today : d.offset === 1 ? t.tomorrow : dayName(d.offset)}
                {d.weekday === 0 && <small>{t.week.allOpen}</small>}
              </h2>
              {d.runs.length === 0 ? (
                <p className="wday__empty">{t.week.rest}</p>
              ) : (
                <ul className="wday__runs">
                  {d.runs.map(({ domain, runs }) => {
                    const l = domainLabel(domain, t)
                    return (
                      <li key={domain.id} className="wrun">
                        {l.icon && <img src={l.icon} alt="" width={36} height={36} loading="lazy" decoding="async" />}
                        <div className="wrun__text">
                          <b>{l.name}</b>
                          <small>{l.kind}</small>
                          <span className="wrun__chars">
                            {domain.chars.map((k) => {
                              const c = byKey.get(k)
                              return c && (
                                <a key={k} href={profilePath(k)} onClick={onLinkClick} title={c.name[t.lang]}>
                                  <img src={c.iconUrl} alt={c.name[t.lang]} width={24} height={24} loading="lazy" decoding="async" />
                                </a>
                              )
                            })}
                          </span>
                        </div>
                        <span className="wrun__count" aria-label={t.week.runsLabel(runs)}>×{runs}</span>
                      </li>
                    )
                  })}
                </ul>
              )}
              {d.spare > 0 && d.runs.length > 0 && <p className="wday__spare">{t.week.spare(d.spare * RUN_COST)}</p>}
            </li>
          ))}
        </ol>
      )}
      {overflow.length > 0 && (
        <p className="profile__note">{t.week.overflow(overflow.map((d) => domainLabel(d, t).name).join(', '))}</p>
      )}
    </div>
  )
}
