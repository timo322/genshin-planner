import { useEffect, useMemo, useState } from 'react'
import type { Dict } from '../i18n'
import { characterSummary, weaponSummary } from '../lib/gameData'
import { loadProfileData, plainText, type ComboStep, type Guide, type Impact, type ProfileData } from '../lib/guide'
import { onLinkClick, profilePath } from '../lib/route'
import { similar } from '../lib/explore'
import { SelectCard } from './RosterMarquee'
import { ConstellationSky } from './ConstellationSky'
import { ArtifactSection } from './Artifacts'
import type { Artifact, Element } from '../lib/gameData'

type Loaded = Awaited<ReturnType<typeof loadProfileData>>
const uiIcon = (icon: string) => `https://gi.yatta.moe/assets/UI/${icon}.png`

/** Part 2 of the profile: how the character plays, loaded on demand. */
export function GuideSections({ charKey, element, worn, t }: { charKey: string; element: Element; worn: Artifact[]; t: Dict }) {
  const [data, setData] = useState<{ key: string; value: Loaded } | null>(null)
  const [failed, setFailed] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let live = true
    loadProfileData(charKey).then(
      (value) => { if (live) setData({ key: charKey, value }) },
      () => { if (live) setFailed(charKey) },
    )
    return () => { live = false }
  }, [charKey, attempt])
  if (failed === charKey && data?.key !== charKey) {
    return (
      <p className="guide__pending" role="alert">
        {t.guide.failed}{' '}
        <button type="button" className="btn-link" onClick={() => { setFailed(null); setAttempt((n) => n + 1) }}>{t.guide.retry}</button>
      </p>
    )
  }
  if (!data || data.key !== charKey) return <GuideSkeleton label={t.guide.loading} />
  return <GuideBody data={data.value} charKey={charKey} element={element} worn={worn} t={t} />
}

function GuideBody({ data, charKey, element, worn, t }: { data: Loaded; charKey: string; element: Element; worn: Artifact[]; t: Dict }) {
  // A link like /perso/x#g-arts lands on its section once the guide is drawn.
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1))
    if (id) document.getElementById(id)?.scrollIntoView({ block: 'start' })
  }, [charKey])
  const { profile, guide, effects, sets } = data
  const L = t.lang
  const nav: [string, string][] = [
    ...(guide ? [['g-dps', t.guide.dps], ['g-combo', t.guide.combo], ['g-teams', t.guide.teams]] as [string, string][] : []),
    ...(profile ? [['g-cons', t.guide.constellations]] as [string, string][] : []),
    ...(guide && guide.weapons.length > 0 ? [['g-weapons', t.guide.weapons]] as [string, string][] : []),
    ...((guide?.artifacts?.length || worn.length) ? [['g-arts', t.arts.title]] as [string, string][] : []),
    ['g-similar', t.extra.similar],
  ]
  return (
    <div className="guide">
      <SectionNav items={nav} label={t.guide.nav} />
      {guide?.version && <p className="guide__fresh">{t.extra.guideFor(guide.version)}</p>}
      {guide ? (
        <>
          <Section id="g-dps" title={t.guide.dps} lead={guide.role[L]}>
            <ul className="guide__points">{guide.dps.map((d, i) => <li key={i}>{d[L]}</li>)}</ul>
          </Section>
          <Section id="g-combo" title={t.guide.combo}>
            <Combo steps={guide.combo.steps} talents={profile?.talents} t={t} />
            <p className="guide__note">{guide.combo.note[L]}</p>
          </Section>
          <Section id="g-teams" title={t.guide.teams}>
            <ul className="teams">{guide.teams.map((team, i) => (
              <li key={i} className="team">
                <h4>{team.name[L]}</h4>
                <ul className="team__members">{team.members.map((k) => <Member key={k} charKey={k} self={k === charKey} t={t} />)}</ul>
                <p>{team.note[L]}</p>
              </li>
            ))}</ul>
          </Section>
        </>
      ) : <p className="guide__pending">{t.guide.pending}</p>}

      {profile && <Constellations charKey={charKey} profile={profile} guide={guide} t={t} />}

      {guide && guide.weapons.length > 0 && (
        <Section id="g-weapons" title={t.guide.weapons}>
          <ul className="gweapons">{guide.weapons.map((w) => {
            const info = weaponSummary(w.id)
            const fx = effects[w.id]
            if (!info) return null
            return (
              <li key={w.id} className={`gweapon${w.signature ? ' gweapon--sig' : ''}`}>
                <img src={info.iconUrl} alt="" width={56} height={56} loading="lazy" decoding="async" className={`r${info.rarity}`} />
                <div>
                  <p className="gweapon__head">
                    <b>{info.name[L]}</b>
                    <span className="gweapon__stars" aria-label={t.profile.stars(info.rarity)}>{'★'.repeat(info.rarity)}</span>
                    {w.signature && <span className="tag tag--sig">{t.guide.signature}</span>}
                    <ImpactTag impact={w.impact} t={t} />
                    {w.gain && <Gain gain={w.gain} guide={guide} lang={L} />}
                  </p>
                  {w.note && <p>{w.note[L]}</p>}
                  {fx && <details className="gweapon__fx" open={!w.note}><summary>{fx.name[L]}</summary><p>{plainText(fx.text[L])}</p></details>}
                </div>
              </li>
            )
          })}</ul>
        </Section>
      )}

      <ArtifactSection guide={guide} worn={worn} sets={sets} element={element} t={t} />

      {guide && (
        <p className="guide__sources">
          {guide.version ? t.guide.sources(guide.version) : t.guide.sourcesOnly}{' '}
          {guide.sources.map((s, i) => <span key={s.url}>{i > 0 && ' · '}<a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a></span>)}
        </p>
      )}

      <Similar charKey={charKey} teammates={guide?.teams.flatMap((x) => x.members) ?? []} t={t} />
    </div>
  )
}

/** Characters close to this one, as select-screen cards. */
function Similar({ charKey, teammates, t }: { charKey: string; teammates: string[]; t: Dict }) {
  const list = similar(charKey, teammates)
  if (list.length === 0) return null
  return (
    <Section id="g-similar" title={t.extra.similar} lead={t.extra.similarLead}>
      <ul className="roster__grid similar">
        {list.map((c) => <li key={c.key}><SelectCard c={c} owned={false} t={t} detail={t.weaponTypes[c.weapon]} /></li>)}
      </ul>
    </Section>
  )
}

/** Placeholder shaped like the guide, so the page does not jump when it loads. */
function GuideSkeleton({ label }: { label: string }) {
  return (
    <div className="guide skel" aria-busy="true" role="status" aria-label={label}>
      <span className="skel__bar skel__bar--nav" />
      {[3, 1, 2].map((n, i) => (
        <div key={i} className="skel__section">
          <span className="skel__bar skel__bar--title" />
          <div className="skel__row">{Array.from({ length: n + 1 }, (_, j) => <span key={j} className="skel__block" />)}</div>
        </div>
      ))}
    </div>
  )
}

function Section({ id, title, lead, children }: { id: string; title: string; lead?: string; children: React.ReactNode }) {
  return (
    <section className="guide__section" id={id}>
      <h2>{title}</h2>
      {lead && <p className="guide__lead">{lead}</p>}
      {children}
    </section>
  )
}

function ImpactTag({ impact, t }: { impact: Impact; t: Dict }) {
  return <span className={`tag tag--impact tag--${impact}`}>{t.guide.impact[impact]}</span>
}

function Gain({ gain, guide, lang }: { gain: NonNullable<Guide['weapons'][number]['gain']>; guide: Guide; lang: Dict['lang'] }) {
  const src = guide.sources[gain.source]
  // Figures are written the French way (+10,8 %); English reads +10.8%.
  const value = lang === 'en' ? gain.value.replace(/(\d),(\d)/g, '$1.$2').replace(/\s%/g, '%') : gain.value
  // Bar length: the gain against +30 %, a big constellation or signature.
  const n = Number(gain.value.replace(/\u2212/g, '-').replace(/[^\d,.-]/g, '').replace(',', '.'))
  const width = Number.isFinite(n) ? Math.max(0, Math.min(1, n / 30)) : 0
  return (
    <a className="tag tag--gain gain" href={src?.url} target="_blank" rel="noopener noreferrer"
      title={src?.label} aria-label={`${value} (${src?.label ?? ''})`}>
      {value}
      {width > 0 && <span className="gain__bar" aria-hidden="true"><i style={{ width: `${width * 100}%` }} /></span>}
    </a>
  )
}

function Member({ charKey, self, t }: { charKey: string; self: boolean; t: Dict }) {
  const c = characterSummary(charKey)
  if (!c) return null
  const name = c.name[t.lang]
  const face = <><img src={c.iconUrl} alt="" width={56} height={56} loading="lazy" decoding="async" /><span>{name}</span></>
  return (
    <li className={`member el-${c.element} r${c.rarity}${self ? ' member--self' : ''}`}>
      {self ? <span className="member__face">{face}</span>
        : <a className="member__face" href={profilePath(charKey)} onClick={onLinkClick} aria-label={t.profile.open(name)}>{face}</a>}
    </li>
  )
}

const GLYPH: Record<ComboStep['key'], string> = {
  E: 'E', 'hold-E': 'E', Q: 'Q', N: '⚔', CA: '⚔', plunge: '↓', jump: '↑', dash: '»', swap: '⇄', wait: '…',
}

function Combo({ steps, talents, t }: { steps: ComboStep[]; talents?: ProfileData['talents']; t: Dict }) {
  const label = (s: ComboStep) => {
    const base = t.guide.keys[s.key]
    if (s.key === 'N') return `${base} ×${s.count ?? 1}`
    if (s.count && s.count > 1) return `${base} ×${s.count}`
    return base
  }
  const talentName = (s: ComboStep) =>
    s.key === 'E' || s.key === 'hold-E' ? talents?.[1]?.[t.lang] : s.key === 'Q' ? talents?.[2]?.[t.lang] : undefined
  return (
    <ol className="combo" style={{ '--steps': steps.length } as React.CSSProperties} aria-label={t.guide.combo}>
      {steps.map((s, i) => {
        const swap = s.key === 'swap' && s.to ? characterSummary(s.to) : null
        return (
          <li key={i} className={`combo__step combo__step--${s.key}`} style={{ '--i': i } as React.CSSProperties}>
            <kbd aria-hidden="true">{GLYPH[s.key]}</kbd>
            <span className="combo__label">{swap ? `${t.guide.keys.swap} · ${swap.name[t.lang]}` : label(s)}</span>
            {talentName(s) && <small>{talentName(s)}</small>}
            {s.note && <small className="combo__note">{s.note[t.lang]}</small>}
          </li>
        )
      })}
    </ol>
  )
}

/** Glow colour per impact: the strong ones stand out in the sky. */
const STAR_COLOR: Partial<Record<Impact, string>> = { key: '#ff9b80', high: '#f2c14e' }

function Constellations({ charKey, profile, guide, t }: { charKey: string; profile: ProfileData; guide: Guide | null; t: Dict }) {
  const L = t.lang
  const [active, setActive] = useState<number | null>(null)
  const [hot, setHot] = useState<number | null>(null)
  const stars = useMemo(() => profile.constellations.map((c, i) => ({
    iconUrl: c.icon ? uiIcon(c.icon) : null,
    color: STAR_COLOR[guide?.constellations.find((x) => x.c === i + 1)?.impact ?? 'low'] ?? '',
  })), [profile, guide])
  const pick = (i: number) => {
    setActive(i)
    document.getElementById(`con-${i + 1}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }
  return (
    <Section id="g-cons" title={t.guide.constellations}>
      <ConstellationSky seed={charKey} stars={stars} active={hot ?? active} onPick={pick} onHover={setHot} />
      <ol className="cons">{profile.constellations.map((c, i) => {
        const g = guide?.constellations.find((x) => x.c === i + 1)
        return (
          <li key={i} id={`con-${i + 1}`} className={`con${g ? ` con--${g.impact}` : ''}`}
            data-lit={hot === i || active === i ? '' : undefined}
            onPointerEnter={() => setHot(i)} onPointerLeave={() => setHot(null)}>
            <span className="con__badge">
              {c.icon && <img src={uiIcon(c.icon)} crossOrigin="anonymous" alt="" width={44} height={44} loading="lazy" decoding="async" />}
              <b>C{i + 1}</b>
            </span>
            <div>
              <p className="con__head">
                <b>{c.name[L]}</b>
                {g && <ImpactTag impact={g.impact} t={t} />}
                {g?.gain && guide && <Gain gain={g.gain} guide={guide} lang={L} />}
              </p>
              {g?.note && <p>{g.note[L]}</p>}
              <details className="con__text" open={!g?.note}>
                <summary>{t.guide.gameText}</summary>
                <p>{plainText(c.text[L])}</p>
              </details>
            </div>
          </li>
        )
      })}</ol>
    </Section>
  )
}

/** Sticky jump list, like a game menu's tabs: highlights the section in view. */
function SectionNav({ items, label }: { items: [string, string][]; label: string }) {
  const [active, setActive] = useState(items[0]?.[0])
  const ids = items.map(([id]) => id).join(' ')
  useEffect(() => {
    const els = ids.split(' ').map((id) => document.getElementById(id)).filter((x): x is HTMLElement => !!x)
    const seen = new Map<string, boolean>()
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) seen.set(e.target.id, e.isIntersecting)
      const first = els.find((el) => seen.get(el.id))
      if (first) setActive(first.id)
    }, { rootMargin: '-30% 0px -55% 0px' })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [ids])
  if (items.length < 2) return null
  return (
    <nav className="gnav" aria-label={label}>
      <ul>{items.map(([id, text]) => (
        <li key={id}>
          <a href={`#${id}`} aria-current={active === id ? 'true' : undefined}
            onClick={(e) => { e.preventDefault(); setActive(id); document.getElementById(id)?.scrollIntoView({ block: 'start' }) }}>
            {text}
          </a>
        </li>
      ))}</ul>
    </nav>
  )
}
