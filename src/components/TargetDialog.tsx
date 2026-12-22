import { useEffect, useId, useRef, useState } from 'react'
import type { Dict } from '../i18n'
import type { Character } from '../lib/gameData'
import { DEFAULT_TARGET, LEVEL_STEPS, type TargetLevels } from '../plan'

type Props = {
  character: Character
  name: string
  target: TargetLevels
  t: Dict
  onSave: (next: TargetLevels | null) => void
  onClose: () => void
}

const TALENT_MAX = 10

/**
 * Goal editor for one character, in a native modal <dialog>: focus moves in
 * and back, Escape closes, the page behind is inert. Values below what the
 * character already has are not offered.
 */
export function TargetDialog({ character: c, name, target, t, onSave, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [level, setLevel] = useState(target.level)
  const [talents, setTalents] = useState<TargetLevels['talents']>(target.talents)
  /** null: the weapon follows the character's level goal. */
  const [weapon, setWeapon] = useState<number | null>(target.weapon ?? null)
  const w = c.weapon
  const weaponLevels = w ? [...new Set([w.level, ...LEVEL_STEPS.filter((l) => l > w.level && l <= w.maxLevel)])] : []

  // No close() in cleanup: it would fire `close` -> onClose and unmount the
  // dialog right after StrictMode's re-run. Removing the element closes it.
  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
  }, [])

  const levels = [...new Set([c.level, ...LEVEL_STEPS.filter((l) => l > c.level)])]
  const stepTalent = (i: number, delta: number) =>
    setTalents((prev) => prev.map((x, j) =>
      j === i ? Math.max(c.talents[i], Math.min(TALENT_MAX, x + delta)) : x) as TargetLevels['talents'])

  const presets: { label: string; value: TargetLevels }[] = [
    { label: t.presetPlayable, value: { level: 80, talents: [6, 6, 6] } },
    { label: t.presetStrong, value: DEFAULT_TARGET },
    { label: t.presetMax, value: { level: 90, talents: [10, 10, 10] } },
  ]
  const presetValues = (p: TargetLevels) => `${p.level} · ${p.talents.join('/')}`
  const applyPreset = (p: TargetLevels) => {
    setLevel(Math.max(c.level, p.level))
    setTalents(p.talents.map((v, i) => Math.max(c.talents[i], v)) as TargetLevels['talents'])
  }

  return (
    <dialog ref={ref} className="sheet" aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close() }}>
      <form method="dialog" className="sheet__body" onSubmit={() => onSave({ level, talents, ...(weapon !== null && { weapon }) })}>
        <header className="sheet__head">
          <img src={c.iconUrl} alt="" width={48} height={48} />
          <div>
            <h2 id={titleId}>{t.targetTitle(name)}</h2>
            <p>{t.targetNow(c.level, c.talents.join(' / '))}</p>
          </div>
        </header>

        <div className="sheet__presets" role="group" aria-label={t.presets}>
          {presets.map((p) => (
            <button key={p.label} type="button" className="chip" onClick={() => applyPreset(p.value)}>
              {p.label}<small>{presetValues(p.value)}</small>
            </button>
          ))}
        </div>

        <fieldset className="sheet__field">
          <legend>{t.targetLevel}</legend>
          <div className="seg">
            {levels.map((l) => (
              <label key={l} className="seg__opt">
                <input type="radio" name="level" value={l} checked={level === l} onChange={() => setLevel(l)} />
                <span>{l}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {t.talentNames.map((label, i) => (
          <div key={label} className="sheet__talent">
            <span className="sheet__label" id={`${titleId}-t${i}`}>{label}</span>
            <div className="stepper" role="group" aria-labelledby={`${titleId}-t${i}`}>
              <button type="button" className="btn-step" disabled={talents[i] <= c.talents[i]}
                onClick={() => stepTalent(i, -1)} aria-label={t.lower(label)}>−</button>
              <output aria-live="polite">{talents[i]}</output>
              <button type="button" className="btn-step" disabled={talents[i] >= TALENT_MAX}
                onClick={() => stepTalent(i, 1)} aria-label={t.raise(label)}>+</button>
            </div>
          </div>
        ))}

        {w && weaponLevels.length > 1 && (
          <fieldset className="sheet__field">
            <legend>{t.targetWeapon(w.name[t.lang])}</legend>
            <div className="seg">
              <label className="seg__opt seg__opt--text">
                <input type="radio" name="weapon" checked={weapon === null} onChange={() => setWeapon(null)} />
                <span>{t.weaponFollows}</span>
              </label>
              {weaponLevels.map((l) => (
                <label key={l} className="seg__opt">
                  <input type="radio" name="weapon" value={l} checked={weapon === l} onChange={() => setWeapon(l)} />
                  <span>{l}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <footer className="sheet__foot">
          <button type="button" className="btn-link" onClick={() => { onSave(null); ref.current?.close() }}>{t.targetReset}</button>
          <span className="sheet__spacer" />
          <button type="button" className="btn-ghost" onClick={() => ref.current?.close()}>{t.cancel}</button>
          <button type="submit" data-magnetic className="btn-primary">{t.save}</button>
        </footer>
      </form>
    </dialog>
  )
}
