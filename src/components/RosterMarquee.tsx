import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import type { Dict } from '../i18n'
import type { RosterEntry } from '../lib/gameData'
import { onLinkClick, profilePath } from '../lib/route'

const ROWS = 4
/** Seconds per card: the same scroll speed whatever the row length. Rows start offset so they never line up. */
const SECONDS_PER_CARD = 3.2

/**
 * The roster as four auto-scrolling rows of slanted select-screen cards
 * (the profile card's art, metal and plate, without the 3D), every other one going the other
 * way. Each row is drawn twice and slides by half its width, so the loop has
 * no seam. Hover or keyboard focus pauses a row; reduced motion stops them
 * and lets each row scroll by hand. Only the first copy is in the
 * accessibility tree and the tab order.
 *
 * A row only scrolls when it holds more distinct cards than fit across the
 * screen, so no card ever shows twice at once: a short list uses fewer rows,
 * and one too short to fill even one row is shown still, centred.
 */
export function RosterMarquee({ list, owned, t }: { list: RosterEntry[]; owned: Set<string>; t: Dict }) {
  const box = useRef<HTMLDivElement>(null)
  // Cards that fit across the screen, measured from a rendered card; a
  // rough guess until then (cards are ~0.73 of a row height wide).
  const [fit, setFit] = useState(() => Math.ceil(innerWidth / 140))
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => {
      const card = el.querySelector<HTMLElement>('.fcard')
      if (!card) return
      const cs = getComputedStyle(card)
      const w = card.offsetWidth + parseFloat(cs.marginLeft) + parseFloat(cs.marginRight)
      if (w > 0) setFit(Math.ceil(el.clientWidth / w))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Each scrolling row needs at least one card more than the screen holds.
  const rows = Math.min(ROWS, Math.floor(list.length / (fit + 1)))
  if (rows < 1) {
    return (
      <div ref={box} className="marquee marquee--still" style={{ '--rows': ROWS } as CSSProperties}>
        <ul className="marquee__grid">
          {list.map((c) => <li key={c.key}><SelectCard c={c} owned={owned.has(c.key)} t={t} /></li>)}
        </ul>
      </div>
    )
  }
  const lines: RosterEntry[][] = Array.from({ length: rows }, () => [])
  list.forEach((c, i) => lines[i % rows].push(c))

  return (
    <div ref={box} className="marquee" style={{ '--rows': ROWS } as CSSProperties}>
      {lines.map((line, r) => {
        return (
          <div key={r} className={`marquee__row${r % 2 ? ' marquee__row--rev' : ''}`}>
            <ul className="marquee__track" style={{ '--dur': `${line.length * SECONDS_PER_CARD}s`, '--delay': `${-r * 5.3}s` } as CSSProperties}>
              {[0, 1].map((copy) => line.map((c, i) => {
                const hidden = copy === 1
                return (
                  <li key={`${copy}-${i}`} aria-hidden={hidden || undefined}>
                    <SelectCard c={c} owned={owned.has(c.key)} t={t} hidden={hidden} />
                  </li>
                )
              }))}
            </ul>
          </div>
        )
      })}
    </div>
  )
}

/** One slanted select-screen card. `hidden`: a loop copy, out of the tab order. `detail`: a line under the name. */
export function SelectCard({ c, owned, t, hidden = false, detail }: { c: RosterEntry; owned: boolean; t: Dict; hidden?: boolean; detail?: string }) {
  return (
    <a className={`fcard fcard--r${c.rarity} el-${c.element}`} href={profilePath(c.key)} onClick={onLinkClick}
      tabIndex={hidden ? -1 : undefined} draggable={false}>
      <span className="fcard__frame" data-vt-source>
        <span className="fcard__face">
          <img className="fcard__art" src={c.thumbUrl} alt="" width={320} height={480}
            loading="lazy" decoding="async" draggable={false}
            // A character newer than the thumbnails (npm run thumbs) falls back to its icon.
            onError={(e) => { if (e.currentTarget.src !== c.iconUrl) { e.currentTarget.src = c.iconUrl; e.currentTarget.dataset.fallback = '' } }} />
          <span className="fcard__el" title={t.element[c.element]}><i aria-hidden="true" /></span>
          <span className="fcard__plate">
            <b>{c.name[t.lang]}</b>
            <small aria-label={t.profile.stars(c.rarity)}>{'★'.repeat(c.rarity)}</small>
            {detail && <em className="fcard__detail">{detail}</em>}
          </span>
        </span>
      </span>
      {owned && <span className="rtile__own">{t.roster.owned}</span>}
    </a>
  )
}
