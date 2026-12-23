import { useEffect, useState } from 'react'
import type { Dict } from '../i18n'
import { reviewBuild, type Review } from '../lib/artifactScore'
import type { Character } from '../lib/gameData'
import { loadGuide } from '../lib/guide'
import { onLinkClick, profilePath } from '../lib/route'

type Row = { c: Character; r: Review }

/** The showcase characters whose worn artifacts grade lowest: what to improve first. */
export function Priorities({ characters, t }: { characters: Character[]; t: Dict }) {
  const [rows, setRows] = useState<Row[] | null>(null)
  const keys = characters.filter((c) => c.artifacts.length > 0).map((c) => c.key).join(',')
  useEffect(() => {
    let live = true
    const withArts = characters.filter((c) => c.artifacts.length > 0)
    Promise.all(withArts.map(async (c) => ({ c, r: reviewBuild(c.artifacts, await loadGuide(c.key), c.element) })))
      .then((all) => { if (live) setRows(all.sort((a, b) => a.r.score - b.r.score).slice(0, 3)) })
    return () => { live = false }
    // `keys` stands for the characters whose artifacts matter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keys])
  if (!rows || rows.length === 0) return null
  return (
    <section className="prio" aria-labelledby="prio-title">
      <div className="prio__head">
        <h2 id="prio-title">{t.extra.priorities}</h2>
        <p>{t.extra.prioritiesLead}</p>
      </div>
      <ol className="prio__list">
        {rows.map(({ c, r }) => (
          <li key={c.key} className={`el-${c.element}`}>
            <a href={`${profilePath(c.key)}#g-arts`} onClick={onLinkClick} className="prio__item">
              <img src={c.iconUrl} alt="" width={44} height={44} />
              <span className="prio__name">{c.name[t.lang]}</span>
              <span className={`prio__grade review--${r.grade}`} aria-label={t.arts.gradeLabel(r.grade)}>{r.grade}</span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  )
}
