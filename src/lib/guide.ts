// Hand-written character guides (src/data/guides/<key>.json) and the generated
// profile data (src/data/profiles/<key>.json). Both load on the profile page only.
import { weaponsReady, type Named } from './gameData'

/** One input of a rotation. N is a normal-attack string (count = hits). */
export type ComboKey = 'E' | 'hold-E' | 'Q' | 'N' | 'CA' | 'plunge' | 'jump' | 'dash' | 'swap' | 'wait'
export type ComboStep = {
  key: ComboKey
  /** Hits for N, repeats for CA or plunge. */
  count?: number
  /** Swap target (character key), shown as its portrait. */
  to?: string
  note?: Named
}
/** How much a constellation or weapon changes the character's damage. */
export type Impact = 'low' | 'mid' | 'high' | 'key'

export type Guide = {
  /** Game version the guide was written for, when its source states one. */
  version?: string
  role: Named
  /** How the character deals damage, in a few short points. */
  dps: Named[]
  teams: { name: Named; members: string[]; note: Named }[]
  combo: { steps: ComboStep[]; note: Named }
  constellations: { c: 1 | 2 | 3 | 4 | 5 | 6; impact: Impact; note?: Named; gain?: Gain }[]
  weapons: { id: number; signature?: boolean; impact: Impact; note?: Named; gain?: Gain }[]
  /** Recommended artifacts, best first (empty when the source gives none). */
  artifacts: ArtifactPick[]
  /** Acceptable main stats per slot, best first (absent: not listed). See scripts/artifact-stats.mjs. */
  mainStats?: { sands: string[]; goblet: string[]; circlet: string[] }
  /** Substats best first; er: the Energy Recharge target in %. */
  subStats?: { order: string[]; er?: number }
  sources: { label: string; url: string }[]
}
/** Generic 2-piece bonuses a mixed 2 + 2 can come from. `el`: the character's element. */
export type Bonus = 'atk' | 'em' | 'er' | 'hp' | 'def' | 'heal' | 'el' | 'phys' | 'burst'
export type ArtifactPick = (
  | { kind: '4'; sets: [number] }
  | { kind: '2+2'; sets: [number, number] }
  | { kind: 'mix'; bonus: Bonus[] }
) & { impact: Impact; note?: Named }
export type ArtifactSet = { name: Named; rarity: number; icon: string; e1?: Named; e2?: Named; e4?: Named }

/** A figure quoted from a source, never computed here. */
export type Gain = { value: string; source: number }

export type ProfileData = {
  talents: Named[]
  /** Damage rows of the three combat talents (calculator). */
  scaling?: ScalingRow[][]
  /** Enka proud-skill group of each combat talent: keys of constellation extra levels. */
  proud?: (number | null)[]
  constellations: { name: Named; text: Named; icon: string | null }[]
}

import type { ScalingRow } from './damage'

const guides = import.meta.glob<Guide>('../data/guides/*.json', { import: 'default' })
const profiles = import.meta.glob<ProfileData>('../data/profiles/*.json', { import: 'default' })
const weaponFx = () => import('../data/weapon-effects.json').then((m) => m.default as Record<string, { name: Named; text: Named }>)

export type WeaponStats = Record<string, { type: string; atk: number; sub?: { prop: string; value: number } }>
export const loadWeaponStats = () => import('../data/weapon-stats.json').then((m) => m.default as WeaponStats)

const artifactSets = () => import('../data/artifacts.json').then((m) => m.default as Record<string, ArtifactSet>)

const file = (dir: string, key: string) => `../data/${dir}/${key}.json`

export async function loadProfileData(key: string) {
  const [profile, guide, effects, sets] = await Promise.all([
    profiles[file('profiles', key)]?.() ?? null,
    guides[file('guides', key)]?.() ?? null,
    weaponFx(),
    artifactSets(),
    weaponsReady,
  ])
  return { profile, guide, effects, sets }
}

export const hasGuide = (key: string) => file('guides', key) in guides

/** One character's guide alone (banner advice). */
export const loadGuide = (key: string): Promise<Guide | null> => guides[file('guides', key)]?.() ?? Promise.resolve(null)

/** Game text carries Unity rich-text tags; keep the words, drop the markup. */
export const plainText = (s: string) => s.replace(/<[^>]+>/g, '').replace(/\*\*/g, '').replace(/\\n/g, '\n')
