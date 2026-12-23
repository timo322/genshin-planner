import type { Dict } from '../i18n'
import type { Artifact, Element } from '../lib/gameData'
import { plainText, type ArtifactPick, type ArtifactSet, type Guide } from '../lib/guide'

type Sets = Record<string, ArtifactSet>
const setIcon = (icon: string) => `https://gi.yatta.moe/assets/UI/reliquary/${icon}.png`

/** Recommended sets, then (for a showcase character) what they actually wear. */
export function ArtifactSection({ guide, worn, sets, element, t }: {
  guide: Guide | null; worn: Artifact[]; sets: Sets; element: Element; t: Dict
}) {
  const picks = guide?.artifacts ?? []
  if (picks.length === 0 && worn.length === 0) return null
  return (
    <section className="guide__section">
      <h3>{t.arts.title}</h3>
      {worn.length > 0 && <Worn worn={worn} sets={sets} t={t} />}
      {picks.length > 0 ? (
        <>
          {worn.length > 0 && <h4 className="arts__sub">{t.arts.recommended}</h4>}
          <ol className="apicks">{picks.map((p, i) => <Pick key={i} pick={p} sets={sets} element={element} t={t} />)}</ol>
        </>
      ) : <p className="guide__pending">{t.arts.none}</p>}
    </section>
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

/** Crit value of the substats: 2 × CRIT Rate + CRIT DMG, the usual yardstick. */
const critValue = (a: Artifact) => a.subs.reduce((n, s) =>
  n + (s.prop === 'FIGHT_PROP_CRITICAL' ? 2 * s.value : s.prop === 'FIGHT_PROP_CRITICAL_HURT' ? s.value : 0), 0)

function Worn({ worn, sets, t }: { worn: Artifact[]; sets: Sets; t: Dict }) {
  const L = t.lang
  const counts = new Map<number, number>()
  for (const a of worn) counts.set(a.set, (counts.get(a.set) ?? 0) + 1)
  const active = [...counts].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1])
  const cv = worn.reduce((n, a) => n + critValue(a), 0)
  const bySlot = new Map(worn.map((a) => [a.slot, a]))
  return (
    <div className="worn">
      <h4 className="arts__sub">{t.arts.worn}</h4>
      <p className="worn__sets">
        {active.length === 0 ? t.arts.noBonus : active.map(([id, n]) => (
          <span key={id} className="worn__set">{sets[id]?.name[L] ?? '?'} <b>{n >= 4 ? t.arts.pc(4) : t.arts.pc(2)}</b></span>
        ))}
        <span className="worn__cv" title={t.arts.cvHelp}>{t.arts.cv} <b>{cv.toLocaleString(L, { maximumFractionDigits: 1 })}</b></span>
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
                {a.main && <p className="relic__main">{t.arts.stat(a.main.prop)} <b>{statValue(a.main.prop, a.main.value, L)}</b></p>}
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
