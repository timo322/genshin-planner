import { useState } from 'react'
import type { Dict } from '../i18n'
import { iconUrl, material } from '../lib/gameData'
import type { AscensionLine } from '../plan'

type Props = { line: AscensionLine; t: Dict; onSet: (owned: number) => void }

/**
 * One ascension material: icon, name, and an editable stock count. Counts run
 * into the dozens (local specialties), so the stock is typed, not stepped.
 */
export function MaterialRow({ line, t, onSet }: Props) {
  const info = material(line.id)
  const name = info?.name[t.lang] ?? String(line.id)
  const [draft, setDraft] = useState<string | null>(null)
  const ok = line.owned >= line.need

  const commit = () => {
    if (draft === null) return
    const n = Math.max(0, Math.min(9999, Math.floor(Number(draft))))
    setDraft(null)
    if (Number.isFinite(n) && n !== line.owned) onSet(n)
  }

  return (
    <li className={`mat${ok ? ' mat--ok' : ''} r${info?.rarity ?? 1}`}>
      {info && <img className="mat__icon" src={iconUrl(info.icon)} alt="" width={32} height={32} loading="lazy" decoding="async" />}
      <span className="mat__name">{name}</span>
      <span className="mat__count">
        <input
          type="number" inputMode="numeric" min={0} max={9999}
          value={draft ?? String(line.owned)}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => setDraft(e.currentTarget.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur()
            if (e.key === 'Escape') { setDraft(null); e.currentTarget.blur() }
          }}
          aria-label={t.inStock(name)}
        />
        <span>/{line.need}</span>
      </span>
    </li>
  )
}
