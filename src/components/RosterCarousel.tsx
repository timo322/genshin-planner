import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent } from 'react'
import type { Dict } from '../i18n'
import type { RosterEntry } from '../lib/gameData'
import { navigate, onLinkClick, profilePath } from '../lib/route'

/** Degrees between two cards on the wheel, and how many cards each side are drawn. */
const STEP = 18
const SIDE = 6
/** Pixels of drag that move the wheel by one card. */
const DRAG_PX = 120

/**
 * The roster as a 3D wheel: the list is a ring of cards seen from inside a
 * cylinder (CSS 3D, no WebGL). Drag, the wheel, arrow keys or a click on a
 * side card turn it; the centre card opens the profile. Only the cards near
 * the front are rendered, so the whole roster costs the same as ~13 tiles.
 */
export function RosterCarousel({ list, owned, t }: { list: RosterEntry[]; owned: Set<string>; t: Dict }) {
  const n = list.length
  const [pos, setPos] = useState(0)
  // The parent remounts the wheel (key) when filters or sort change, so it starts at the first card.
  const anim = useRef({ dragged: false, pos: 0, target: 0, vel: 0, raf: 0, drag: null as null | { x: number; start: number; moved: boolean; lastX: number; lastT: number; v: number } })
  const reduced = useRef(matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => () => cancelAnimationFrame(anim.current.raf), [])

  const clampPos = (p: number) => Math.max(0, Math.min(n - 1, p))

  /** Spring the wheel toward target; snaps straight there with reduced motion. */
  function animateTo(target: number) {
    const a = anim.current
    a.target = clampPos(Math.round(target))
    cancelAnimationFrame(a.raf)
    if (reduced.current) { a.pos = a.target; setPos(a.pos); return }
    let last = -1
    const tick = (now: number) => {
      const dt = last < 0 ? 1 / 60 : Math.min(0.05, (now - last) / 1000)
      last = now
      a.vel += ((a.target - a.pos) * 120 - a.vel * 20) * dt
      a.pos += a.vel * dt
      if (Math.abs(a.target - a.pos) < 0.002 && Math.abs(a.vel) < 0.01) { a.vel = 0; a.pos = a.target; setPos(a.pos); return }
      setPos(a.pos)
      a.raf = requestAnimationFrame(tick)
    }
    a.raf = requestAnimationFrame(tick)
  }

  const centre = Math.round(pos)
  const current = list[clampPos(centre)]

  function onPointerDown(e: RPointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return
    cancelAnimationFrame(anim.current.raf)
    anim.current.dragged = false
    anim.current.drag = { x: e.clientX, start: pos, moved: false, lastX: e.clientX, lastT: performance.now(), v: 0 }
  }
  function onPointerMove(e: RPointerEvent<HTMLDivElement>) {
    const d = anim.current.drag
    if (!d) return
    const dx = e.clientX - d.x
    if (!d.moved && Math.abs(dx) > 6) { d.moved = true; e.currentTarget.setPointerCapture(e.pointerId) }
    if (!d.moved) return
    const now = performance.now()
    d.v = (e.clientX - d.lastX) / Math.max(1, now - d.lastT) // px per ms
    d.lastX = e.clientX; d.lastT = now
    // Past either end the wheel resists instead of stopping dead.
    const raw = d.start - dx / DRAG_PX
    anim.current.pos = raw < 0 ? raw / 3 : raw > n - 1 ? n - 1 + (raw - n + 1) / 3 : raw
    setPos(anim.current.pos)
  }
  function onPointerUp() {
    const d = anim.current.drag
    anim.current.drag = null
    if (!d?.moved) return
    anim.current.dragged = true // the click that ends a drag must not open a card
    // A flick carries on a few cards, then settles on the nearest one.
    anim.current.vel = 0
    animateTo(pos - (d.v * 260) / DRAG_PX)
  }
  function onWheel(e: React.WheelEvent) {
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0
    if (!delta) return
    animateTo(anim.current.target + Math.sign(delta) * Math.max(1, Math.round(Math.abs(delta) / 80)))
  }
  function onKey(e: KeyboardEvent) {
    const go: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, PageDown: 5, PageUp: -5, Home: -n, End: n }
    if (e.key in go) { e.preventDefault(); animateTo(anim.current.target + go[e.key]) }
    else if (e.key === 'Enter' && current) navigate(profilePath(current.key))
  }

  const items: { c: RosterEntry; i: number }[] = []
  for (let i = Math.max(0, centre - SIDE); i <= Math.min(n - 1, centre + SIDE); i++) items.push({ c: list[i], i })

  return (
    <div className="wheel">
      <div className="wheel__stage" tabIndex={0} role="listbox" aria-roledescription={t.roster.carousel}
        aria-label={t.roster.carouselHelp} aria-activedescendant={current ? `wheel-${current.key}` : undefined}
        onKeyDown={onKey} onWheel={onWheel}
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
        <ul className="wheel__ring">
          {items.map(({ c, i }) => {
            const off = i - pos
            const angle = off * STEP
            const far = Math.min(1, Math.abs(off) / SIDE)
            return (
              <li key={c.key} id={`wheel-${c.key}`} role="option" aria-selected={i === centre}
                className={`wcard el-${c.element} r${c.rarity}`}
                style={{
                  transform: `rotateY(${angle}deg) translateZ(var(--wheel-r))`,
                  opacity: Math.abs(angle) > 96 ? 0 : 1 - far * 0.55,
                  zIndex: 100 - Math.round(Math.abs(off) * 10),
                  '--lit': Math.max(0, 1 - Math.abs(off)),
                } as React.CSSProperties}
                onClick={() => {
                  if (anim.current.dragged) return
                  if (i === centre) navigate(profilePath(c.key)); else animateTo(i)
                }}>
                <span className="wcard__art"><img src={c.iconUrl} alt="" width={256} height={256} decoding="async" draggable={false} /></span>
                <b>{c.name[t.lang]}</b>
                <small>{'★'.repeat(c.rarity)}</small>
                {owned.has(c.key) && <span className="rtile__own">{t.roster.owned}</span>}
              </li>
            )
          })}
        </ul>
      </div>
      {current && (
        <div className="wheel__info" aria-live="polite">
          <p className="wheel__meta">{t.element[current.element]} · {t.weaponTypes[current.weapon]} · {t.roster.version(current.version)}</p>
          <a className="wheel__open" href={profilePath(current.key)} onClick={onLinkClick}>
            {t.roster.open(current.name[t.lang])}
          </a>
          <p className="wheel__pos">{clampPos(centre) + 1} / {n}</p>
        </div>
      )}
    </div>
  )
}
