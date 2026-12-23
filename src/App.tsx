import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { CharacterCard } from './components/CharacterCard'
import { Onboarding } from './components/Onboarding'
import { ResinPill } from './components/ResinPill'
import { ShowcaseStatus } from './components/ShowcaseStatus'
import { SAMPLE_UID } from './data/sample'
import { DICTS, LOCALE, type Lang } from './i18n'
import { gameWeekday, nextReset, serverFromUid, type ResinSnapshot } from './lib/game'
import { toCharacter, trackedCharacter, weaponsReady, type Character, type Tracked } from './lib/gameData'
import { installPointerFx, installReveal, installStickyHeader } from './lib/fx'
import { useShowcase } from './lib/showcase'
import { stamp, useNow, useStock, useStored } from './lib/storage'
import { useSync } from './lib/sync'
import { Account } from './components/Account'
import { ProfilePage } from './components/ProfilePage'
import { Roster } from './components/Roster'
import { BANNERS_PATH, CALC_PATH, onLinkClick, ROSTER_PATH, useRoute, WEEK_PATH } from './lib/route'
import { CalcPage } from './components/CalcPage'
import { WeekPage } from './components/WeekPage'
import { BannersPage } from './components/BannersPage'
import { CommandPalette } from './components/CommandPalette'
import { Priorities } from './components/Priorities'
import { DATA_VERSION } from './lib/explore'
import { effectiveTarget, planFor, sortPlans, type TargetLevels } from './plan'

const defaultLang: Lang = navigator.language.startsWith('fr') ? 'fr' : 'en'

export default function App() {
  const [lang, setLang] = useStored<Lang>('gp.lang', defaultLang)
  const [uid, setUidRaw] = useStored<string | null>('gp.uid', null)
  const [resin, setResinRaw] = useStored<ResinSnapshot | null>('gp.resin', null)
  // Synced values are stamped when changed here, so the newest edit wins across devices.
  const setUid = useCallback((v: string | null) => { setUidRaw(v); stamp('uid') }, [setUidRaw])
  const setResin = useCallback((v: ResinSnapshot | null) => { setResinRaw(v); stamp('resin') }, [setResinRaw])
  const sync = useSync()
  const { stock, add } = useStock()
  // Per-character goals, keyed by character id; missing = default 90 / 9-9-9.
  const [targets, setTargets] = useStored<Record<string, TargetLevels>>('gp.targets', {})
  const setTarget = useCallback(
    (id: string, next: TargetLevels | null) => {
      stamp(`target:${id}`)
      setTargets((prev) => {
        const out = { ...prev }
        if (next) out[id] = next
        else delete out[id]
        return out
      })
    },
    [setTargets],
  )
  // Characters followed by hand from their profile (not in the showcase), keyed by data key.
  const [tracked, setTrackedAll] = useStored<Record<string, Tracked>>('gp.tracked', {})
  const setTracked = useCallback(
    (key: string, next: Tracked | null) => {
      stamp(`track:${key}`)
      setTrackedAll((prev) => {
        const out = { ...prev }
        if (next) out[key] = next
        else delete out[key]
        return out
      })
    },
    [setTrackedAll],
  )
  const now = useNow()
  const route = useRoute()
  const t = DICTS[lang]
  const locale = LOCALE[lang]
  const server = uid ? serverFromUid(uid) : null
  const showcase = useShowcase(server ? uid : null)

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const weekday = server ? gameWeekday(server, now) : now.getDay()
  // 2024-01-07 was a Sunday: offset it to name any game weekday.
  const dayName = (offset: number) =>
    new Date(Date.UTC(2024, 0, 7 + ((weekday + offset) % 7))).toLocaleDateString(locale, { weekday: 'long', timeZone: 'UTC' })

  // Decorative motion: sticky header, scroll reveal, cursor effects (src/lib/fx.ts).
  const headerRef = useRef<HTMLElement>(null)
  useEffect(() => installPointerFx(), [])
  useEffect(() => (headerRef.current ? installStickyHeader(headerRef.current) : undefined), [])
  useEffect(() => {
    const main = document.querySelector('main')
    return main ? installReveal(main, '.card') : undefined
  }, [])

  // Weapon data arrives after first paint; rebuild characters once it is in.
  const [weaponsLoaded, setWeaponsLoaded] = useState(false)
  useEffect(() => { weaponsReady.then(() => setWeaponsLoaded(true)) }, [])
  const { characters, unsupported } = useMemo(() => {
    // No weapon until its data is in (the plan treats it like a showcase without one).
    const entries = (showcase.data?.characters ?? []).map((e) => (weaponsLoaded ? e : { ...e, weapon: undefined }))
    const shown = entries.map(toCharacter).filter((c): c is Character => c !== null)
    // A followed character joins unless the showcase already has it (the showcase is fresher).
    const inShowcase = new Set(shown.map((c) => c.key))
    const manual = Object.entries(tracked)
      .filter(([key]) => !inShowcase.has(key))
      .map(([key, v]) => trackedCharacter(key, v))
      .filter((c): c is Character => c !== null)
    const characters = [...shown, ...manual]
    const missing = entries.filter((e) => toCharacter(e) === null)
    // Travelers (10000005 Aether, 10000007 Lumine) miss only for an element the data lacks.
    const travelers = missing.filter((e) => e.id === 10000005 || e.id === 10000007).length
    return { characters, unsupported: { travelers, others: missing.length - travelers } }
  }, [showcase.data, weaponsLoaded, tracked])
  const plans = useMemo(
    () => sortPlans(characters.map((c) => planFor(c, effectiveTarget(c, targets[c.id]), stock, weekday))),
    [characters, targets, stock, weekday],
  )
  const farmableCount = plans.filter((p) => p.openToday).length
  const totalMora = plans.reduce((sum, p) => sum + p.mora, 0)
  const moraLabel = new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }).format(totalMora)

  // When the ranking changes, slide each card from its old slot to its new one
  // (FLIP). Slots use offsetLeft/Top, which ignore transforms, so a slide in
  // flight never skews the measure; an interrupted slide restarts from where
  // the card is drawn right now.
  const gridRef = useRef<HTMLElement>(null)
  const slots = useRef(new Map<string, { x: number; y: number }>())
  const order = plans.map((p) => p.character.id).join()
  useLayoutEffect(() => {
    const grid = gridRef.current
    if (!grid) return
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const next = new Map<string, { x: number; y: number }>()
    grid.querySelectorAll<HTMLElement>('[data-id]').forEach((el) => {
      const slot = { x: el.offsetLeft, y: el.offsetTop }
      const old = slots.current.get(el.dataset.id!)
      next.set(el.dataset.id!, slot)
      if (!old || reduce || (old.x === slot.x && old.y === slot.y)) return
      const t = getComputedStyle(el).transform
      const drawn = new DOMMatrix(t === 'none' ? undefined : t)
      el.getAnimations().forEach((a) => a.id === 'flip' && a.cancel())
      const dx = old.x - slot.x + drawn.m41
      const dy = old.y - slot.y + drawn.m42
      el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], {
        id: 'flip',
        duration: 450,
        easing: 'cubic-bezier(.2, .8, .2, 1)',
      })
    })
    slots.current = next
  }, [order])

  // Back on Today: return to where the list was left (saved by navigate()).
  useLayoutEffect(() => {
    if (route.name !== 'today') return
    const y = (history.state as { y?: number } | null)?.y
    if (y) scrollTo({ top: y })
  }, [route.name])

  const reset = server ? nextReset(server, now) : null
  const resetMs = reset ? reset.getTime() - now.getTime() : 0
  const resetLabel = `${Math.floor(resetMs / 3_600_000)} h ${String(Math.floor((resetMs % 3_600_000) / 60_000)).padStart(2, '0')}`

  return (
    <div className="app">
      <header className="top" ref={headerRef}>
        <p className="brand">{t.appName}</p>
        <nav className="nav" aria-label={t.nav.label}>
          <a href="/" onClick={onLinkClick} aria-current={route.name === 'today' ? 'page' : undefined}>{t.nav.today}</a>
          <a href={WEEK_PATH} onClick={onLinkClick} aria-current={route.name === 'week' ? 'page' : undefined}>{t.nav.week}</a>
          <a href={BANNERS_PATH} onClick={onLinkClick} aria-current={route.name === 'banners' ? 'page' : undefined}>{t.nav.banners}</a>
          <a href={CALC_PATH} onClick={onLinkClick} aria-current={route.name === 'calc' ? 'page' : undefined}>{t.nav.calc}</a>
          <a href={ROSTER_PATH} onClick={onLinkClick} aria-current={route.name === 'roster' || route.name === 'profile' ? 'page' : undefined}>{t.nav.roster}</a>
        </nav>
        <CommandPalette t={t} />
        {server && (
          <div className="top__tools">
            <ResinPill snapshot={resin} now={now} locale={locale} t={t} onSet={setResin} />
            <p className="pill pill--static">
              <span className="pill__stack">
                <small>{t.resetIn}</small>
                <b className="pill__num pill__num--reset">{resetLabel}</b>
              </span>
            </p>
          </div>
        )}
        {sync.enabled && <Account sync={sync} t={t} locale={locale} />}
        <button type="button" className="lang" onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')}
          aria-label={lang === 'fr' ? 'EN · Switch to English' : 'FR · Passer en français'}>
          {lang === 'fr' ? 'EN' : 'FR'}
        </button>
      </header>

      <main className="main">
        {route.name === 'calc' ? (
          <CalcPage characters={characters} t={t} />
        ) : route.name === 'banners' ? (
          <BannersPage characters={characters} hasAccount={!!server} t={t} />
        ) : route.name === 'week' && server ? (
          plans.length > 0
            ? <WeekPage plans={plans} weekday={weekday} dayName={dayName} t={t} />
            : <p className="profile__loading" aria-busy={showcase.status === 'loading'}>{showcase.status === 'loading' ? t.loading : t.week.nothing}</p>
        ) : route.name === 'roster' ? (
          <Roster owned={new Set(plans.map((p) => p.character.key))} t={t} />
        ) : route.name === 'profile' ? (
          // No UID needed: any character's profile is readable; the plan part needs the showcase.
          !server || plans.length > 0 || showcase.status !== 'loading'
            ? <ProfilePage charKey={route.key} plan={plans.find((p) => p.character.key === route.key)} t={t}
                tracked={tracked[route.key]} hasUid={!!server}
                onTrack={(next) => setTracked(route.key, next)} />
            : <p className="profile__loading" aria-busy="true">{t.loading}</p>
        ) : !server ? (
          <Onboarding t={t} onUid={setUid} onSample={() => setUid(SAMPLE_UID)} />
        ) : (
          <>
            <div className="banner">
              <span>
                {uid === SAMPLE_UID ? t.sampleBanner : showcase.data?.nickname ? t.showcaseOf(showcase.data.nickname) : `UID ${uid}`}
              </span>
              <span className="banner__uid">UID {uid} · {t.server[server]}</span>
              <button type="button" className="btn-link" onClick={() => setUid(null)}>{t.changeUid}</button>
            </div>
            <ShowcaseStatus t={t} state={showcase} unsupported={unsupported} hasData={plans.length > 0} />
            {plans.length > 0 && (
              <>
                <div className="hello">
                  <h1>{t.greeting(dayName(0))}</h1>
                  <p>{t.summary(farmableCount)} · {t.sortNote}</p>
                  {totalMora > 0 && <p className="hello__mora" title={t.moraHint}>{t.moraTotal(moraLabel)}</p>}
                </div>
                <Priorities characters={plans.map((p) => p.character)} t={t} />
                <h2 className="sr-only-h">{t.yourCharacters}</h2>
                <section className="grid" aria-label={t.yourCharacters} ref={gridRef}>
                  {plans.map((p, i) => (
                    <CharacterCard key={p.character.id} plan={p} rank={i + 1} t={t} dayName={dayName} onAdd={add}
                      customTarget={p.character.id in targets} onTarget={(next) => setTarget(p.character.id, next)} />
                  ))}
                </section>
              </>
            )}
            {plans.length === 0 && showcase.status === 'loading' && (
              <section className="grid" aria-busy="true" aria-label={t.loading}>
                {Array.from({ length: 8 }, (_, i) => <div key={i} className="card card--skeleton" style={{ '--i': i } as React.CSSProperties} />)}
              </section>
            )}
          </>
        )}
      </main>

      <footer className="foot">
        <span>{t.disclaimer}</span>
        <span className="foot__fresh">{t.extra.dataFresh(DATA_VERSION)}</span>
      </footer>
    </div>
  )
}
