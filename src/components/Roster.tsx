import { useDeferredValue, useEffect, useState } from 'react'
import type { Dict } from '../i18n'
import type { Element } from '../lib/game'
import { ROSTER, type WeaponType } from '../lib/gameData'
import { onLinkClick, profilePath } from '../lib/route'
import { useStored } from '../lib/storage'
import { RosterCarousel } from './RosterCarousel'

const ELEMENTS: Element[] = ['pyro', 'hydro', 'anemo', 'electro', 'dendro', 'cryo', 'geo']
const WEAPONS: WeaponType[] = ['sword', 'claymore', 'polearm', 'bow', 'catalyst']
/** Search ignores case and accents ("eula" finds Eula, "nahida" Nahida). */
const fold = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

/** Every character of the game, so players can read about the ones they don't own. */
export function Roster({ owned, t }: { owned: Set<string>; t: Dict }) {
  const [query, setQuery] = useState('')
  const [element, setElement] = useState<Element | null>(null)
  const [weapon, setWeapon] = useState<WeaponType | null>(null)
  const [rarity, setRarity] = useState<4 | 5 | null>(null)
  const [newest, setNewest] = useState(true)
  const [view, setView] = useStored<'grid' | 'wheel'>('gp.rosterView', 'grid')
  const q = fold(useDeferredValue(query).trim())

  useEffect(() => {
    const before = document.title
    document.title = `${t.roster.title} · ${t.appName}`
    return () => { document.title = before }
  }, [t])

  const list = (newest ? [...ROSTER].reverse() : ROSTER).filter((c) =>
    (!element || c.element === element) && (!weapon || c.weapon === weapon) && (!rarity || c.rarity === rarity) &&
    (!q || fold(c.name.fr).includes(q) || fold(c.name.en).includes(q)))

  return (
    <section className="roster">
      <div className="roster__head">
        <h1>{t.roster.title}</h1>
        <p>{t.roster.lead(ROSTER.length)}</p>
      </div>
      <div className="roster__filters">
        <label className="roster__search">
          <span className="sr-only-h">{t.roster.search}</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.roster.search} />
        </label>
        <Chips label={t.roster.element} value={element} onChange={setElement}
          options={ELEMENTS.map((e) => [e, t.element[e], `el-${e}`])} />
        <Chips label={t.roster.weapon} value={weapon} onChange={setWeapon}
          options={WEAPONS.map((w) => [w, t.weaponTypes[w]])} />
        <Chips label={t.roster.rarity} value={rarity} onChange={setRarity}
          options={[[5, '5★'], [4, '4★']]} />
        <div className="roster__chips" role="group" aria-label={t.roster.order}>
          <button type="button" className="fchip" aria-pressed={newest} onClick={() => setNewest(true)}>{t.roster.newest}</button>
          <button type="button" className="fchip" aria-pressed={!newest} onClick={() => setNewest(false)}>{t.roster.oldest}</button>
        </div>
        <div className="roster__chips" role="group" aria-label={t.roster.view}>
          <button type="button" className="fchip" aria-pressed={view === 'grid'} onClick={() => setView('grid')}>{t.roster.grid}</button>
          <button type="button" className="fchip" aria-pressed={view === 'wheel'} onClick={() => setView('wheel')}>{t.roster.wheel}</button>
        </div>
      </div>
      <p className="roster__count" aria-live="polite">{t.roster.count(list.length)}</p>
      {list.length === 0 ? <p className="roster__empty">{t.roster.none}</p> : view === 'wheel' ? (
        <RosterCarousel key={`${element}|${weapon}|${rarity}|${newest}|${q}`} list={list} owned={owned} t={t} />
      ) : (
        <ul className="roster__grid">
          {list.map((c) => {
            const name = c.name[t.lang]
            return (
              <li key={c.key}>
                <a className={`rtile el-${c.element} r${c.rarity}`} href={profilePath(c.key)} onClick={onLinkClick}>
                  <img src={c.iconUrl} alt="" width={96} height={96} loading="lazy" decoding="async" />
                  <b>{name}</b>
                  <small>{t.element[c.element]} · {t.weaponTypes[c.weapon]}</small>
                  <small className="rtile__ver">{t.roster.version(c.version)}</small>
                  {owned.has(c.key) && <span className="rtile__own">{t.roster.owned}</span>}
                </a>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

function Chips<V extends string | number>({ label, value, onChange, options }: {
  label: string; value: V | null; onChange: (v: V | null) => void; options: [V, string, string?][]
}) {
  return (
    <div className="roster__chips" role="group" aria-label={label}>
      {options.map(([v, text, cls]) => (
        <button key={v} type="button" className={`fchip${cls ? ` ${cls}` : ''}`} aria-pressed={value === v}
          onClick={() => onChange(value === v ? null : v)}>{text}</button>
      ))}
    </div>
  )
}
