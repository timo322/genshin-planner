import { useState } from 'react'
import type { Dict } from '../i18n'
import { LEVEL_CHOICES, type Tracked } from '../lib/gameData'

const TALENTS = Array.from({ length: 10 }, (_, i) => i + 1)
const choiceIndex = (t: Tracked) =>
  Math.max(0, LEVEL_CHOICES.findIndex((c) => c.level === t.level && c.ascension === t.ascension))

/**
 * Follow a character the showcase does not have: the player types their
 * level and talents, and the character joins the Today screen like a
 * showcase one. Editing or stopping happens here too.
 */
export function TrackForm({ name, tracked, hasUid, onTrack, t }: {
  name: string; tracked: Tracked | undefined; hasUid: boolean; onTrack: (next: Tracked | null) => void; t: Dict
}) {
  const T = t.track
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<Tracked>(tracked ?? { level: 1, ascension: 0, talents: [1, 1, 1] })
  const edit = () => { setDraft(tracked ?? { level: 1, ascension: 0, talents: [1, 1, 1] }); setOpen(true) }

  if (!open) {
    return (
      <div className="track">
        <p className="profile__note">{tracked ? T.following(tracked.level, tracked.talents.join(' / ')) : T.lead(name)}</p>
        {tracked && !hasUid && <p className="track__hint">{T.needUid}</p>}
        <div className="track__actions">
          <button type="button" className="btn-primary" onClick={edit}>{tracked ? T.edit : T.follow}</button>
          {tracked && <button type="button" className="btn-link" onClick={() => onTrack(null)}>{T.stop}</button>}
        </div>
      </div>
    )
  }

  const setTalent = (i: number, v: number) =>
    setDraft((d) => ({ ...d, talents: d.talents.map((x, j) => (j === i ? v : x)) as Tracked['talents'] }))
  return (
    <form className="track track--open" onSubmit={(e) => { e.preventDefault(); onTrack(draft); setOpen(false) }}>
      <p className="track__title">{T.formTitle(name)}</p>
      <div className="track__fields">
        <label>
          <span>{T.level}</span>
          <select value={choiceIndex(draft)} onChange={(e) => setDraft((d) => ({ ...d, ...LEVEL_CHOICES[Number(e.target.value)] }))}>
            {LEVEL_CHOICES.map((c, i) => (
              <option key={i} value={i}>{T.levelOption(c.level, i > 0 && LEVEL_CHOICES[i - 1].level === c.level)}</option>
            ))}
          </select>
        </label>
        {T.talentNames.map((label, i) => (
          <label key={label}>
            <span>{label}</span>
            <select value={draft.talents[i]} onChange={(e) => setTalent(i, Number(e.target.value))}>
              {TALENTS.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
        ))}
      </div>
      <p className="track__hint">{T.formHint}</p>
      <div className="track__actions">
        <button type="submit" className="btn-primary">{tracked ? T.save : T.follow}</button>
        <button type="button" className="btn-link" onClick={() => setOpen(false)}>{T.cancel}</button>
      </div>
    </form>
  )
}
