import { useEffect, useMemo, useState } from 'react'
import type { Dict } from '../i18n'
import { atkPercentOf, DEFAULT_ENEMY, type DmgType, type Enemy, type Reaction, type Stats } from '../lib/damage'
import { ArtifactCompare } from './ArtifactCompare'
import { characterSummary, ROSTER, weaponSummary, type Character, type Element } from '../lib/gameData'
import { loadGuide, loadProfileData, loadWeaponStats, type ArtifactSet, type ProfileData, type WeaponStats } from '../lib/guide'
import { CALC_PATH, onLinkClick, profilePath } from '../lib/route'
import { useStored } from '../lib/storage'
import { actionsOf, kitOf, modsOf, playRotations, runCombo, type MemberIn } from '../lib/teamKit'
import { parseCombo, type ComboCandidate, norm } from '../lib/combo'
import type { Profile as KitProfile } from '../lib/kit'
import {
  buffed, buildStats, GOBLET_OF, recommendedBuild, hitKey, MAIN_CHOICES, MAIN_VALUE, P, possibleResonances, ROLL_VALUE, rotationDamage, setBonusOf,
  showcaseStats, SUBSTATS, type BaseStats, type Buff, type Build, type MainSlot, type Resonances,
} from '../lib/teamCalc'

type Member = {
  key: string
  /** 'showcase': Enka's final stats; 'custom': the build below. */
  source: 'showcase' | 'custom'
  build: Build
  talents: [number, number, number]
  buff: Buff
  reaction: Reaction
  infusion: boolean
  counts: Record<string, number>
  /** Hand builds: constellation and weapon refinement (showcase: from Enka). */
  cons?: number
  refine?: number
  /** Kit and weapon effects the user switched (see teamKit.modsOf). */
  toggled?: string[]
}
type Team = {
  members: (Member | null)[]; duration: number; enemy: Enemy; resonances: Partial<Resonances>
  /** 'combo': a written combo with passives, constellations and weapons; 'counts': hit counts. */
  mode?: 'combo' | 'counts'
  combo?: string
  /** Rotations played in combo mode; the first one is the set-up. */
  rotations?: number
}

const TEAM0: Team = { members: [null, null, null, null], duration: 20, enemy: DEFAULT_ENEMY, resonances: {}, mode: 'combo', combo: '' }
const BUFF0: Buff = { atkPct: 0, atkFlat: 0, dmgPct: 0 }

const defaultBuild = (element: Element, weaponId: number | null): Build => ({
  levelStep: 13, weaponId, setA: null, setB: null,
  sands: 'ATTACK_PERCENT', goblet: GOBLET_OF[element], circlet: 'CRITICAL',
  rolls: { CRITICAL: 8, CRITICAL_HURT: 10, ATTACK_PERCENT: 3 },
})

// Team <-> URL-safe base64 of its JSON (UTF-8 safe).
function encodeTeam(team: Team): string {
  const bytes = new TextEncoder().encode(JSON.stringify(team))
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
function decodeTeam(s: string): Team | null {
  try {
    const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'))
    const team = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (ch) => ch.charCodeAt(0)))) as Team
    if (!Array.isArray(team.members) || team.members.length !== 4 || typeof team.duration !== 'number') return null
    if (team.members.some((m) => m !== null && (typeof m?.key !== 'string' || !characterSummary(m.key)))) return null
    return { ...TEAM0, ...team }
  } catch {
    return null
  }
}

type Loaded = { profile: ProfileData & { base?: BaseStats }; sets: Record<string, ArtifactSet> }

/** Profiles of the members, loaded on demand and kept. */
function useProfiles(keys: string[]) {
  const [map, setMap] = useState<Map<string, Loaded>>(new Map())
  const missing = keys.filter((k) => !map.has(k)).join(',')
  useEffect(() => {
    if (!missing) return
    let live = true
    Promise.all(missing.split(',').map(async (k) => [k, await loadProfileData(k)] as const)).then((pairs) => {
      if (!live) return
      setMap((m) => {
        const next = new Map(m)
        for (const [k, d] of pairs) if (d.profile) next.set(k, { profile: d.profile as Loaded['profile'], sets: d.sets })
        return next
      })
    })
    return () => { live = false }
  }, [missing])
  return map
}

type Props = { characters: Character[]; t: Dict }

export function CalcPage({ characters, t }: Props) {
  const [team, setTeam] = useStored<Team>('gp.team', TEAM0)
  // A shared link (?equipe=…) replaces the saved team once, then leaves the URL.
  const [notice, setNotice] = useState<string | null>(null)
  useEffect(() => {
    const url = new URL(location.href)
    const shared = url.searchParams.get('equipe')
    if (!shared) return
    const next = decodeTeam(shared)
    if (next) { setTeam(next); setNotice(t.extra.sharedLoaded) }
    url.searchParams.delete('equipe')
    history.replaceState(history.state, '', url.pathname + url.search)
  }, [setTeam, t.extra.sharedLoaded])
  const share = async () => {
    const url = `${location.origin}${CALC_PATH}?equipe=${encodeTeam(team)}`
    try { await navigator.clipboard.writeText(url); setNotice(t.extra.shared) } catch { prompt(t.extra.share, url) }
  }
  const [weaponStats, setWeaponStats] = useState<WeaponStats | null>(null)
  useEffect(() => { loadWeaponStats().then(setWeaponStats) }, [])
  const showcase = useMemo(() => characters.filter((c) => c.combat), [characters])
  const members = team.members
  const profiles = useProfiles(members.flatMap((m) => (m ? [m.key] : [])))

  const setMember = (i: number, m: Member | null) => setTeam({ ...team, members: members.map((x, j) => (j === i ? m : x)) })
  const addMember = (key: string, source: Member['source']) => {
    const i = members.findIndex((m) => m === null)
    if (i < 0 || members.some((m) => m?.key === key)) return
    const sum = characterSummary(key)
    const own = characters.find((c) => c.key === key)
    setMember(i, {
      key, source, buff: BUFF0, reaction: 'none', infusion: false, counts: {},
      talents: own ? [...own.talents] as [number, number, number] : [10, 10, 10],
      build: defaultBuild(sum?.element ?? 'pyro', own?.weapon?.id ?? null),
    })
    // Hand builds start from the guide's build (level 90, weapon, set, main stats).
    if (source === 'custom') void applyRecommended(key)
  }
  const applyRecommended = async (key: string) => {
    const [guide, ws] = await Promise.all([loadGuide(key), weaponStats ? Promise.resolve(weaponStats) : loadWeaponStats()])
    const sum = characterSummary(key)
    const build = recommendedBuild(guide, sum?.element ?? 'pyro', profileWeapon(key), ws)
    setTeam((cur) => ({ ...cur, members: cur.members.map((m) => (m?.key === key ? { ...m, build } : m)) }))
  }

  // ?perso=<key> from a profile's "Calculate" link adds that character once.
  useEffect(() => {
    const key = new URLSearchParams(location.search).get('perso')
    if (!key || !characterSummary(key)) return
    history.replaceState(null, '', location.pathname)
    addMember(key, showcase.some((c) => c.key === key) ? 'showcase' : 'custom')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const elements = members.flatMap((m) => (m ? [characterSummary(m.key)?.element].filter(Boolean) as Element[] : []))
  const resonances = possibleResonances(elements)
  const activeRes = Object.fromEntries(resonances.map((r) => [r, team.resonances[r] ?? (r !== 'cryo' && r !== 'geo')])) as Partial<Resonances>

  // Each member's rotation damage.
  const results = members.map((m) => {
    if (!m) return null
    const loaded = profiles.get(m.key)
    if (!loaded || !weaponStats) return null
    return evaluate(m, loaded, characters.find((c) => c.key === m.key), weaponStats, activeRes, team.enemy)
  })
  const mode = team.mode ?? 'counts'
  const inputs = results.flatMap((r) => (r ? [r.input] : []))
  const candidates: ComboCandidate[] = inputs.map((x) => {
    const name = characterSummary(x.key)?.name
    const names = [...new Set([name?.fr, name?.en].filter((n): n is string => !!n).map((n) => norm(n.replace(/\s*\(.*\)$/, ''))))]
    const actions = actionsOf(x.key, x.profile)
    return { key: x.key, names, actions: new Set(Object.keys(actions)), words: kitOf(x.key)?.words, chain: Object.keys(actions).filter((a) => /^N\d$/.test(a)).length, team: true }
  })
  const parsed = mode === 'combo' ? parseCombo(team.combo ?? '', candidates) : null
  const rotations = Math.max(1, team.rotations ?? 2)
  const played = parsed ? playRotations(parsed.steps, parsed.rotations, rotations) : []
  const comboOut = parsed && weaponStats ? runCombo(inputs, played, team.enemy) : null
  if (comboOut) results.forEach((r) => { if (r) r.damage = comboOut.members.find((x) => x.key === r.input.key)?.damage ?? 0 })
  const total = results.reduce((s, r) => s + (r?.damage ?? 0), 0)
  // Combo mode: damage of every rotation played, over their whole duration.
  const time = team.duration * (mode === 'combo' ? rotations : 1)
  const dps = time > 0 ? total / time : 0
  const L = t.lang
  const fmt = (n: number) => Math.round(n).toLocaleString(L === 'fr' ? 'fr-FR' : 'en-GB')

  return (
    <section className="calc" aria-labelledby="calc-title">
      <div className="week__head">
        <h1 id="calc-title" className="roster__title">{t.calc.title}</h1>
        <p className="profile__lead">{t.calc.lead}</p>
        <div className="calc__share">
          <button type="button" className="btn-ghost" onClick={share} disabled={members.every((m) => m === null)}>{t.extra.share}</button>
          {notice && <span role="status">{notice}</span>}
        </div>
      </div>

      <div className="calc__add">
        {showcase.length > 0 && (
          <div className="calc__pick">
            <span>{t.calc.fromShowcase}</span>
            <div className="calc__chips">
              {showcase.map((c) => (
                <button key={c.key} type="button" className="calc__chip" onClick={() => addMember(c.key, 'showcase')}
                  disabled={members.every((m) => m !== null) || members.some((m) => m?.key === c.key)}>
                  <img src={c.iconUrl} alt="" width="32" height="32" />{c.name[L]}
                </button>
              ))}
            </div>
          </div>
        )}
        <label className="calc__any">{t.calc.anyCharacter}
          <select value="" onChange={(e) => e.target.value && addMember(e.target.value, 'custom')} disabled={members.every((m) => m !== null)}>
            <option value="">{t.calc.pick}</option>
            {[...ROSTER].sort((a, b) => a.name[L].localeCompare(b.name[L])).map((r) => (
              <option key={r.key} value={r.key} disabled={members.some((m) => m?.key === r.key)}>{r.name[L]}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="calc__team">
        <div className="dmg__fields">
          <label>{t.calc.duration}
            <input type="number" min={1} max={120} value={team.duration} onChange={(e) => setTeam({ ...team, duration: Math.max(1, Math.min(120, Number(e.target.value) || 1)) })} />
          </label>
          {mode === 'combo' && (
            <label>{t.calc.rotations}
              <input type="number" min={1} max={10} value={rotations} onChange={(e) => setTeam({ ...team, rotations: Math.max(1, Math.min(10, Number(e.target.value) || 1)) })} />
            </label>
          )}
          <label>{t.dmg.enemyLevel}
            <input type="number" min={1} max={120} value={team.enemy.level} onChange={(e) => setTeam({ ...team, enemy: { ...team.enemy, level: Math.max(1, Math.min(120, Number(e.target.value) || 1)) } })} />
          </label>
          <label>{t.dmg.res}
            <input type="number" min={-100} max={100} value={Math.round(team.enemy.res * 100)} onChange={(e) => setTeam({ ...team, enemy: { ...team.enemy, res: (Number(e.target.value) || 0) / 100 } })} />
          </label>
        </div>
        {resonances.length > 0 && (
          <fieldset className="calc__res">
            <legend>{t.calc.resonances}</legend>
            {resonances.map((r) => (
              <label key={r} className="dmg__check">
                <input type="checkbox" checked={!!activeRes[r]} onChange={(e) => setTeam({ ...team, resonances: { ...team.resonances, [r]: e.target.checked } })} />
                {t.calc.resonance[r]}
              </label>
            ))}
          </fieldset>
        )}
      </div>

      <div className="calc__mode" role="group" aria-label={t.calc.modeLabel}>
        <button type="button" aria-pressed={mode === 'combo'} onClick={() => setTeam({ ...team, mode: 'combo' })}>{t.calc.modeCombo}</button>
        <button type="button" aria-pressed={mode === 'counts'} onClick={() => setTeam({ ...team, mode: 'counts' })}>{t.calc.modeCounts}</button>
      </div>
      {mode === 'combo' && (
        <div className="calc__combo">
          <label htmlFor="combo-text">{t.calc.comboLabel}</label>
          <textarea id="combo-text" rows={4} value={team.combo ?? ''} placeholder={t.calc.comboPlaceholder}
            onChange={(e) => setTeam({ ...team, combo: e.target.value })} />
          <p className="guide__note">{t.calc.comboHint}</p>
          <details className="calc__legend" open>
            <summary>{t.calc.legendTitle}</summary>
            <dl>
              {t.calc.legend.map(([code, meaning]) => (
                <div key={code}><dt><kbd>{code}</kbd></dt><dd>{meaning}</dd></div>
              ))}
            </dl>
            <p className="guide__note">{t.calc.legendWords}</p>
          </details>
          {parsed && parsed.errors.length > 0 && (
            <p className="calc__errors" role="alert">{t.calc.comboErrors(parsed.errors.map((e) => `« ${e.text} »`).join(', '))}</p>
          )}
          {comboOut && comboOut.perRotation.length > 1 && (
            <ol className="calc__rots">
              {comboOut.perRotation.map((d, r) => (
                <li key={r}>
                  <span>{t.calc.rotationN(r + 1, r === 0)}</span>
                  <b>{fmt(d)}</b>
                  <small>{fmt(d / team.duration)} DPS</small>
                </li>
              ))}
            </ol>
          )}
          {comboOut && parsed && parsed.steps.length > 0 && (
            <ol className="calc__steps">
              {comboOut.members.flatMap((mo) => mo.byAction.map((a) => (
                <li key={mo.key + a.action}>
                  <span>{characterSummary(mo.key)?.name[L]}</span>
                  <span>{t.calc.actionName(a.action)}{a.count > 1 ? ` ×${a.count}` : ''}</span>
                  <b>{fmt(a.damage)}</b>
                </li>
              )))}
            </ol>
          )}
        </div>
      )}

      <div className="calc__result" role="status">
        <div><span>{t.calc.teamDps}</span><b>{fmt(dps)}</b></div>
        <div><span>{t.calc.total}</span><b>{fmt(total)}</b></div>
        {total > 0 && (
          <ul className="calc__bars">
            {members.map((m, i) => m && results[i] ? (
              <li key={m.key}>
                <span>{characterSummary(m.key)?.name[L]}</span>
                <span className="calc__bar"><i style={{ width: `${(results[i]!.damage / total) * 100}%` }} /></span>
                <b>{fmt(results[i]!.damage / time)} · {Math.round((results[i]!.damage / total) * 100)} %</b>
              </li>
            ) : null)}
          </ul>
        )}
      </div>

      <ol className="calc__members">
        {members.map((m, i) => (
          <li key={i} className="mem" data-empty={!m || undefined}>
            {m
              ? <MemberPanel m={m} loaded={profiles.get(m.key)} own={characters.find((c) => c.key === m.key)} weaponStats={weaponStats} enemy={team.enemy}
                  result={results[i]} mode={mode} onChange={(next) => setMember(i, next)} onRecommended={() => void applyRecommended(m.key)} t={t} />
              : <p className="mem__empty">{t.calc.empty(i + 1)}</p>}
          </li>
        ))}
      </ol>
    </section>
  )
}

function talentLevels(m: Member, own: Character | undefined, profile: ProfileData): [number, number, number] {
  if (m.source !== 'showcase' || !own?.combat) return m.talents
  const extra = (i: number) => { const g = profile.proud?.[i]; return g != null ? own.combat!.extra[g] ?? 0 : 0 }
  return own.talents.map((n, i) => Math.min(15, n + extra(i))) as [number, number, number]
}

function evaluate(m: Member, loaded: Loaded, own: Character | undefined, weaponStats: WeaponStats, res: Partial<Resonances>, enemy: Enemy) {
  const sum = characterSummary(m.key)
  const profile = loaded.profile
  if (!sum || !profile.scaling) return null
  let stats: Stats | null = null
  let talentBonus: [number, number, number] = [0, 0, 0]
  let charLevel = 90
  if (m.source === 'showcase' && own?.combat) {
    stats = showcaseStats(own.combat.stats)
    charLevel = own.level
  } else if (profile.base) {
    // One set: its 2-piece bonus (4-piece effects are conditional, not counted).
    // Two different sets: both 2-piece bonuses.
    const { setA, setB } = m.build
    const sets = [setA, setB !== setA ? setB : null].filter((x): x is number => x != null)
    const bonuses = sets.map((id) => setBonusOf(loaded.sets[String(id)]?.e2?.en))
    talentBonus = bonuses.reduce((acc, b) => acc.map((v, i) => v + b.talent[i]) as [number, number, number], [0, 0, 0] as [number, number, number])
    const w = m.build.weaponId != null ? weaponStats[String(m.build.weaponId)] ?? null : null
    stats = buildStats(profile.base, m.build, w, bonuses)
    charLevel = profile.base.levels[m.build.levelStep]?.[0] ?? 90
  }
  if (!stats) return null
  const final = buffed(stats, m.buff, res)
  const showcase = m.source === 'showcase' && !!own?.combat
  const cons = showcase ? own!.combat!.cons : m.cons ?? 0
  // Hand builds: C3 and C5 add 3 levels to the talent their text names.
  const talents = showcase ? talentLevels(m, own, profile) : m.talents.map((n, i) => {
    const ct = (profile as { consTalent?: (number | null)[] }).consTalent ?? []
    return Math.min(15, n + (cons >= 3 && ct[0] === i ? 3 : 0) + (cons >= 5 && ct[1] === i ? 3 : 0))
  }) as [number, number, number]
  const weaponId = showcase ? own!.weapon?.id ?? null : m.build.weaponId
  const refine = showcase ? own!.combat!.weaponRefine : m.refine ?? 1
  const damage = rotationDamage({
    stats: final, scaling: profile.scaling, talents, talentBonus, element: sum.element, weaponType: profileWeapon(m.key),
    infusion: m.infusion, reaction: m.reaction, charLevel, counts: m.counts,
  }, enemy)
  const input: MemberIn = {
    key: m.key, stats: final, profile: profile as unknown as KitProfile, element: sum.element, weaponType: profileWeapon(m.key),
    weaponId, refine, infusion: m.infusion, reaction: m.reaction, charLevel, levels: talents, cons, toggled: m.toggled ?? [],
    extra: talentBonus.some((x) => x) ? [{ id: 'set2', label: { fr: '', en: '' }, fx: (['normal', 'skill', 'burst'] as const).flatMap((tag, i) => talentBonus[i] ? [{ k: 'dmg' as const, v: talentBonus[i], tags: [tag === 'normal' ? 'normal' as const : tag] }] : []) }] : [],
  }
  return { damage, stats: final, talents, input }
}

const profileWeapon = (key: string) => ROSTER.find((r) => r.key === key)?.weapon ?? 'sword'

function MemberPanel({ m, loaded, own, weaponStats, enemy, result, mode, onChange, onRecommended, t }: {
  m: Member; loaded: Loaded | undefined; own: Character | undefined; weaponStats: WeaponStats | null; enemy: Enemy
  result: ReturnType<typeof evaluate> | null; mode: 'combo' | 'counts'; onChange: (m: Member | null) => void; onRecommended: () => void; t: Dict
}) {
  const L = t.lang
  const sum = characterSummary(m.key)
  const set = (patch: Partial<Member>) => onChange({ ...m, ...patch })
  const setBuild = (patch: Partial<Build>) => set({ build: { ...m.build, ...patch } })
  const num = (v: string, min: number, max: number) => Math.max(min, Math.min(max, Number(v) || 0))
  if (!sum) return null
  const canShowcase = !!own?.combat
  const weaponType = profileWeapon(m.key)
  const fmt = (n: number) => Math.round(n).toLocaleString(L === 'fr' ? 'fr-FR' : 'en-GB')
  const talents = loaded ? talentLevels(m, own, loaded.profile) : m.talents

  return (
    <article className="mem__body" aria-label={sum.name[L]}>
      <header className="mem__head">
        <img src={sum.iconUrl} alt="" width="48" height="48" />
        <div>
          <h2><a href={profilePath(m.key)} onClick={onLinkClick}>{sum.name[L]}</a></h2>
          <div className="mem__source">
            <button type="button" aria-pressed={m.source === 'showcase'} disabled={!canShowcase} onClick={() => set({ source: 'showcase' })}>{t.calc.sourceShowcase}</button>
            <button type="button" aria-pressed={m.source === 'custom'} onClick={() => { set({ source: 'custom' }); onRecommended() }}>{t.calc.sourceCustom}</button>
          </div>
        </div>
        <button type="button" className="btn-link mem__remove" onClick={() => onChange(null)}>{t.calc.remove}</button>
      </header>

      {!loaded && <p className="guide__loading" aria-busy="true">{t.loading}</p>}
      {loaded && !loaded.profile.scaling?.some((r) => r.length) && <p className="guide__note">{t.dmg.noRows}</p>}

      {loaded && m.source === 'custom' && (
        <details className="mem__build" open>
          <summary>{t.calc.build}</summary>
          <p className="guide__note">
            {t.calc.buildHint}{' '}
            <button type="button" className="btn-link" onClick={onRecommended}>{t.calc.recommended}</button>
          </p>
          {!loaded.profile.base && <p className="guide__note">{t.calc.noBase}</p>}
          <div className="dmg__fields">
            <label>{t.track.level}
              <select value={m.build.levelStep} onChange={(e) => setBuild({ levelStep: Number(e.target.value) })}>
                {(loaded.profile.base?.levels ?? []).map(([lv, asc], i) => <option key={i} value={i}>{t.track.levelOption(lv, asc > 0 && i > 0 && loaded.profile.base!.levels[i - 1][0] === lv)}</option>)}
              </select>
            </label>
            {t.track.talentNames.map((n, i) => (
              <label key={n}>{n}
                <input type="number" min={1} max={15} value={m.talents[i]} onChange={(e) => {
                  const next = [...m.talents] as [number, number, number]; next[i] = num(e.target.value, 1, 15); set({ talents: next })
                }} />
              </label>
            ))}
            <label>{t.calc.cons}
              <select value={m.cons ?? 0} onChange={(e) => set({ cons: Number(e.target.value) })}>
                {[0, 1, 2, 3, 4, 5, 6].map((c) => <option key={c} value={c}>C{c}</option>)}
              </select>
            </label>
            <label>{t.calc.refine}
              <select value={m.refine ?? 1} onChange={(e) => set({ refine: Number(e.target.value) })}>
                {[1, 2, 3, 4, 5].map((r) => <option key={r} value={r}>R{r}</option>)}
              </select>
            </label>
            <label className="mem__wide">{t.calc.weapon}
              <select value={m.build.weaponId ?? ''} onChange={(e) => setBuild({ weaponId: e.target.value ? Number(e.target.value) : null })}>
                <option value="">{t.calc.noWeapon}</option>
                {weaponStats && Object.entries(weaponStats).filter(([, w]) => w.type === weaponType)
                  .map(([id]) => ({ id, s: weaponSummary(Number(id)) })).filter((x) => x.s)
                  .sort((a, b) => b.s!.rarity - a.s!.rarity || a.s!.name[L].localeCompare(b.s!.name[L]))
                  .map(({ id, s }) => <option key={id} value={id}>{'★'.repeat(s!.rarity)} {s!.name[L]}</option>)}
              </select>
            </label>
            <label>{t.calc.setA}
              <select value={m.build.setA ?? ''} onChange={(e) => setBuild({ setA: e.target.value ? Number(e.target.value) : null })}>
                <option value="">{t.calc.noSet}</option>
                {setOptions(loaded.sets, L)}
              </select>
            </label>
            <label>{t.calc.setB}
              <select value={m.build.setB ?? ''} onChange={(e) => setBuild({ setB: e.target.value ? Number(e.target.value) : null })}>
                <option value="">{t.calc.sameSet}</option>
                {setOptions(loaded.sets, L)}
              </select>
            </label>
            {(Object.keys(MAIN_CHOICES) as MainSlot[]).map((slot) => (
              <label key={slot}>{t.arts.slots[slot]}
                <select value={m.build[slot]} onChange={(e) => setBuild({ [slot]: e.target.value } as Partial<Build>)}>
                  {MAIN_CHOICES[slot].map((s) => <option key={s} value={s}>{t.arts.stat(P(s))} ({MAIN_VALUE[s]})</option>)}
                </select>
              </label>
            ))}
          </div>
          <p className="guide__note">{t.calc.setsHint}</p>
          <fieldset className="mem__rolls">
            <legend>{t.calc.rolls}</legend>
            {SUBSTATS.map((s) => (
              <label key={s}>{t.arts.stat(P(s))} <small>({ROLL_VALUE[s]})</small>
                <input type="number" min={0} max={30} value={m.build.rolls[s] ?? 0} onChange={(e) => setBuild({ rolls: { ...m.build.rolls, [s]: num(e.target.value, 0, 30) } })} />
              </label>
            ))}
          </fieldset>
        </details>
      )}

      <div className="dmg__fields">
        <label>{t.calc.atkPct}<input type="number" value={m.buff.atkPct} onChange={(e) => set({ buff: { ...m.buff, atkPct: Number(e.target.value) || 0 } })} /></label>
        <label>{t.calc.atkFlat}<input type="number" value={m.buff.atkFlat} onChange={(e) => set({ buff: { ...m.buff, atkFlat: Number(e.target.value) || 0 } })} /></label>
        <label>{t.calc.dmgPct}<input type="number" value={m.buff.dmgPct} onChange={(e) => set({ buff: { ...m.buff, dmgPct: Number(e.target.value) || 0 } })} /></label>
        <label>{t.dmg.reaction}
          <select value={m.reaction} onChange={(e) => set({ reaction: e.target.value as Reaction })}>
            {(['none', 'vaporize', 'melt'] as const).map((r) => <option key={r} value={r}>{t.dmg.reactions[r]}</option>)}
          </select>
        </label>
        {weaponType !== 'catalyst' && (
          <label className="dmg__check">
            <input type="checkbox" checked={m.infusion} onChange={(e) => set({ infusion: e.target.checked })} />
            {t.dmg.infusion}
          </label>
        )}
      </div>

      {mode === 'combo' && result && (
        <Effects m={m} input={result.input} onChange={(toggled) => set({ toggled })} t={t} />
      )}

      {mode === 'counts' && loaded?.profile.scaling && (
        <div className="mem__rot">
          <h3 className="dmg__sub">{t.calc.rotation}</h3>
          {loaded.profile.scaling.map((rows, ti) => rows.length > 0 && (
            <div key={ti} className="mem__talent">
              <h4>{loaded.profile.talents[ti]?.[L]} <small>{t.dmg.level(talents[ti], 0)}</small></h4>
              <ul>
                {rows.flatMap((row, ri) => row.variants.map((_, vi) => {
                  const k = hitKey(ti, ri, vi)
                  const label = row.variants.length > 1 ? `${row.name[L]} (${vi + 1})` : row.name[L]
                  return (
                    <li key={k}>
                      <label>
                        <span>{label}</span>
                        <input type="number" min={0} max={99} value={m.counts[k] ?? 0} aria-label={t.calc.countOf(label)}
                          onChange={(e) => {
                            const n = num(e.target.value, 0, 99)
                            const counts = { ...m.counts }
                            if (n) counts[k] = n; else delete counts[k]
                            set({ counts })
                          }} />
                      </label>
                    </li>
                  )
                }))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {result && m.source === 'showcase' && own?.combat && loaded?.profile.scaling && (() => {
        // The comparator measures the hit used most in the rotation (else the first Skill hit).
        const top = Object.entries(m.counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? hitKey(1, 0, 0)
        const [ti, ri, vi] = top.split(':').map(Number)
        const row = loaded.profile.scaling[ti]?.[ri]
        const parts = row?.variants[vi]
        if (!row || !parts) return null
        const type: DmgType = ti === 0 && weaponType !== 'catalyst' && !m.infusion ? 'physical' : sum.element
        const atkPct = atkPercentOf([...own.artifacts.flatMap((a) => [...(a.main ? [a.main] : []), ...a.subs]), ...own.combat.weaponStats])
        return (
          <details className="mem__cmp">
            <summary>{t.cmp.title}</summary>
            <ArtifactCompare worn={own.artifacts} stats={result.stats} atkPct={atkPct} parts={parts} level={result.talents[ti]}
              opts={{ type, charLevel: own.level, enemy, reaction: type === 'physical' ? 'none' : m.reaction }} rowName={row.name[L]} t={t} />
          </details>
        )
      })()}

      {result && (
        <dl className="mem__out">
          <div><dt>{t.calc.perRotation}</dt><dd>{fmt(result.damage)}</dd></div>
          <div><dt>{t.arts.stat('FIGHT_PROP_ATTACK')}</dt><dd>{fmt(result.stats.atk)}</dd></div>
          <div><dt>{t.arts.stat('FIGHT_PROP_HP')}</dt><dd>{fmt(result.stats.hp)}</dd></div>
          <div><dt>{t.arts.stat('FIGHT_PROP_ELEMENT_MASTERY')}</dt><dd>{fmt(result.stats.em)}</dd></div>
          <div><dt>{t.arts.stat('FIGHT_PROP_CRITICAL')}</dt><dd>{(result.stats.cr * 100).toFixed(1)} %</dd></div>
          <div><dt>{t.arts.stat('FIGHT_PROP_CRITICAL_HURT')}</dt><dd>{(result.stats.cd * 100).toFixed(1)} %</dd></div>
        </dl>
      )}
    </article>
  )
}

const setOptions = (sets: Record<string, ArtifactSet>, L: 'fr' | 'en') =>
  Object.entries(sets).filter(([, s]) => s.rarity >= 4).sort((a, b) => a[1].name[L].localeCompare(b[1].name[L]))
    .map(([id, s]) => <option key={id} value={id}>{s.name[L]}</option>)

function Effects({ m, input, onChange, t }: { m: Member; input: MemberIn; onChange: (toggled: string[]) => void; t: Dict }) {
  const L = t.lang
  const kit = kitOf(m.key)
  const mods = modsOf(input)
  const toggled = m.toggled ?? []
  const flip = (id: string) => onChange(toggled.includes(id) ? toggled.filter((x) => x !== id) : [...toggled, id])
  return (
    <div className="mem__fx">
      <h3 className="dmg__sub">{t.calc.effects}</h3>
      {kit?.note && <p className="guide__note">{kit.note[L]}</p>}
      {!kit && <p className="calc__warn">{t.calc.notCoded}</p>}
      {mods.length > 0 && (
        <ul>
          {mods.map(({ mod, on, source }) => (
            <li key={source + mod.id}>
              <label className="dmg__check">
                <input type="checkbox" checked={on} onChange={() => flip(`${source}:${mod.id}`)} />
                <span>
                  {source === 'weapon' && <small className="mem__fx-tag">{t.calc.weaponTag}</small>}
                  {mod.team && <small className="mem__fx-tag">{t.calc.teamTag}</small>}
                  {mod.conditional && <small className="mem__fx-tag">{t.calc.condTag}</small>}
                  {mod.label[L]}
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

