import type { Artifact, Element } from './gameData'
import type { ArtifactPick, Guide, Impact } from './guide'

/** Main-stat codes, as in scripts/artifact-stats.mjs (plus cd and other-element). */
export type StatCode = 'atk' | 'hp' | 'def' | 'em' | 'er' | 'el' | 'phys' | 'crit' | 'cr' | 'heal'
export type MainStats = NonNullable<Guide['mainStats']>
export type Slot = keyof MainStats

const EL_PROP: Record<Element, string> = {
  pyro: 'FIRE', hydro: 'WATER', anemo: 'WIND', electro: 'ELEC', dendro: 'GRASS', cryo: 'ICE', geo: 'ROCK',
}

/** Does Enka's main stat `prop` fit the code `want` for a character of `element`? */
function fits(prop: string, want: StatCode, element: Element): boolean {
  switch (want) {
    case 'atk': return prop === 'FIGHT_PROP_ATTACK_PERCENT'
    case 'hp': return prop === 'FIGHT_PROP_HP_PERCENT'
    case 'def': return prop === 'FIGHT_PROP_DEFENSE_PERCENT'
    case 'em': return prop === 'FIGHT_PROP_ELEMENT_MASTERY'
    case 'er': return prop === 'FIGHT_PROP_CHARGE_EFFICIENCY'
    case 'el': return prop === `FIGHT_PROP_${EL_PROP[element]}_ADD_HURT`
    case 'phys': return prop === 'FIGHT_PROP_PHYSICAL_ADD_HURT'
    case 'crit': return prop === 'FIGHT_PROP_CRITICAL' || prop === 'FIGHT_PROP_CRITICAL_HURT'
    case 'cr': return prop === 'FIGHT_PROP_CRITICAL'
    case 'heal': return prop === 'FIGHT_PROP_HEAL_ADD'
  }
}

export type SlotCheck = { slot: Slot; want: StatCode[]; ok: boolean; best: boolean }
export type SetMatch = { index: number; pick: ArtifactPick } | null
export type Review = {
  /** Best recommended set the build matches, or null (no match / no list). */
  set: SetMatch
  hasList: boolean
  /** Sands, goblet and circlet against the recommended main stats (empty: no data). */
  mains: SlotCheck[]
  cv: number
  /** CRIT value counts only for builds that want CRIT (circlet: CRIT first). */
  critMatters: boolean
  /** 0 to 1, from whichever of sets, main stats and CRIT value apply. */
  score: number
  grade: 'S' | 'A' | 'B' | 'C' | 'D'
}

/** 2 × CRIT Rate + CRIT DMG of the substats: the usual measure of a build's rolls. */
export const critValue = (pieces: Artifact[]) => pieces.reduce((n, a) => n + a.subs.reduce((m, s) =>
  m + (s.prop === 'FIGHT_PROP_CRITICAL' ? 2 * s.value : s.prop === 'FIGHT_PROP_CRITICAL_HURT' ? s.value : 0), 0), 0)

/** Sets with 2 or more pieces worn, most pieces first. */
export function activeSets(pieces: Artifact[]): [number, number][] {
  const counts = new Map<number, number>()
  for (const a of pieces) counts.set(a.set, (counts.get(a.set) ?? 0) + 1)
  return [...counts].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1])
}

function matchSet(pieces: Artifact[], picks: ArtifactPick[]): SetMatch {
  const active = activeSets(pieces)
  const four = active.find(([, n]) => n >= 4)?.[0]
  const twos = active.map(([id]) => id)
  const index = picks.findIndex((p) =>
    p.kind === '4' ? p.sets[0] === four
      : p.kind === '2+2' ? !four && p.sets.every((id) => twos.includes(id))
      // A generic 2 + 2: any two 2-piece bonuses (which bonuses is not checked).
      : !four && twos.length >= 2)
  return index < 0 ? null : { index, pick: picks[index] }
}

const SET_SCORE: Record<Impact, number> = { key: 1, high: 0.85, mid: 0.7, low: 0.55 }
const GRADES: [number, Review['grade']][] = [[0.9, 'S'], [0.78, 'A'], [0.62, 'B'], [0.45, 'C'], [0, 'D']]
/** CRIT value that counts as a full score: around 200 is an excellent build. */
const CV_FULL = 200

export function reviewBuild(pieces: Artifact[], guide: Guide | null, element: Element): Review {
  const picks = guide?.artifacts ?? []
  const set = matchSet(pieces, picks)
  const bySlot = new Map(pieces.map((a) => [a.slot, a]))
  const mains: SlotCheck[] = guide?.mainStats
    ? (['sands', 'goblet', 'circlet'] as const).map((slot) => {
      const want = guide.mainStats![slot] as StatCode[]
      const prop = bySlot.get(slot)?.main?.prop ?? ''
      const at = want.findIndex((w) => fits(prop, w, element))
      return { slot, want, ok: at >= 0, best: at === 0 }
    })
    : []
  const cv = critValue(pieces)

  // A support or healer (circlet not CRIT first) is not judged on CRIT rolls;
  // with no main-stat data, CRIT counts.
  const critMatters = !guide?.mainStats || ['crit', 'cr'].includes(guide.mainStats.circlet[0])
  // Each known part counts; an unknown one (no set list, no main-stat data) is left out.
  const parts: [number, number][] = critMatters ? [[Math.min(1, cv / CV_FULL), 0.3]] : []
  if (picks.length) parts.push([set ? SET_SCORE[set.pick.impact] : activeSets(pieces).some(([, n]) => n >= 4) ? 0.35 : 0.2, 0.35])
  if (mains.length) parts.push([mains.reduce((n, m) => n + (m.best ? 1 : m.ok ? 0.85 : 0), 0) / mains.length, 0.35])
  const weight = parts.reduce((n, [, w]) => n + w, 0)
  const score = weight ? parts.reduce((n, [v, w]) => n + v * w, 0) / weight : Math.min(1, cv / CV_FULL)
  return { set, hasList: picks.length > 0, mains, cv, critMatters, score, grade: GRADES.find(([min]) => score >= min)![1] }
}
