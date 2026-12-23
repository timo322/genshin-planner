import { useState } from 'react'
import type { Dict } from '../i18n'
import { applyLines, hitDamage, type Options, type ScalingPart, type StatLine, type Stats } from '../lib/damage'
import type { Artifact } from '../lib/gameData'

export const pctText = (x: number, lang: string) => {
  const v = (x * 100).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB', { maximumFractionDigits: 1, minimumFractionDigits: 1 })
  return `${x >= 0 ? '+' : ''}${v} %`.replace(' %', lang === 'fr' ? '\u202f%' : '%')
}

type Slot = Artifact['slot']
const SLOTS: Slot[] = ['flower', 'plume', 'sands', 'goblet', 'circlet']
const P = (s: string) => `FIGHT_PROP_${s}`

/** Main stats each slot can roll, with their 5★ +20 value. */
const MAINS: Record<Slot, string[]> = {
  flower: ['HP'],
  plume: ['ATTACK'],
  sands: ['HP_PERCENT', 'ATTACK_PERCENT', 'DEFENSE_PERCENT', 'ELEMENT_MASTERY', 'CHARGE_EFFICIENCY'],
  goblet: ['HP_PERCENT', 'ATTACK_PERCENT', 'DEFENSE_PERCENT', 'ELEMENT_MASTERY', 'FIRE_ADD_HURT', 'WATER_ADD_HURT', 'ELEC_ADD_HURT',
    'ICE_ADD_HURT', 'WIND_ADD_HURT', 'ROCK_ADD_HURT', 'GRASS_ADD_HURT', 'PHYSICAL_ADD_HURT'],
  circlet: ['HP_PERCENT', 'ATTACK_PERCENT', 'DEFENSE_PERCENT', 'ELEMENT_MASTERY', 'CRITICAL', 'CRITICAL_HURT', 'HEAL_ADD'],
}
export const MAIN_VALUE: Record<string, number> = {
  HP: 4780, ATTACK: 311, HP_PERCENT: 46.6, ATTACK_PERCENT: 46.6, DEFENSE_PERCENT: 58.3, ELEMENT_MASTERY: 186.5,
  CHARGE_EFFICIENCY: 51.8, CRITICAL: 31.1, CRITICAL_HURT: 62.2, HEAL_ADD: 35.9, PHYSICAL_ADD_HURT: 58.3,
  FIRE_ADD_HURT: 46.6, WATER_ADD_HURT: 46.6, ELEC_ADD_HURT: 46.6, ICE_ADD_HURT: 46.6, WIND_ADD_HURT: 46.6, ROCK_ADD_HURT: 46.6, GRASS_ADD_HURT: 46.6,
}
const SUBS = ['CRITICAL', 'CRITICAL_HURT', 'ATTACK_PERCENT', 'HP_PERCENT', 'DEFENSE_PERCENT', 'ELEMENT_MASTERY', 'CHARGE_EFFICIENCY', 'ATTACK', 'HP', 'DEFENSE']

type Draft = { slot: Slot; main: string; subs: { prop: string; value: string }[] }

const fromWorn = (slot: Slot, worn: Artifact[]): Draft => {
  const a = worn.find((w) => w.slot === slot)
  const main = a?.main?.prop.replace('FIGHT_PROP_', '')
  const subs = (a?.subs ?? []).map((s) => ({ prop: s.prop.replace('FIGHT_PROP_', ''), value: String(s.value) }))
  while (subs.length < 4) subs.push({ prop: '', value: '' })
  return { slot, main: main && MAINS[slot].includes(main) ? main : MAINS[slot][0], subs }
}

/** Lines of a piece: its main stat at +20 and its substats. */
export const draftLines = (d: Draft): StatLine[] => [
  { prop: P(d.main), value: MAIN_VALUE[d.main] ?? 0 },
  ...d.subs.filter((s) => s.prop && Number(s.value) > 0).map((s) => ({ prop: P(s.prop), value: Number(s.value) })),
]
const wornLines = (a: Artifact | undefined): StatLine[] => (a ? [...(a.main ? [a.main] : []), ...a.subs] : [])

/** Gain of the average hit when `next` replaces the piece worn in its slot. */
export function compareGain(stats: Stats, worn: Artifact[], next: Draft, parts: ScalingPart[], level: number, opts: Options) {
  const before = hitDamage(parts, level, stats, opts).avg
  if (before <= 0) return 0
  const swapped = applyLines(applyLines(stats, wornLines(worn.find((w) => w.slot === next.slot)), -1), draftLines(next), 1)
  return hitDamage(parts, level, swapped, opts).avg / before - 1
}

type Props = {
  worn: Artifact[]; stats: Stats; atkPct: number
  parts: ScalingPart[]; level: number; opts: Options; rowName: string; t: Dict
}

/** "Is this piece better than the one I wear?" on the selected damage row. */
export function ArtifactCompare({ worn, stats, parts, level, opts, rowName, t }: Props) {
  const L = t.lang
  const [draft, setDraft] = useState<Draft>(() => fromWorn('sands', worn))
  const filled = draft.subs.some((s) => s.prop && Number(s.value) > 0)
  const gain = filled ? compareGain(stats, worn, draft, parts, level, opts) : null
  const hasWorn = worn.some((w) => w.slot === draft.slot)
  const setSub = (i: number, patch: Partial<Draft['subs'][number]>) =>
    setDraft((d) => ({ ...d, subs: d.subs.map((s, j) => (j === i ? { ...s, ...patch } : s)) }))

  return (
    <form className="acmp" onSubmit={(e) => e.preventDefault()} aria-labelledby="acmp-title">
      <h4 className="dmg__sub" id="acmp-title">{t.cmp.title}</h4>
      <p className="guide__note">{t.cmp.hint(rowName)}</p>
      <div className="acmp__head">
        <label>{t.cmp.slot}
          <select value={draft.slot} onChange={(e) => setDraft(fromWorn(e.target.value as Slot, worn))}>
            {SLOTS.map((s) => <option key={s} value={s}>{t.arts.slots[s]}</option>)}
          </select>
        </label>
        <label>{t.cmp.main}
          <select value={draft.main} onChange={(e) => setDraft((d) => ({ ...d, main: e.target.value }))} disabled={MAINS[draft.slot].length < 2}>
            {MAINS[draft.slot].map((m) => <option key={m} value={m}>{t.arts.stat(P(m))} ({MAIN_VALUE[m]})</option>)}
          </select>
        </label>
      </div>
      <fieldset className="acmp__subs">
        <legend>{t.cmp.subs}</legend>
        {draft.subs.map((s, i) => (
          <div key={i} className="acmp__sub">
            <select aria-label={t.cmp.subN(i + 1)} value={s.prop} onChange={(e) => setSub(i, { prop: e.target.value })}>
              <option value="">—</option>
              {SUBS.map((p) => <option key={p} value={p}>{t.arts.stat(P(p))}</option>)}
            </select>
            <input aria-label={t.cmp.valueN(i + 1)} inputMode="decimal" value={s.value} placeholder="0"
              onChange={(e) => setSub(i, { value: e.target.value.replace(',', '.') })} />
          </div>
        ))}
      </fieldset>
      <p className="guide__note">{hasWorn ? t.cmp.vsWorn : t.cmp.vsNone}</p>
      {gain !== null && (
        <p className={`dmg__result ${gain > 0.0005 ? 'is-up' : gain < -0.0005 ? 'is-down' : ''}`} role="status">
          {gain > 0.0005 ? t.cmp.better(pctText(gain, L)) : gain < -0.0005 ? t.cmp.worse(pctText(gain, L)) : t.cmp.same}
        </p>
      )}
    </form>
  )
}
