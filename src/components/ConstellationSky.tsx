import { useEffect, useRef, useState } from 'react'
import type { SkyHandle, SkyStar } from '../lib/constellationSky'
import { canUse3D } from '../lib/webgl'

type Props = {
  seed: string
  stars: SkyStar[]
  active: number | null
  onPick: (index: number) => void
  onHover: (index: number | null) => void
}

/**
 * The 3D sky above the constellation list. Loads Three.js only when the
 * section comes near the viewport; renders nothing without WebGL 2 or with
 * reduced motion (the list carries all the content).
 */
export function ConstellationSky({ seed, stars, active, onPick, onHover }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const sky = useRef<SkyHandle | null>(null)
  const [ok] = useState(canUse3D)
  const [on, setOn] = useState(false)
  // Latest callbacks without restarting the scene when the parent re-renders.
  const cb = useRef({ onPick, onHover })
  useEffect(() => { cb.current = { onPick, onHover } })

  useEffect(() => {
    const host = box.current
    if (!ok || !host) return
    let gone = false
    const canvas = document.createElement('canvas')
    canvas.className = 'sky__gl'
    canvas.setAttribute('aria-hidden', 'true')
    host.append(canvas)
    const start = () => {
      import('../lib/constellationSky')
        .then((m) => m.createSky({
          canvas, seed, stars,
          elementColor: getComputedStyle(host).getPropertyValue('--el').trim() || '#c3a6ea',
          onPick: (i) => cb.current.onPick(i),
          onHover: (i) => cb.current.onHover(i),
        }))
        .then((h) => { if (gone) h.dispose(); else { sky.current = h; setOn(true) } })
        .catch(() => { /* the list is enough */ })
    }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); start() } }, { rootMargin: '300px 0px' })
    io.observe(host)
    return () => { gone = true; io.disconnect(); sky.current?.dispose(); sky.current = null; canvas.remove(); setOn(false) }
  }, [ok, seed, stars])

  useEffect(() => { sky.current?.setActive(active) }, [active, on])

  if (!ok) return null
  return <div ref={box} className="sky" data-on={on ? '' : undefined} />
}
