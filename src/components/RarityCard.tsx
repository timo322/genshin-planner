import { useState } from 'react'
import type { Dict } from '../i18n'
import type { Element } from '../lib/game'

type Props = {
  name: string
  title?: string
  element: Element
  rarity: 4 | 5
  splashUrl: string
  /** Small Enka portrait shown while the splash art (0.7-2 MB) loads, or if it fails. */
  iconUrl: string
  t: Dict
}

/**
 * Portrait collector card: the wish splash art fills the card, inside a frame
 * whose metal, light and ornament grow with rarity (4 violet, 5 gold).
 */
export function RarityCard({ name, title, element, rarity, splashUrl, iconUrl, t }: Props) {
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')
  return (
    <figure className={`tcg tcg--r${rarity} el-${element}`} data-art={state}>
      <div className="tcg__frame">
        <div className="tcg__art">
          <img className="tcg__ph" src={iconUrl} alt="" width={256} height={256} decoding="async" />
          {state !== 'failed' && (
            <img className="tcg__splash" src={splashUrl} crossOrigin="anonymous" alt={t.profile.artAlt(name)} width={2048} height={1024}
              decoding="async" fetchPriority="high"
              onLoad={() => setState('ready')} onError={() => setState('failed')} />
          )}
        </div>
        <span className="tcg__foil" aria-hidden="true" />
        {(['tl', 'tr', 'bl', 'br'] as const).map((c) => <Corner key={c} pos={c} rich={rarity === 5} />)}
        <div className="tcg__top">
          <span className="tcg__el"><i aria-hidden="true" />{t.element[element]}</span>
          <span className="tcg__stars" role="img" aria-label={t.profile.stars(rarity)}>{'★'.repeat(rarity)}</span>
        </div>
        <figcaption className="tcg__plate">
          <span className="tcg__rule" aria-hidden="true"><i /></span>
          <b>{name}</b>
          {title && <small>{title}</small>}
        </figcaption>
      </div>
    </figure>
  )
}

/** Corner ornament: a bracket and a gem; 5 stars add a second line and a spur. */
function Corner({ pos, rich }: { pos: 'tl' | 'tr' | 'bl' | 'br'; rich: boolean }) {
  return (
    <svg className={`tcg__corner tcg__corner--${pos}`} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M3 30V9a6 6 0 0 1 6-6h21" />
      {rich && <path d="M9 26V13a4 4 0 0 1 4-4h13" className="thin" />}
      {rich && <path d="M3 38v4M38 3h4" className="thin" />}
      <path d="M34 0.5l2.5 2.5-2.5 2.5-2.5-2.5zM3 31.5l2.5 2.5-2.5 2.5-2.5-2.5z" className="gem" />
    </svg>
  )
}
