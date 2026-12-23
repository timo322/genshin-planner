import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Dict } from '../i18n'
import {
  applyLines, atkPercentOf, BONUS_PROP, DEFAULT_ENEMY, gainOf, hitDamage, reactionsFor, ROLL_LINES, statsFromEnka,
  type DmgType, type Options, type Reaction, type StatLine, type Stats,
} from '../lib/damage'
import { weaponSummary, type Artifact, type Combat, type Element } from '../lib/gameData'
import { loadWeaponStats, type ProfileData, type WeaponStats } from '../lib/guide'
import { ArtifactCompare } from './ArtifactCompare'

type Props = {
  combat: Combat | undefined
  profile: ProfileData
  element: Element
  weaponType: string
  charLevel: number
  /** Base talent levels (without constellations). */
  talents: number[]
  weaponId: number | null
  worn: Artifact[]
  t: Dict
}

const fmt = (n: number, lang: string) => Math.round(n).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB')
export const pctText = (x: number, lang: string) => {
  const v = (x * 100).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB', { maximumFractionDigits: 1, minimumFractionDigits: 1 })
  return `${x >= 0 ? '+' : ''}${v} %`.replace(' %', lang === 'fr' ? ' %' : '%')
}

/** The calculator section of a profile: talent rows, roll values, weapon swap. */
export function DamageCalc({ combat, profile, element, weaponType, charLevel, talents, weaponId, worn, t }: Props) {
  const L = t.lang
  const [talent, setTalent] = useState(0)
  const [row, setRow] = useState(0)
  const [enemyLevel, setEnemyLevel] = useState(DEFAULT_ENEMY.level)
  const [res, setRes] = useState(DEFAULT_ENEMY.res * 100)
  const [reaction, setReaction] = useState<Reaction>('none')
  const [infusion, setInfusion] = useState(false)

  const stats = useMemo(() => (combat ? statsFromEnka(combat.stats) : null), [combat])
  const rows = profile.scaling?.[talent] ?? []
  if (!combat || !stats) return <Section t={t}><p className="guide__note">{t.dmg.noStats}</p></Section>
  if (!profile.scaling?.some((r) => r.length)) return <Section t={t}><p className="guide__note">{t.dmg.noRows}</p></Section>

  // Constellations add 3 levels to some talents (Enka's extra level map).
  const extraOf = (i: number) => {
    const g = profile.proud?.[i]
    return g != null ? combat.extra[g] ?? 0 : 0
  }
  const extra = extraOf(talent)
  const level = Math.min(15, (talents[talent] ?? 1) + extra)
  // Normal attacks of non-catalyst characters are physical unless infused.
  const physical = talent === 0 && weaponType !== 'catalyst' && !infusion
  const type: DmgType = physical ? 'physical' : element
  const reactions = reactionsFor(type)
  const opts: Options = { type, charLevel, enemy: { level: enemyLevel, res: res / 100 }, reaction: reactions.some((r) => r.id === reaction) ? reaction : 'none' }
  const selected = rows[Math.min(row, rows.length - 1)]
  // ATK% the character has from artifacts and weapon, for weapon base swaps.
  const atkPct = atkPercentOf([...worn.flatMap((a) => [...(a.main ? [a.main] : []), ...a.subs]), ...combat.weaponStats])

  return (
    <Section t={t}>
      <p className="guide__note">{t.dmg.lead}</p>
      <div className="dmg__controls">
        <div className="dmg__tabs" role="tablist" aria-label={t.dmg.talent}>
          {[0, 1, 2].map((i) => (
            <button key={i} type="button" role="tab" aria-selected={talent === i} className="dmg__tab"
              disabled={!profile.scaling?.[i]?.length}
              onClick={() => { setTalent(i); setRow(0) }}>
              {profile.talents[i]?.[L] ?? t.track.talentNames[i]}
              <small>{t.dmg.level(Math.min(15, (talents[i] ?? 1) + extraOf(i)), extraOf(i))}</small>
            </button>
          ))}
        </div>
        <div className="dmg__fields">
          <label>{t.dmg.enemyLevel}
            <input type="number" min={1} max={120} value={enemyLevel} onChange={(e) => setEnemyLevel(Math.max(1, Math.min(120, Number(e.target.value) || 1)))} />
          </label>
          <label>{t.dmg.res}
            <input type="number" min={-100} max={300} step={5} value={res} onChange={(e) => setRes(Math.max(-100, Math.min(300, Number(e.target.value) || 0)))} />
          </label>
          {reactions.length > 0 && (
            <label>{t.dmg.reaction}
              <select value={opts.reaction} onChange={(e) => setReaction(e.target.value as Reaction)}>
                <option value="none">{t.dmg.reactions.none}</option>
                {reactions.map((r) => <option key={r.id} value={r.id}>{t.dmg.reactions[r.id]} ×{r.mult}</option>)}
              </select>
            </label>
          )}
          {talent === 0 && weaponType !== 'catalyst' && (
            <label className="dmg__check">
              <input type="checkbox" checked={infusion} onChange={(e) => setInfusion(e.target.checked)} />
              {t.dmg.infusion}
            </label>
          )}
        </div>
      </div>

      <div className="dmg__table-wrap">
        <table className="dmg__table">
          <thead><tr><th scope="col">{t.dmg.hit}</th><th scope="col">{t.dmg.nonCrit}</th><th scope="col">{t.dmg.crit}</th><th scope="col">{t.dmg.avg}</th></tr></thead>
          <tbody>
            {rows.map((r, i) => {
              const hits = r.variants.map((v) => hitDamage(v, level, stats, opts))
              const cell = (k: 'nonCrit' | 'crit' | 'avg') => hits.map((h) => fmt(h[k], L)).join(' / ')
              return (
                <tr key={i} aria-selected={i === row} className={i === row ? 'is-selected' : undefined}>
                  <th scope="row">
                    <button type="button" className="btn-link" onClick={() => setRow(i)} aria-pressed={i === row}>{r.name[L]}</button>
                  </th>
                  <td>{cell('nonCrit')}</td><td>{cell('crit')}</td><td><b>{cell('avg')}</b></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <StatsLine stats={stats} type={type} t={t} />

      {selected && (
        <>
          <h4 className="dmg__sub">{t.dmg.rollTitle(selected.name[L])}</h4>
          <p className="guide__note">{t.dmg.rollHint}</p>
          <ul className="dmg__rolls">
            {ROLL_LINES.map((l) => ({ l, g: gainOf(selected.variants[0], level, stats, opts, [l]) }))
              .sort((a, b) => b.g - a.g)
              .map(({ l, g }) => (
                <li key={l.prop} style={{ ['--w' as string]: `${Math.min(100, Math.max(0, g * 1000))}%` }}>
                  <span>{t.arts.stat(l.prop)}</span><b>{pctText(g, L)}</b>
                </li>
              ))}
          </ul>
          <WeaponSwap weaponType={weaponType} weaponId={weaponId} combat={combat} stats={stats} atkPct={atkPct}
            parts={selected.variants[0]} level={level} opts={opts} t={t} />
          <ArtifactCompare worn={worn} stats={stats} atkPct={atkPct} parts={selected.variants[0]} level={level} opts={opts} rowName={selected.name[L]} t={t} />
        </>
      )}
    </Section>
  )
}

function Section({ t, children }: { t: Dict; children: ReactNode }) {
  return (
    <section className="guide__section dmg" aria-labelledby="dmg-title">
      <h3 id="dmg-title">{t.dmg.title}</h3>
      {children}
    </section>
  )
}

function StatsLine({ stats, type, t }: { stats: Stats; type: DmgType; t: Dict }) {
  const L = t.lang
  const items: [string, string][] = [
    [t.arts.stat('FIGHT_PROP_ATTACK'), fmt(stats.atk, L)],
    [t.arts.stat('FIGHT_PROP_HP'), fmt(stats.hp, L)],
    [t.arts.stat('FIGHT_PROP_DEFENSE'), fmt(stats.def, L)],
    [t.arts.stat('FIGHT_PROP_ELEMENT_MASTERY'), fmt(stats.em, L)],
    [t.arts.stat('FIGHT_PROP_CRITICAL'), pctText(stats.cr, L).replace('+', '')],
    [t.arts.stat('FIGHT_PROP_CRITICAL_HURT'), pctText(stats.cd, L).replace('+', '')],
    [t.arts.stat(Object.keys(BONUS_PROP).find((k) => BONUS_PROP[k] === type) ?? ''), pctText(stats.bonus[type], L).replace('+', '')],
  ]
  return (
    <dl className="dmg__stats" aria-label={t.dmg.stats}>
      {items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
    </dl>
  )
}

function WeaponSwap({ weaponType, weaponId, combat, stats, atkPct, parts, level, opts, t }: {
  weaponType: string; weaponId: number | null; combat: Combat; stats: Stats; atkPct: number
  parts: Parameters<typeof gainOf>[0]; level: number; opts: Options; t: Dict
}) {
  const L = t.lang
  const [all, setAll] = useState<WeaponStats | null>(null)
  const [pick, setPick] = useState('')
  useEffect(() => { loadWeaponStats().then(setAll, () => setAll({})) }, [])
  const choices = useMemo(() => Object.entries(all ?? {})
    .filter(([id, w]) => w.type === weaponType && Number(id) !== weaponId && weaponSummary(Number(id)))
    .map(([id, w]) => ({ id, w, info: weaponSummary(Number(id))! }))
    .filter((x) => x.info.rarity >= 3)
    .sort((a, b) => b.info.rarity - a.info.rarity || a.info.name[L].localeCompare(b.info.name[L])), [all, weaponType, weaponId, L])
  const chosen = choices.find((c) => c.id === pick)
  let result: number | null = null
  if (chosen) {
    // Remove the current weapon (base ATK in Enka's weapon stats, and its
    // secondary stat), then add the candidate's level 90 stats.
    // Base ATK goes first: an ATK% line then scales on the base it sits on.
    const baseFirst = (l: StatLine[]) => [...l].sort((a, b) => Number(b.prop === 'FIGHT_PROP_BASE_ATTACK') - Number(a.prop === 'FIGHT_PROP_BASE_ATTACK'))
    const current = baseFirst(combat.weaponStats)
    const without = applyLines(stats, current, -1, atkPct)
    const next = baseFirst([{ prop: 'FIGHT_PROP_BASE_ATTACK', value: chosen.w.atk }, ...(chosen.w.sub ? [chosen.w.sub] : [])])
    const swapped = applyLines(without, next, 1, atkPct - atkPercentOf(current))
    const before = hitDamage(parts, level, stats, opts).avg
    result = before > 0 ? hitDamage(parts, level, swapped, opts).avg / before - 1 : null
  }
  return (
    <div className="dmg__swap">
      <h4 className="dmg__sub">{t.dmg.weaponTitle}</h4>
      <p className="guide__note">{t.dmg.weaponHint}</p>
      <label>{t.dmg.weaponPick}
        <select value={pick} onChange={(e) => setPick(e.target.value)} disabled={!all}>
          <option value="">{t.dmg.weaponNone}</option>
          {choices.map((c) => <option key={c.id} value={c.id}>{'★'.repeat(c.info.rarity)} {c.info.name[L]}</option>)}
        </select>
      </label>
      {result !== null && <p className={`dmg__result ${result >= 0 ? 'is-up' : 'is-down'}`} role="status">{t.dmg.weaponResult(pctText(result, L))}</p>}
    </div>
  )
}
