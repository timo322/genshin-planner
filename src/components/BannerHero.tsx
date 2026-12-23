import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Dict } from '../i18n'
import type { Element } from '../lib/gameData'
import { onLinkClick, profilePath } from '../lib/route'

export type Slide = {
  id: string
  name: string
  /** Character the art shows: the featured one, or a weapon's owner. */
  artKey: string
  art: string
  blur: string
  element: Element
  kicker: string
  /** Weapon banners: the weapon icon floats in front of its owner. */
  weaponIcon?: string
  verdict?: { v: 'pull' | 'maybe' | 'skip'; label: string; text: string }
}

const SLIDE_MS = 9000

/**
 * Streaming-style billboard: the featured 5★ fill the screen in turn, with a
 * slow zoom, segment timers, and a 3D parallax that follows the pointer.
 */
export function BannerHero({ slides, t, onOdds }: { slides: Slide[]; t: Dict; onOdds: () => void }) {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hover, setHover] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const running = slides.length > 1 && !paused && !hover && !reduce

  useEffect(() => {
    if (!running) return
    const id = setTimeout(() => setI((n) => (n + 1) % slides.length), SLIDE_MS)
    return () => clearTimeout(id)
  }, [i, running, slides.length])

  // Pointer parallax: tilt the stage a few degrees toward the pointer.
  useEffect(() => {
    const el = box.current
    if (!el || reduce || !matchMedia('(pointer: fine)').matches) return
    let raf = 0
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => { el.style.setProperty('--px', x.toFixed(3)); el.style.setProperty('--py', y.toFixed(3)) })
    }
    const leave = () => { el.style.setProperty('--px', '0'); el.style.setProperty('--py', '0') }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); cancelAnimationFrame(raf) }
  }, [reduce])

  if (slides.length === 0) return null
  const s = slides[Math.min(i, slides.length - 1)]
  return (
    <div ref={box} className={`bhero el-${s.element}`} aria-roledescription="carousel" aria-label={t.banners.hero.eyebrow}
      onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}
      onFocus={() => setHover(true)} onBlur={() => setHover(false)}>
      <div className="bhero__stage" aria-hidden="true">
        {/* Only the slide on screen and the next one are mounted: two big images at most. */}
        {slides.map((x, n) => (n === i || n === (i + 1) % slides.length) && (
          <div key={x.id} className="bhero__layer" data-on={n === i || undefined}>
            <BlurBackdrop src={x.blur} />
            <HeroArt src={x.art} />
            {x.weaponIcon && <img className="bhero__weapon" src={x.weaponIcon} alt="" decoding="async" />}
          </div>
        ))}
        <div className="bhero__shade" />
      </div>

      <div className="bhero__copy" key={s.id} aria-live={running ? 'off' : 'polite'}>
        <p className="bhero__eyebrow"><span className="bhero__mark" aria-hidden="true" />{t.banners.hero.eyebrow} · {s.kicker}</p>
        <h2 className="bhero__name">{s.name}</h2>
        {s.verdict && (
          <p className="bhero__advice"><span className="verdict" data-v={s.verdict.v}>{s.verdict.label}</span> {s.verdict.text}</p>
        )}
        <div className="bhero__cta">
          <a className="bhero__play" href={profilePath(s.artKey)} onClick={onLinkClick}>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor" /></svg>
            {t.banners.hero.profile}
          </a>
          <button type="button" className="bhero__more" onClick={onOdds}>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M12 11v6M12 7.5v.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
            {t.banners.hero.odds}
          </button>
        </div>
      </div>

      {slides.length > 1 && (
        <div className="bhero__dots">
          {slides.map((x, n) => (
            <button key={x.id} type="button" className="bhero__dot" aria-label={t.banners.hero.slide(x.name)} aria-current={n === i || undefined}
              onClick={() => setI(n)}>
              <i style={{ animationDuration: `${SLIDE_MS}ms`, animationPlayState: running ? 'running' : 'paused' } as CSSProperties} key={n === i ? `on-${i}` : 'off'} />
            </button>
          ))}
          <button type="button" className="bhero__pause" onClick={() => setPaused((p) => !p)} aria-label={paused ? t.banners.hero.play : t.banners.hero.pause}>
            {paused
              ? <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor" /></svg>
              : <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" /></svg>}
          </button>
        </div>
      )}
    </div>
  )
}

/** The splash fades in once decoded, so a half-loaded image never shows. */
function HeroArt({ src }: { src: string }) {
  const [ready, setReady] = useState(false)
  return (
    <img className="bhero__art" src={src} alt="" decoding="async" data-ready={ready || undefined}
      ref={(el) => { if (el?.complete && el.naturalWidth) setReady(true) }}
      onLoad={() => setReady(true)} />
  )
}

/**
 * Far plane: the thumbnail drawn once into a 24x36 canvas, then stretched.
 * The browser's smooth upscaling reads as a heavy blur at no per-frame cost
 * (a CSS blur on a full-screen layer halved the frame rate).
 */
function BlurBackdrop({ src }: { src: string }) {
  return (
    <canvas className="bhero__blur" width={24} height={36} ref={(c) => {
      if (!c || c.dataset.src === src) return
      c.dataset.src = src
      const img = new Image()
      img.onload = () => {
        const ctx = c.getContext('2d')
        if (!ctx) return
        ctx.filter = 'saturate(1.4) brightness(.55)'
        ctx.drawImage(img, 0, 0, c.width, c.height)
      }
      img.src = src
    }} />
  )
}
