import type { Artifact, Element } from './gameData'
import type { ArtifactPick, Guide, Impact } from './guide'

/** Main-stat codes, as in scripts/artifact-stats.mjs (plus cd and other-element). */
export type StatCode = 'atk' | 'hp' | 'def' | 'em' | 'er' | 'el' | 'phys' | 'crit' | 'cr' | 'cd' | 'heal'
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
    case 'cd': return prop === 'FIGHT_PROP_CRITICAL_HURT'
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
  /** CRIT is asked of builds whose circlet is CRIT first. */
  critMatters: boolean
  /** Substat rolls in stats this character uses (see usefulRolls). */
  rolls: number
  /** Pieces missing or below 5 stars +20. */
  unfinished: number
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

// Strict on purpose: only the recommended best earns full marks.
const SET_SCORE: Record<Impact, number> = { key: 1, high: 0.72, mid: 0.5, low: 0.3 }
const SET_NONE = 0.1, SET_OTHER_FOUR = 0.2
const MAIN_ALT = 0.6
const GRADES: [number, Review['grade']][] = [[0.93, 'S'], [0.82, 'A'], [0.68, 'B'], [0.5, 'C'], [0, 'D']]

/** Average 5-star roll of each substat: a substat's value / this ≈ how many rolls went in. */
const ROLL: Record<string, number> = {
  FIGHT_PROP_CRITICAL: 3.3, FIGHT_PROP_CRITICAL_HURT: 6.6, FIGHT_PROP_ATTACK_PERCENT: 4.96,
  FIGHT_PROP_HP_PERCENT: 4.96, FIGHT_PROP_DEFENSE_PERCENT: 6.2, FIGHT_PROP_ELEMENT_MASTERY: 19.8,
  FIGHT_PROP_CHARGE_EFFICIENCY: 5.51,
}
const SUB_FOR: Partial<Record<StatCode, string[]>> = {
  atk: ['FIGHT_PROP_ATTACK_PERCENT'], hp: ['FIGHT_PROP_HP_PERCENT'], def: ['FIGHT_PROP_DEFENSE_PERCENT'],
  em: ['FIGHT_PROP_ELEMENT_MASTERY'], er: ['FIGHT_PROP_CHARGE_EFFICIENCY'],
  crit: ['FIGHT_PROP_CRITICAL', 'FIGHT_PROP_CRITICAL_HURT'], cr: ['FIGHT_PROP_CRITICAL'], cd: ['FIGHT_PROP_CRITICAL_HURT'],
}
/** Useful rolls for full marks, and the floor below which they count for nothing. */
const ROLLS_FULL = 36, ROLLS_FLOOR = 10

/**
 * Substat rolls that help this character: CRIT (for builds that want it) and
 * every stat named in their recommended main stats; Energy Recharge always
 * half. Flat HP, ATK and DEF never count.
 */
export function usefulRolls(pieces: Artifact[], mainStats: MainStats | undefined, critMatters: boolean): number {
  const codes = mainStats ? new Set(Object.values(mainStats).flat() as StatCode[]) : new Set<StatCode>(['atk', 'em', 'crit'])
  const weight = new Map<string, number>()
  for (const c of codes) for (const p of SUB_FOR[c] ?? []) weight.set(p, 1)
  if (critMatters) for (const p of SUB_FOR.crit!) weight.set(p, 1)
  if (!weight.has('FIGHT_PROP_CHARGE_EFFICIENCY')) weight.set('FIGHT_PROP_CHARGE_EFFICIENCY', 0.5)
  return pieces.reduce((n, a) => n + a.subs.reduce((m, s) => m + (s.value / (ROLL[s.prop] ?? Infinity)) * (weight.get(s.prop) ?? 0), 0), 0)
}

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
  // A support or healer (circlet not CRIT first) is not asked for CRIT rolls.
  const critMatters = !guide?.mainStats || ['crit', 'cr', 'cd'].includes(guide.mainStats.circlet[0])
  const rolls = usefulRolls(pieces, guide?.mainStats, critMatters)

  const parts: [number, number][] = [[Math.max(0, Math.min(1, (rolls - ROLLS_FLOOR) / (ROLLS_FULL - ROLLS_FLOOR))), 0.35]]
  if (picks.length) parts.push([set ? SET_SCORE[set.pick.impact] : activeSets(pieces).some(([, n]) => n >= 4) ? SET_OTHER_FOUR : SET_NONE, 0.3])
  if (mains.length) parts.push([mains.reduce((n, m) => n + (m.best ? 1 : m.ok ? MAIN_ALT : 0), 0) / mains.length, 0.35])
  const weight = parts.reduce((n, [, w]) => n + w, 0)
  // Each missing piece, or one below 5 stars +20, costs 8 %.
  const unfinished = 5 - pieces.filter((a) => a.rarity >= 5 && a.level >= 20).length
  const score = (parts.reduce((n, [v, w]) => n + v * w, 0) / weight) * 0.92 ** unfinished
  return {
    set, hasList: picks.length > 0, mains, cv, critMatters, rolls, unfinished, score,
    grade: GRADES.find(([min]) => score >= min)![1],
  }
}
