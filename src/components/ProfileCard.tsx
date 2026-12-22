import { useEffect, useRef, useState, type ComponentProps } from 'react'
import { RarityCard } from './RarityCard'

type Props = ComponentProps<typeof RarityCard>

/** Canvas margin around the card, so particles and the tilted edge are not clipped. */
const MARGIN = { x: 0.1, y: 0.1 }

/** WebGL 2 is there and the user has not asked for less motion. */
function canUse3D(): boolean {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false }
}

/**
 * The profile card: the DOM RarityCard renders first and stays as the
 * accessible text, the reduced-motion and the no-WebGL version. When the
 * Three.js card (own chunk, loaded here only) is ready, it fades in on top.
 */
export function ProfileCard(props: Props) {
  const { name, title, element, rarity, splashUrl, t } = props
  const box = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)

  useEffect(() => {
    const host = box.current
    if (!host || !canUse3D()) return
    // One canvas per run: two renderers on one canvas would share (and break) its context.
    const canvas = document.createElement('canvas')
    canvas.className = 'card3d__gl'
    canvas.setAttribute('aria-hidden', 'true')
    host.append(canvas)
    let gone = false
    let handle: { dispose: () => void } | undefined
    const elementColor = getComputedStyle(host).getPropertyValue('--el').trim() || '#c3a6ea'
    import('../lib/card3d')
      .then((m) => m.createCard3D({
        canvas, elementColor, element, rarity, splashUrl, name, title,
        elementLabel: t.element[element], margin: MARGIN,
      }))
      .then((h) => { if (gone) h.dispose(); else { handle = h; setOn(true) } })
      .catch(() => { /* keep the DOM card */ })
    return () => { gone = true; handle?.dispose(); canvas.remove(); setOn(false) }
  }, [name, title, element, rarity, splashUrl, t])

  return (
    <div ref={box} className={`card3d el-${element}`} data-3d={on ? 'on' : 'off'}
      style={{ '--mx': MARGIN.x, '--my': MARGIN.y } as React.CSSProperties}>
      <RarityCard {...props} />
    </div>
  )
}
