import { useEffect, useMemo, useState } from 'react'
import type { Dict } from '../i18n'
import { characterAdvice, verdictOf, weaponAdvice, type Advice, type Owned } from '../lib/bannerAdvice'
import { chanceWithin, PRIMOS_PER_WISH, wishesFor, type BannerKind } from '../lib/gacha'
import { characterSummary, profileOf, ROSTER, weaponSummary, type Character } from '../lib/gameData'
import { BannerHero, type Slide } from './BannerHero'
import { SelectCard } from './RosterMarquee'
import { loadGuide, type Guide } from '../lib/guide'
import { onLinkClick, profilePath } from '../lib/route'
import { useStored } from '../lib/storage'

export type Banner = { kind: BannerKind; version: string; start: number; end: number; five: number[]; four: number[] }
type History = Record<string, { runs: number; last: string }>

const loadExtras = () => Promise.all([
  import('../data/signatures.json').then((m) => m.default as Record<string, string[]>),
  import('../data/banner-history.json').then((m) => m.default as History),
])

type Props = { characters: Character[]; hasAccount: boolean; t: Dict }

export function BannersPage({ characters, hasAccount, t }: Props) {
  const [banners, setBanners] = useState<Banner[] | 'error' | null>(null)
  const [extras, setExtras] = useState<Awaited<ReturnType<typeof loadExtras>> | null>(null)
  const [guides, setGuides] = useState<Map<string, Guide | null>>(new Map())

  useEffect(() => {
    let live = true
    fetch('/api/banners')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j: { banners: Banner[] }) => { if (live) setBanners(j.banners) })
      .catch(() => { if (live) setBanners('error') })
    loadExtras().then((x) => { if (live) setExtras(x) })
    return () => { live = false }
  }, [])

  const owned = useMemo(() => new Map<string, Owned>(characters.map((c) => [c.key, { key: c.key, cons: c.combat ? c.combat.cons : null }])), [characters])
  const ownedKeys = useMemo(() => new Set(owned.keys()), [owned])

  // Guides of featured characters and of the owners of featured weapons.
  useEffect(() => {
    if (!Array.isArray(banners) || !extras) return
    const keys = new Set<string>()
    for (const b of banners) for (const id of b.five) {
      if (b.kind === 'character') keys.add(String(id))
      else for (const k of extras[0][String(id)] ?? []) keys.add(k)
    }
    let live = true
    Promise.all([...keys].map(async (k) => [k, await loadGuide(k)] as const)).then((pairs) => { if (live) setGuides(new Map(pairs)) })
    return () => { live = false }
  }, [banners, extras])

  const list = Array.isArray(banners) ? banners : []
  const slides = slidesOf(list, owned, ownedKeys, guides, extras, t)
  // Featured 4★ characters across the character banners, once each.
  const fours = [...new Set(list.filter((b) => b.kind === 'character').flatMap((b) => b.four.map(String)))]
    .flatMap((k) => ROSTER.find((c) => c.key === k) ?? [])
  const toOdds = () => document.getElementById('pity-title')?.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' })

  return (
    <section className="banners" aria-labelledby="banners-title">
      <div className="week__head banners__head">
        <h1 id="banners-title" className="roster__title">{t.banners.title}</h1>
        <p className="profile__lead">{hasAccount ? t.banners.lead : t.banners.leadNoAccount}</p>
      </div>
      {slides.length > 0 && <BannerHero slides={slides} t={t} onOdds={toOdds} />}
      {banners === null && <div className="bhero bhero--skel" aria-busy="true" role="status" aria-label={t.loading} />}
      {banners === 'error' && <p className="profile__note">{t.banners.failed}</p>}
      {Array.isArray(banners) && banners.length === 0 && <p className="profile__note">{t.banners.none}</p>}
      {list.length > 0 && (
        <section className="brow" aria-labelledby="brow-now">
          <h2 id="brow-now" className="brow__title">{t.banners.hero.now}</h2>
          <ul className="banners__list">
            {list.map((b, i) => (
              <BannerCard key={i} b={b} owned={owned} ownedKeys={ownedKeys} guides={guides} extras={extras} t={t} />
            ))}
          </ul>
        </section>
      )}
      {fours.length > 0 && (
        <section className="brow" aria-labelledby="brow-fours">
          <h2 id="brow-fours" className="brow__title">{t.banners.hero.fours}</h2>
          <p className="brow__lead">{t.banners.hero.foursLead}</p>
          <ol className="top4">
            {fours.map((c, n) => (
              <li key={c.key} className="top4__item">
                <span className="top4__num" aria-hidden="true">{n + 1}</span>
                <SelectCard c={c} owned={ownedKeys.has(c.key)} t={t} detail={t.weaponTypes[c.weapon]} />
              </li>
            ))}
          </ol>
        </section>
      )}
      <p className="profile__note">{t.banners.upcoming}</p>
      <PityCalc t={t} />
    </section>
  )
}

const reduceMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

type Extras = Awaited<ReturnType<typeof loadExtras>>

/** Advice for one featured 5★, or null while its guide loads. */
function adviceOf(b: Banner, id: number, owned: Map<string, Owned>, ownedKeys: Set<string>, guides: Map<string, Guide | null>, extras: Extras | null): Advice | null {
  const key = String(id)
  return b.kind === 'character'
    ? guides.has(key) ? characterAdvice(key, owned.get(key), guides.get(key) ?? null, ownedKeys) : null
    : extras ? weaponAdvice(id, extras[0], ownedKeys, guides) : null
}

const thumbOf = new Map(ROSTER.map((c) => [c.key, c.thumbUrl]))
/** 1200 px WebP copies of the splashes (npm run thumbs), ~10x lighter than the PNGs. */
const splashOf = new Map(ROSTER.map((c) => [c.key, c.thumbUrl.replace('/thumbs/', '/splash/')]))

/** Billboard slides: each featured 5★ character, then each 5★ weapon held by its owner. */
function slidesOf(banners: Banner[], owned: Map<string, Owned>, ownedKeys: Set<string>, guides: Map<string, Guide | null>, extras: Extras | null, t: Dict): Slide[] {
  const L = t.lang
  const out: Slide[] = []
  for (const b of banners) {
    for (const id of b.five) {
      const weapon = b.kind === 'weapon'
      const artKey = weapon ? extras?.[0][String(id)]?.[0] : String(id)
      const p = artKey ? profileOf(artKey) : null
      const sum = artKey ? characterSummary(artKey) : null
      if (!artKey || !p || !sum) continue
      const w = weapon ? weaponSummary(id) : null
      if (weapon && !w) continue
      const a = adviceOf(b, id, owned, ownedKeys, guides, extras)
      const owners = weapon ? (extras?.[0][String(id)] ?? []).map((k) => characterSummary(k)?.name[L] ?? k).join(', ') : ''
      out.push({
        id: `${b.kind}-${id}`, artKey, name: weapon ? w!.name[L] : sum.name[L],
        art: splashOf.get(artKey) ?? p.splashUrl, blur: thumbOf.get(artKey) ?? p.splashUrl, element: sum.element,
        kicker: weapon ? t.banners.hero.signatureOf(owners) : `${t.banners.character}${p.title ? ` · ${p.title[L]}` : ''}`,
        weaponIcon: w?.iconUrl,
        verdict: a ? { v: verdictOf(a), label: t.banners.verdict[verdictOf(a)], text: adviceText(a, t) } : undefined,
      })
    }
  }
  return out
}

function BannerCard({ b, owned, ownedKeys, guides, extras, t }: {
  b: Banner; owned: Map<string, Owned>; ownedKeys: Set<string>; guides: Map<string, Guide | null>
  extras: Extras | null; t: Dict
}) {
  const L = t.lang
  const days = Math.max(0, Math.ceil((b.end * 1000 - Date.now()) / 86400000))
  return (
    <li className="banner" data-kind={b.kind}>
      <header className="banner__head">
        <h2>{b.kind === 'character' ? t.banners.character : t.banners.weapon}</h2>
        <small>{t.banners.ends(days, new Date(b.end * 1000).toLocaleDateString(L === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long' }))}{b.version && ` · ${b.version}`}</small>
      </header>
      <ul className="banner__five">
        {b.five.map((id) => {
          const key = String(id)
          const isChar = b.kind === 'character'
          const sum = isChar ? characterSummary(key) : weaponSummary(id)
          if (!sum) return null
          const advice = adviceOf(b, id, owned, ownedKeys, guides, extras)
          const history = isChar ? extras?.[1][key] : undefined
          return (
            <li key={id} className="feat">
              <img src={sum.iconUrl} alt="" width="72" height="72" loading="lazy" />
              <div className="feat__body">
                <h3>{isChar ? <a href={profilePath(key)} onClick={onLinkClick}>{sum.name[L]}</a> : sum.name[L]}</h3>
                {advice
                  ? <p className="feat__advice"><span className="verdict" data-v={verdictOf(advice)}>{t.banners.verdict[verdictOf(advice)]}</span> {adviceText(advice, t)}</p>
                  : <p className="feat__advice" aria-busy="true">{t.loading}</p>}
                {history && (
                  // paimon.moe may already list the running banner: then it is the latest, not a previous one.
                  <p className="feat__history">{new Date(history.last).getTime() >= b.start * 1000
                    ? t.banners.historyNow(history.runs)
                    : t.banners.history(history.runs, new Date(history.last).toLocaleDateString(L === 'fr' ? 'fr-FR' : 'en-GB', { month: 'long', year: 'numeric' }))}</p>
                )}
              </div>
            </li>
          )
        })}
      </ul>
      {b.four.length > 0 && (
        <p className="banner__four">
          <span>{t.banners.four}</span>
          {b.four.map((id) => {
            const sum = b.kind === 'character' ? characterSummary(String(id)) : weaponSummary(id)
            if (!sum) return null
            const mine = b.kind === 'character' && ownedKeys.has(String(id))
            return <img key={id} src={sum.iconUrl} alt={sum.name[L]} title={sum.name[L]} width="36" height="36" loading="lazy" data-owned={mine || undefined} />
          })}
        </p>
      )}
    </li>
  )
}

function adviceText(a: Advice, t: Dict): string {
  const name = (k: string) => characterSummary(k)?.name[t.lang] ?? k
  switch (a.kind) {
    case 'new': return a.teammates.length ? t.banners.newWith(a.teammates.map(name).join(', ')) : t.banners.newAlone
    case 'cons': return t.banners.cons(a.next, t.banners.impact[a.impact])
    case 'consUnknown': return t.banners.consUnknown
    case 'maxed': return t.banners.maxed
    case 'weaponOwned': return t.banners.weaponOwned(a.owners.map(name).join(', '), a.gain)
    case 'weaponNoOwner': return t.banners.weaponNoOwner(a.owners.map(name).join(', '))
    case 'weaponNone': return t.banners.weaponNone
  }
}

type PityInput = { kind: BannerKind; pity: number; guaranteed: boolean; primos: number; fates: number; copies: number }
const PITY0: PityInput = { kind: 'character', pity: 0, guaranteed: false, primos: 0, fates: 0, copies: 1 }

function PityCalc({ t }: { t: Dict }) {
  const [p, setP] = useStored<PityInput>('gp.pity', PITY0)
  const set = (patch: Partial<PityInput>) => setP({ ...p, ...patch })
  const hard = p.kind === 'character' ? 90 : 80
  const wishes = Math.max(0, Math.floor(p.fates) + Math.floor(p.primos / PRIMOS_PER_WISH))
  const state = { pity: Math.min(hard - 1, Math.max(0, p.pity)), guaranteed: p.guaranteed }
  const chance = chanceWithin(p.kind, state, wishes, p.copies)
  const for50 = wishesFor(p.kind, state, 0.5, p.copies)
  const for90 = wishesFor(p.kind, state, 0.9, p.copies)
  const pct = (x: number) => `${(x * 100).toLocaleString(t.lang === 'fr' ? 'fr-FR' : 'en-GB', { maximumFractionDigits: 1 })} %`
  const num = (v: string, max: number) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)))
  return (
    <section className="guide__section pity" aria-labelledby="pity-title">
      <h2 id="pity-title" className="guide__title">{t.banners.pityTitle}</h2>
      <p className="guide__note">{t.banners.pityHint}</p>
      <div className="dmg__fields pity__fields">
        <label>{t.banners.kind}
          <select value={p.kind} onChange={(e) => set({ kind: e.target.value as BannerKind })}>
            <option value="character">{t.banners.character}</option>
            <option value="weapon">{t.banners.weapon}</option>
          </select>
        </label>
        <label>{t.banners.pity}
          <input type="number" inputMode="numeric" min={0} max={hard - 1} value={p.pity} onChange={(e) => set({ pity: num(e.target.value, hard - 1) })} />
        </label>
        <label>{p.kind === 'character' ? t.banners.copies : t.banners.copiesWeapon}
          <select value={p.copies} onChange={(e) => set({ copies: Number(e.target.value) })}>
            {(p.kind === 'character' ? [1, 2, 3, 4, 5, 6, 7] : [1, 2, 3, 4, 5]).map((n) => <option key={n} value={n}>{p.kind === 'character' ? t.banners.copyLabel(n) : t.banners.refineLabel(n)}</option>)}
          </select>
        </label>
        <label>{t.banners.primos}
          <input type="number" inputMode="numeric" min={0} value={p.primos} onChange={(e) => set({ primos: num(e.target.value, 1e7) })} />
        </label>
        <label>{t.banners.fates}
          <input type="number" inputMode="numeric" min={0} value={p.fates} onChange={(e) => set({ fates: num(e.target.value, 1e5) })} />
        </label>
        <label className="dmg__check">
          <input type="checkbox" checked={p.guaranteed} onChange={(e) => set({ guaranteed: e.target.checked })} />
          {p.kind === 'character' ? t.banners.guaranteed : t.banners.fatePoint}
        </label>
      </div>
      <div className="pity__out">
        <div className="pity__gauge" aria-hidden="true" data-high={chance >= 0.9 || undefined}
          style={{ '--p': Math.min(1, chance) } as React.CSSProperties}>
          <b>{pct(chance)}</b>
        </div>
        <p className="dmg__result pity__result" role="status" data-high={chance >= 0.9 || undefined}>
          {t.banners.chance(wishes, pct(chance))}
        </p>
        <p className="guide__note">{t.banners.needFor(for50, for90, for50 * PRIMOS_PER_WISH, for90 * PRIMOS_PER_WISH)}</p>
      </div>
    </section>
  )
}
