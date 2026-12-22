import { useState } from 'react'
import type { Dict } from '../i18n'
import { itemIconUrl, material } from '../lib/gameData'
import type { MaterialLine } from '../plan'

type Props = { line: MaterialLine; t: Dict; onSet: (owned: number) => void }

/**
 * One material (ascension or talent): icon, name, and an editable stock count. Counts run
 * into the dozens (local specialties), so the stock is typed, not stepped.
 */
export function MaterialRow({ line, t, onSet }: Props) {
  const info = material(line.id)
  const name = info?.name[t.lang] ?? String(line.id)
  const [draft, setDraft] = useState<string | null>(null)
  const ok = line.missing === 0
  // Part of the need covered by crafting surplus from the tier below.
  const fused = Math.max(0, line.need - line.owned) - line.missing

  const commit = () => {
    if (draft === null) return
    const n = Math.max(0, Math.min(9999, Math.floor(Number(draft))))
    setDraft(null)
    if (Number.isFinite(n) && n !== line.owned) onSet(n)
  }

  return (
    <li className={`mat${ok ? ' mat--ok' : ''} r${info?.rarity ?? 1}`}>
      {info && <img className="mat__icon" src={itemIconUrl(info.icon)} alt="" width={32} height={32} loading="lazy" decoding="async" />}
      <span className="mat__name">
        {name}
        {info?.weekly && <span className="mat__tag" title={t.weeklyHint}>{t.weekly}</span>}
        {line.domainToday && !ok && <span className="mat__tag mat__tag--today">{t.domainToday}</span>}
        {fused > 0 && <span className="mat__tag mat__tag--fused" title={t.fusedHint}>{t.fused(fused)}</span>}
      </span>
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
