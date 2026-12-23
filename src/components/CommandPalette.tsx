import { useEffect, useMemo, useRef, useState } from 'react'
import type { Dict } from '../i18n'
import { entriesOf, fold, RECENT_KEY } from '../lib/explore'
import { ROSTER } from '../lib/gameData'
import { BANNERS_PATH, CALC_PATH, navigate, profilePath, ROSTER_PATH, WEEK_PATH } from '../lib/route'
import { useStored } from '../lib/storage'

type Item = { id: string; label: string; sub?: string; icon?: string; path: string; group: string }

/** Quick search over pages and characters: Ctrl+K or "/" anywhere, like a game's quick menu. */
export function CommandPalette({ t }: { t: Dict }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const [recent] = useStored<string[]>(RECENT_KEY, [])
  const L = t.lang
  const P = t.palette

  const open = () => {
    setQ(''); setSel(0)
    dialog.current?.showModal()
    input.current?.focus()
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) {
        e.preventDefault()
        if (dialog.current?.open) dialog.current.close(); else open()
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  const items = useMemo<Item[]>(() => {
    const pages: Item[] = [
      { id: 'p-today', label: t.nav.today, path: '/', group: P.pages },
      { id: 'p-week', label: t.nav.week, path: WEEK_PATH, group: P.pages },
      { id: 'p-banners', label: t.nav.banners, path: BANNERS_PATH, group: P.pages },
      { id: 'p-calc', label: t.nav.calc, path: CALC_PATH, group: P.pages },
      { id: 'p-roster', label: t.nav.roster, path: ROSTER_PATH, group: P.pages },
    ]
    const char = (group: string) => (c: (typeof ROSTER)[number]): Item => ({
      id: `${group}-${c.key}`, label: c.name[L], sub: `${t.element[c.element]} · ${t.weaponTypes[c.weapon]}`,
      icon: c.iconUrl, path: profilePath(c.key), group,
    })
    const f = fold(q.trim())
    if (!f) return [...entriesOf(recent).map(char(P.recent)), ...pages]
    const hit = (s: string) => fold(s).includes(f)
    return [
      ...pages.filter((p) => hit(p.label)),
      ...ROSTER.filter((c) => hit(c.name[L]) || hit(c.name.en) || hit(t.element[c.element]))
        .sort((a, b) => Number(!fold(a.name[L]).startsWith(f)) - Number(!fold(b.name[L]).startsWith(f)))
        .slice(0, 12).map(char(P.characters)),
    ]
  }, [q, recent, L, t, P])

  const go = (it: Item | undefined) => {
    if (!it) return
    dialog.current?.close()
    navigate(it.path)
  }
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel((i) => Math.min(items.length - 1, i + 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((i) => Math.max(0, i - 1)) }
    else if (e.key === 'Enter') { e.preventDefault(); go(items[sel]) }
  }
  useEffect(() => {
    dialog.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [sel])

  let lastGroup = ''
  return (
    <>
      <button type="button" className="pill palette__open" onClick={open} aria-keyshortcuts="Control+K /" aria-label={P.label}>
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" /><path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        <span className="palette__label">{P.open}</span>
        <kbd>{P.hint}</kbd>
      </button>
      <dialog ref={dialog} className="palette" aria-label={P.label}
        onClick={(e) => { if (e.target === dialog.current) dialog.current.close() }}>
        <div className="palette__box">
          <input ref={input} className="palette__input" type="search" value={q} placeholder={P.placeholder}
            role="combobox" aria-expanded="true" aria-controls="palette-list" aria-activedescendant={items[sel]?.id}
            onChange={(e) => { setQ(e.target.value); setSel(0) }} onKeyDown={onKeyDown} />
          <ul id="palette-list" role="listbox" className="palette__list">
            {items.length === 0 && <li className="palette__none">{P.none}</li>}
            {items.map((it, i) => {
              const head = it.group !== lastGroup ? it.group : null
              lastGroup = it.group
              return (
                <li key={it.id} role="presentation">
                  {head && <p className="palette__group" aria-hidden="true">{head}</p>}
                  <div id={it.id} role="option" aria-selected={i === sel} className="palette__item"
                    onPointerMove={() => setSel(i)} onClick={() => go(it)}>
                    {it.icon ? <img src={it.icon} alt="" width={36} height={36} /> : <span className="palette__dot" aria-hidden="true" />}
                    <span><b>{it.label}</b>{it.sub && <small>{it.sub}</small>}</span>
                  </div>
                </li>
              )
            })}
          </ul>
          <p className="palette__keys">{P.keys}</p>
        </div>
      </dialog>
    </>
  )
}
