import type { Dict } from '../i18n'
import type { Artifact, Element } from '../lib/gameData'
import { plainText, type ArtifactPick, type ArtifactSet, type Guide } from '../lib/guide'
import { activeSets, reviewBuild, type Review, type StatCode } from '../lib/artifactScore'

type Sets = Record<string, ArtifactSet>
const setIcon = (icon: string) => `https://gi.yatta.moe/assets/UI/reliquary/${icon}.png`

/** Recommended sets, then (for a showcase character) what they actually wear. */
export function ArtifactSection({ guide, worn, sets, element, t }: {
  guide: Guide | null; worn: Artifact[]; sets: Sets; element: Element; t: Dict
}) {
  const picks = guide?.artifacts ?? []
  if (picks.length === 0 && worn.length === 0) return null
  return (
    <section className="guide__section" id="g-arts">
      <h2>{t.arts.title}</h2>
      {worn.length > 0 && <Worn worn={worn} sets={sets} review={reviewBuild(worn, guide, element)} element={element} t={t} />}
      {picks.length > 0 ? (
        <>
          {worn.length > 0 && <h4 className="arts__sub">{t.arts.recommended}</h4>}
          <ol className="apicks">{picks.map((p, i) => <Pick key={i} pick={p} sets={sets} element={element} t={t} />)}</ol>
          {guide?.mainStats && <StatAdvice guide={guide} element={element} t={t} />}
        </>
      ) : <p className="guide__pending">{t.arts.none}</p>}
    </section>
  )
}

/** Recommended main stats per piece, then substats best first. */
function StatAdvice({ guide, element, t }: { guide: Guide; element: Element; t: Dict }) {
  const m = guide.mainStats!
  const sub = guide.subStats
  const name = (code: string) => statName(code as StatCode, element, t)
  return (
    <div className="astats">
      <h4 className="arts__sub">{t.arts.statsAdvice}</h4>
      <dl>
      {(['sands', 'goblet', 'circlet'] as const).map((slot) => (
        <div key={slot}><dt>{t.arts.slots[slot]}</dt><dd>{m[slot].map(name).join(t.arts.or)}</dd></div>
      ))}
      {sub && (
        <div><dt>{t.arts.subs}</dt><dd>{sub.order.map((c) => c === 'er' && sub.er !== undefined ? t.arts.erTarget(sub.er) : name(c)).join(' > ')}</dd></div>
      )}
      </dl>
    </div>
  )
}

function Pick({ pick, sets, element, t }: { pick: ArtifactPick; sets: Sets; element: Element; t: Dict }) {
  const L = t.lang
  const ids = pick.kind === 'mix' ? [] : pick.sets.map(String)
  return (
    <li className={`apick apick--${pick.impact}`}>
      <div className="apick__icons" aria-hidden="true">
        {pick.kind === 'mix'
          ? <span className="apick__mix">2+2</span>
          : ids.map((id) => sets[id] && <img key={id} src={setIcon(sets[id].icon)} alt="" width={48} height={48} loading="lazy" decoding="async" className={`r${sets[id].rarity}`} />)}
      </div>
      <div>
        <p className="apick__head">
          <span className="apick__pcs">{pick.kind === '4' ? t.arts.four : t.arts.twoTwo}</span>
          <b>{pick.kind === 'mix'
            ? pick.bonus.map((b) => (b === 'el' ? t.arts.bonusEl(t.element[element]) : t.arts.bonus[b])).join(' · ')
            : ids.map((id) => sets[id]?.name[L] ?? '?').join(' + ')}</b>
          <span className={`tag tag--impact tag--${pick.impact}`}>{t.arts.impact[pick.impact]}</span>
        </p>
        {pick.note && <p>{pick.note[L]}</p>}
        {/* Without a note, the 2-piece bonuses say at a glance what the set does. */}
        {!pick.note && pick.kind !== 'mix' && (
          <p className="apick__e2">{ids.map((id) => sets[id]?.e2 && plainText(sets[id].e2![L])).filter(Boolean).join(' · ')}</p>
        )}
        {pick.kind !== 'mix' && (
          <details className="gweapon__fx">
            <summary>{t.guide.gameText}</summary>
            {ids.map((id) => {
              const s = sets[id]
              if (!s) return null
              return (
                <div key={id}>
                  {pick.kind === '2+2' && <p className="apick__set">{s.name[L]}</p>}
                  {s.e2 && <p><b>{t.arts.pc(2)}</b> {plainText(s.e2[L])}</p>}
                  {pick.kind === '4' && s.e4 && <p><b>{t.arts.pc(4)}</b> {plainText(s.e4[L])}</p>}
                </div>
              )
            })}
          </details>
        )}
      </div>
    </li>
  )
}

const SLOT_ORDER = ['flower', 'plume', 'sands', 'goblet', 'circlet'] as const
const PCT = /_PERCENT$|CRITICAL|CHARGE_EFFICIENCY|HEAL_ADD|_ADD_HURT$/

/** A stat value as the game prints it: 46.6 % for percents, 311 for flat. */
function statValue(prop: string, v: number, lang: 'fr' | 'en') {
  if (!PCT.test(prop)) return Math.round(v).toLocaleString(lang)
  const n = v.toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  return lang === 'fr' ? `${n} %` : `${n}%`
}

function Worn({ worn, sets, review, element, t }: { worn: Artifact[]; sets: Sets; review: Review; element: Element; t: Dict }) {
  const L = t.lang
  const active = activeSets(worn)
  const okSlot = new Map<string, boolean>(review.mains.map((m) => [m.slot, m.ok]))
  const bySlot = new Map(worn.map((a) => [a.slot, a]))
  return (
    <div className="worn">
      <h4 className="arts__sub">{t.arts.worn}</h4>
      <BuildReview review={review} sets={sets} element={element} t={t} />
      <p className="worn__sets">
        {active.length === 0 ? t.arts.noBonus : active.map(([id, n]) => (
          <span key={id} className="worn__set">{sets[id]?.name[L] ?? '?'} <b>{n >= 4 ? t.arts.pc(4) : t.arts.pc(2)}</b></span>
        ))}
      </p>
      <ul className="worn__grid">{SLOT_ORDER.map((slot) => {
        const a = bySlot.get(slot)
        if (!a) return <li key={slot} className="relic relic--empty"><span>{t.arts.slots[slot]}</span></li>
        return (
          <li key={slot} className={`relic r${a.rarity}`}>
            <div className="relic__top">
              <img src={setIcon(a.icon)} alt="" width={52} height={52} loading="lazy" decoding="async" />
              <div>
                <small>{t.arts.slots[slot]} · +{a.level}</small>
                {a.main && <p className="relic__main" data-ok={okSlot.has(slot) ? String(okSlot.get(slot)) : undefined}>{t.arts.stat(a.main.prop)} <b>{statValue(a.main.prop, a.main.value, L)}</b></p>}
              </div>
            </div>
            <ul className="relic__subs">{a.subs.map((s) => (
              <li key={s.prop} data-crit={/CRITICAL/.test(s.prop) || undefined}>
                <span>{t.arts.stat(s.prop)}</span><b>+{statValue(s.prop, s.value, L)}</b>
              </li>
            ))}</ul>
            <p className="relic__set">{sets[a.set]?.name[L]}</p>
          </li>
        )
      })}</ul>
    </div>
  )
}

const statName = (code: StatCode, element: Element, t: Dict) => code === 'el' ? t.arts.bonusEl(t.element[element]).replace(/ \+.*$/, '') : t.arts.mainStat[code]

/** The verdict on what they wear: grade, set, main stats, CRIT value. */
function BuildReview({ review, sets, element, t }: { review: Review; sets: Sets; element: Element; t: Dict }) {
  const L = t.lang
  const r = review
  const pickName = (p: ArtifactPick) => p.kind === 'mix'
    ? t.arts.mixed
    : p.sets.map((id) => sets[id]?.name[L] ?? '?').join(' + ')
  return (
    <div className={`review review--${r.grade}`}>
      <div className="review__grade" role="img" aria-label={t.arts.gradeLabel(r.grade)}>
        <b>{r.grade}</b><small>{Math.round(r.score * 100)} / 100</small>
      </div>
      <ul className="review__lines">
        {r.hasList && (
          <li data-ok={r.set ? 'true' : 'false'}>
            <span>{t.arts.reviewSet}</span>
            {r.set
              ? <p>{pickName(r.set.pick)} · <span className={`tag tag--impact tag--${r.set.pick.impact}`}>{t.arts.impact[r.set.pick.impact]}</span></p>
              : <p>{t.arts.notListed}</p>}
          </li>
        )}
        {r.mains.length > 0 && (
          <li data-ok={String(r.mains.every((m) => m.ok))}>
            <span>{t.arts.reviewMains}</span>
            <p className="review__mains">{r.mains.map((m) => (
              <span key={m.slot} data-ok={String(m.ok)}>
                {t.arts.slots[m.slot]} {m.ok ? '✓' : `→ ${m.want.map((w) => statName(w as StatCode, element, t)).join(t.arts.or)}`}
              </span>
            ))}</p>
          </li>
        )}
        <li data-ok={String(r.rolls >= 22)}>
          <span title={t.arts.rollsHelp}>{t.arts.subs}</span>
          <p>
            <b>{t.arts.rolls(Math.round(r.rolls))}</b> · {t.arts.rollsLevel(r.rolls)}
            {r.critMatters && <> · {t.arts.cv} {r.cv.toLocaleString(L, { maximumFractionDigits: 1 })}</>}
            <span className="review__bar" aria-hidden="true"><i style={{ width: `${Math.min(100, (r.rolls / 36) * 100)}%` }} /></span>
          </p>
        </li>
        {r.unfinished > 0 && (
          <li data-ok="false"><span>{t.arts.pieces}</span><p>{t.arts.unfinished(r.unfinished)}</p></li>
        )}
      </ul>
    </div>
  )
}
