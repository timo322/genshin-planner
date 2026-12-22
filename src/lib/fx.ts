// Pointer and scroll effects. All of it is decoration on top of a working UI:
// pointer effects run only with a fine hover-capable pointer, and nothing runs
// when the system asks for reduced motion.

const fine = () => matchMedia('(hover: hover) and (pointer: fine)').matches
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

const MAGNET_PULL = 0.3 // share of the pointer offset the button follows
const MAGNET_MAX = 6 // px: small enough that the click still lands
const TILT_X = 7 // deg, portrait up/down
const TILT_Y = 9 // deg, portrait left/right

/**
 * One delegated listener for the whole page:
 * - cards: a spotlight under the cursor (--mx, --my) and a portrait tilt (--rx, --ry);
 * - [data-magnetic] buttons drift toward the cursor (--tx, --ty).
 */
export function installPointerFx(): () => void {
  if (!fine() || calm()) return () => {}
  let card: HTMLElement | null = null
  let magnet: HTMLElement | null = null
  let frame = 0
  let last: PointerEvent | null = null

  const reset = (el: HTMLElement | null, props: string[]) => {
    if (el) for (const p of props) el.style.removeProperty(p)
  }

  const apply = () => {
    frame = 0
    const e = last
    if (!e) return
    const target = e.target instanceof Element ? e.target : null

    const c = target?.closest<HTMLElement>('.card, .tcg') ?? null
    if (c !== card) { reset(card, ['--rx', '--ry']); card = c }
    if (c) {
      const r = c.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width
      const y = (e.clientY - r.top) / r.height
      c.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`)
      c.style.setProperty('--my', `${(y * 100).toFixed(1)}%`)
      c.style.setProperty('--rx', `${((0.5 - y) * TILT_X).toFixed(2)}deg`)
      c.style.setProperty('--ry', `${((x - 0.5) * TILT_Y).toFixed(2)}deg`)
    }

    const m = target?.closest<HTMLElement>('[data-magnetic]') ?? null
    if (m !== magnet) { reset(magnet, ['--tx', '--ty']); magnet = m }
    if (m && !(m as HTMLButtonElement).disabled) {
      const r = m.getBoundingClientRect()
      const clamp = (v: number) => Math.max(-MAGNET_MAX, Math.min(MAGNET_MAX, v * MAGNET_PULL))
      m.style.setProperty('--tx', `${clamp(e.clientX - (r.left + r.width / 2)).toFixed(1)}px`)
      m.style.setProperty('--ty', `${clamp(e.clientY - (r.top + r.height / 2)).toFixed(1)}px`)
    }
  }

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    last = e
    frame ||= requestAnimationFrame(apply)
  }
  const onLeave = () => {
    reset(card, ['--rx', '--ry']); reset(magnet, ['--tx', '--ty'])
    card = magnet = null
  }

  document.addEventListener('pointermove', onMove, { passive: true })
  document.documentElement.addEventListener('pointerleave', onLeave)
  return () => {
    cancelAnimationFrame(frame)
    document.removeEventListener('pointermove', onMove)
    document.documentElement.removeEventListener('pointerleave', onLeave)
    onLeave()
  }
}

/**
 * Scroll reveal: cards fade and rise as they enter the viewport, once. Cards
 * already on screen at load come in staggered, in reading order.
 */
export function installReveal(root: HTMLElement, selector: string): () => void {
  const show = (el: Element, delay = 0) => {
    (el as HTMLElement).style.setProperty('--reveal-delay', `${delay}ms`)
    el.setAttribute('data-in', '')
  }
  if (calm() || !('IntersectionObserver' in window)) {
    root.querySelectorAll(selector).forEach((el) => show(el))
    return () => {}
  }
  const io = new IntersectionObserver((entries) => {
    let k = 0
    for (const e of entries) {
      if (!e.isIntersecting) continue
      show(e.target, Math.min(k++, 8) * 45)
      io.unobserve(e.target)
    }
  }, { rootMargin: '0px 0px -8% 0px' })
  const watch = () => root.querySelectorAll(`${selector}:not([data-in])`).forEach((el) => io.observe(el))
  watch()
  // Cards come and go with the showcase: watch new ones too.
  const mo = new MutationObserver(watch)
  mo.observe(root, { childList: true, subtree: true })
  return () => { io.disconnect(); mo.disconnect() }
}

/**
 * Sticky header state: data-scrolled once the page moves, and on narrow
 * screens data-hidden while scrolling down (it comes back on the way up).
 */
export function installStickyHeader(header: HTMLElement): () => void {
  let lastY = window.scrollY
  let frame = 0
  const narrow = matchMedia('(max-width: 640px)')
  const update = () => {
    frame = 0
    const y = window.scrollY
    header.toggleAttribute('data-scrolled', y > 4)
    // Hide only past the header itself and when scrolling down by a clear step.
    if (narrow.matches && y > header.offsetHeight && y - lastY > 6) header.setAttribute('data-hidden', '')
    else if (y < lastY - 6 || y <= header.offsetHeight) header.removeAttribute('data-hidden')
    if (Math.abs(y - lastY) > 6) lastY = y
  }
  const onScroll = () => { frame ||= requestAnimationFrame(update) }
  // A focused control inside must stay on screen (keyboard users).
  const onFocus = () => header.removeAttribute('data-hidden')
  window.addEventListener('scroll', onScroll, { passive: true })
  header.addEventListener('focusin', onFocus)
  update()
  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('scroll', onScroll)
    header.removeEventListener('focusin', onFocus)
  }
}
