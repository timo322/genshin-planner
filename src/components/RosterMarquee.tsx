import type { CSSProperties } from 'react'
import type { Dict } from '../i18n'
import type { RosterEntry } from '../lib/gameData'
import { onLinkClick, profilePath } from '../lib/route'

const ROWS = 4
/** A row shorter than this is repeated so its loop is wider than any screen. */
const MIN_PER_ROW = 10
/** Seconds per card: the same scroll speed whatever the row length. Rows start offset so they never line up. */
const SECONDS_PER_CARD = 3.2

/**
 * The roster as four auto-scrolling rows, every other one going the other
 * way. Each row is drawn twice and slides by half its width, so the loop has
 * no seam. Hover or keyboard focus pauses a row; reduced motion stops them
 * and lets each row scroll by hand. Only the first copy is in the
 * accessibility tree and the tab order.
 */
export function RosterMarquee({ list, owned, t }: { list: RosterEntry[]; owned: Set<string>; t: Dict }) {
  const rows = Math.min(ROWS, list.length)
  const lines: RosterEntry[][] = Array.from({ length: rows }, () => [])
  list.forEach((c, i) => lines[i % rows].push(c))

  return (
    <div className="marquee" style={{ '--rows': rows } as CSSProperties}>
      {lines.map((line, r) => {
        const reps = Math.max(1, Math.ceil(MIN_PER_ROW / line.length))
        const loop = Array.from({ length: reps }, () => line).flat()
        return (
          <div key={r} className={`marquee__row${r % 2 ? ' marquee__row--rev' : ''}`}>
            <ul className="marquee__track" style={{ '--dur': `${loop.length * SECONDS_PER_CARD}s`, '--delay': `${-r * 5.3}s` } as CSSProperties}>
              {[0, 1].map((copy) => loop.map((c, i) => {
                const hidden = copy === 1 || i >= line.length
                return (
                  <li key={`${copy}-${i}`} aria-hidden={hidden || undefined}>
                    <a className={`mcard el-${c.element} r${c.rarity}`} href={profilePath(c.key)} onClick={onLinkClick}
                      tabIndex={hidden ? -1 : undefined} draggable={false}>
                      <span className="mcard__art"><img src={c.iconUrl} alt="" width={256} height={256} loading="lazy" decoding="async" draggable={false} /></span>
                      <span className="mcard__text">
                        <b>{c.name[t.lang]}</b>
                        <small>{t.element[c.element]} · {t.weaponTypes[c.weapon]}</small>
                        <small className="mcard__stars">{'★'.repeat(c.rarity)}</small>
                      </span>
                      {owned.has(c.key) && <span className="rtile__own">{t.roster.owned}</span>}
                    </a>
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
