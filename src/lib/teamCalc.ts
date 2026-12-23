import { applyLines, hitDamage, statsFromEnka, type DmgType, type Enemy, type Reaction, type ScalingRow, type StatLine, type Stats } from './damage'
import type { Element } from './gameData'

/**
 * Team damage calculator: four members, each either a showcase character
 * (Enka's final stats) or a build made by hand (base stats, weapon,
 * artifacts). Every member has a free rotation: how many times each hit is
 * used per rotation. Team DPS = total average damage / rotation length.
 */

export const P = (s: string) => `FIGHT_PROP_${s}`

/** Average 5★ substat roll, in game units (percent stats in %). */
export const ROLL_VALUE: Record<string, number> = {
  CRITICAL: 3.31, CRITICAL_HURT: 6.62, ATTACK_PERCENT: 4.96, HP_PERCENT: 4.96, DEFENSE_PERCENT: 6.2,
  ELEMENT_MASTERY: 19.82, CHARGE_EFFICIENCY: 5.51, ATTACK: 16.54, HP: 253.94, DEFENSE: 19.68,
}
export const SUBSTATS = Object.keys(ROLL_VALUE)

/** Main stat of each slot at 5★ +20. */
export const MAIN_VALUE: Record<string, number> = {
  HP: 4780, ATTACK: 311, HP_PERCENT: 46.6, ATTACK_PERCENT: 46.6, DEFENSE_PERCENT: 58.3, ELEMENT_MASTERY: 186.5,
  CHARGE_EFFICIENCY: 51.8, CRITICAL: 31.1, CRITICAL_HURT: 62.2, HEAL_ADD: 35.9, PHYSICAL_ADD_HURT: 58.3,
  FIRE_ADD_HURT: 46.6, WATER_ADD_HURT: 46.6, ELEC_ADD_HURT: 46.6, ICE_ADD_HURT: 46.6, WIND_ADD_HURT: 46.6, ROCK_ADD_HURT: 46.6, GRASS_ADD_HURT: 46.6,
}
export const MAIN_CHOICES = {
  sands: ['ATTACK_PERCENT', 'HP_PERCENT', 'DEFENSE_PERCENT', 'ELEMENT_MASTERY', 'CHARGE_EFFICIENCY'],
  goblet: ['FIRE_ADD_HURT', 'WATER_ADD_HURT', 'ELEC_ADD_HURT', 'ICE_ADD_HURT', 'WIND_ADD_HURT', 'ROCK_ADD_HURT', 'GRASS_ADD_HURT', 'PHYSICAL_ADD_HURT',
    'ATTACK_PERCENT', 'HP_PERCENT', 'DEFENSE_PERCENT', 'ELEMENT_MASTERY'],
  circlet: ['CRITICAL', 'CRITICAL_HURT', 'ATTACK_PERCENT', 'HP_PERCENT', 'DEFENSE_PERCENT', 'ELEMENT_MASTERY', 'HEAL_ADD'],
} as const
export type MainSlot = keyof typeof MAIN_CHOICES

export const GOBLET_OF: Record<Element, string> = {
  pyro: 'FIRE_ADD_HURT', hydro: 'WATER_ADD_HURT', electro: 'ELEC_ADD_HURT', cryo: 'ICE_ADD_HURT',
  anemo: 'WIND_ADD_HURT', geo: 'ROCK_ADD_HURT', dendro: 'GRASS_ADD_HURT',
}

/** Bonus a set's 2-piece effect gives, read from its English text. */
export type SetBonus = { lines: StatLine[]; talent: [number, number, number] }
const ELEMENT_WORD: Record<string, string> = { Pyro: 'FIRE', Hydro: 'WATER', Electro: 'ELEC', Cryo: 'ICE', Anemo: 'WIND', Geo: 'ROCK', Dendro: 'GRASS' }
export function setBonusOf(e2: string | undefined): SetBonus {
  const out: SetBonus = { lines: [], talent: [0, 0, 0] }
  if (!e2) return out
  const num = (re: RegExp) => { const m = re.exec(e2); return m ? Number(m[1]) : null }
  const add = (prop: string, v: number | null) => { if (v) out.lines.push({ prop: P(prop), value: v }) }
  add('ATTACK_PERCENT', num(/^ATK \+(\d+(?:\.\d+)?)%/i))
  add('HP_PERCENT', num(/^HP \+(\d+(?:\.\d+)?)%/i))
  add('DEFENSE_PERCENT', num(/^DEF \+(\d+(?:\.\d+)?)%/i))
  add('ELEMENT_MASTERY', num(/Elemental Mastery (?:by |\+)(\d+)/i))
  add('CHARGE_EFFICIENCY', num(/Energy Recharge \+(\d+(?:\.\d+)?)%/i))
  add('CRITICAL', num(/^CRIT Rate \+(\d+(?:\.\d+)?)%/i))
  add('HEAL_ADD', num(/^Healing Bonus \+(\d+(?:\.\d+)?)%/i))
  add('PHYSICAL_ADD_HURT', num(/^Physical DMG(?: is increased by| \+)\s?(\d+(?:\.\d+)?)%/i))
  const el = /^(?:Gain a (\d+)% (\w+) DMG Bonus|(\w+) DMG Bonus \+(\d+)%)/i.exec(e2)
  if (el) {
    const word = el[2] ?? el[3]
    const v = Number(el[1] ?? el[4])
    if (ELEMENT_WORD[word]) add(`${ELEMENT_WORD[word]}_ADD_HURT`, v)
  }
  const na = num(/^Normal and Charged Attack DMG \+(\d+)%/i)
  const sk = num(/Elemental Skill DMG by (\d+)%/i)
  const bu = num(/^Elemental Burst DMG \+(\d+)%/i)
  out.talent = [(na ?? 0) / 100, (sk ?? 0) / 100, (bu ?? 0) / 100]
  return out
}

export type BaseStats = { sub: string; levels: [number, number, number, number, number, number][] }
export type WeaponStat = { type: string; atk: number; sub?: { prop: string; value: number } }

export type Build = {
  /** Index in the profile's base.levels (13 = level 90). */
  levelStep: number
  weaponId: number | null
  /** 4-piece set, or two 2-piece sets; ids from artifacts.json. */
  setA: number | null
  setB: number | null
  sands: string
  goblet: string
  circlet: string
  /** Substat rolls across the five pieces. */
  rolls: Record<string, number>
}

/** Final stats of a hand-made build, before buffs. */
export function buildStats(base: BaseStats, b: Build, weapon: WeaponStat | null, sets: SetBonus[]): Stats {
  const row = base.levels[Math.max(0, Math.min(base.levels.length - 1, b.levelStep))]
  const [, , hp, atk, def, special] = row
  const baseAtk = atk + (weapon?.atk ?? 0)
  const s: Stats = {
    baseHp: hp, baseAtk, baseDef: def, hp, atk: baseAtk, def,
    em: 0, cr: 0.05, cd: 0.5, er: 1, heal: 0,
    bonus: { physical: 0, pyro: 0, hydro: 0, electro: 0, cryo: 0, anemo: 0, geo: 0, dendro: 0 },
  }
  const lines: StatLine[] = [
    { prop: base.sub, value: special },
    ...(weapon?.sub ? [weapon.sub] : []),
    { prop: P('HP'), value: MAIN_VALUE.HP },
    { prop: P('ATTACK'), value: MAIN_VALUE.ATTACK },
    { prop: P(b.sands), value: MAIN_VALUE[b.sands] ?? 0 },
    { prop: P(b.goblet), value: MAIN_VALUE[b.goblet] ?? 0 },
    { prop: P(b.circlet), value: MAIN_VALUE[b.circlet] ?? 0 },
    ...Object.entries(b.rolls).filter(([, n]) => n > 0).map(([k, n]) => ({ prop: P(k), value: (ROLL_VALUE[k] ?? 0) * n })),
    ...sets.flatMap((x) => x.lines),
  ]
  return applyLines(s, lines)
}

export const showcaseStats = (m: Record<string, number>) => statsFromEnka(m)

export type Buff = { atkPct: number; atkFlat: number; dmgPct: number }
export type Resonances = { pyro: boolean; hydro: boolean; cryo: boolean; geo: boolean; dendro: boolean }

/** Resonances a team can have: two members or more of one element. */
export function possibleResonances(elements: Element[]): (keyof Resonances)[] {
  const count = (e: Element) => elements.filter((x) => x === e).length
  return (['pyro', 'hydro', 'cryo', 'geo', 'dendro'] as const).filter((e) => count(e) >= 2)
}

/** Stats with buffs and resonances applied. */
export function buffed(s: Stats, buff: Buff, res: Partial<Resonances>): Stats {
  let r = applyLines(s, [
    { prop: P('ATTACK_PERCENT'), value: buff.atkPct + (res.pyro ? 25 : 0) },
    { prop: P('ATTACK'), value: buff.atkFlat },
    { prop: P('HP_PERCENT'), value: res.hydro ? 25 : 0 },
    { prop: P('CRITICAL'), value: res.cryo ? 15 : 0 },
    { prop: P('ELEMENT_MASTERY'), value: res.dendro ? 50 : 0 },
  ])
  const dmg = buff.dmgPct / 100 + (res.geo ? 0.15 : 0)
  if (dmg) r = { ...r, bonus: Object.fromEntries(Object.entries(r.bonus).map(([k, v]) => [k, v + dmg])) as Stats['bonus'] }
  return r
}

/** Key of one hit in a rotation: talent, row, variant. */
export const hitKey = (talent: number, row: number, variant: number) => `${talent}:${row}:${variant}`

export type MemberInput = {
  stats: Stats
  scaling: ScalingRow[][]
  talents: [number, number, number]
  /** Extra damage bonus per talent (2-piece set bonuses). */
  talentBonus: [number, number, number]
  element: Element
  weaponType: string
  infusion: boolean
  reaction: Reaction
  charLevel: number
  counts: Record<string, number>
}

export function rotationDamage(m: MemberInput, enemy: Enemy): number {
  let total = 0
  for (const [key, n] of Object.entries(m.counts)) {
    if (!(n > 0)) continue
    const [ti, ri, vi] = key.split(':').map(Number)
    const parts = m.scaling[ti]?.[ri]?.variants[vi]
    if (!parts) continue
    const type: DmgType = ti === 0 && m.weaponType !== 'catalyst' && !m.infusion ? 'physical' : m.element
    const extra = m.talentBonus[ti] ?? 0
    const stats = extra ? { ...m.stats, bonus: { ...m.stats.bonus, [type]: m.stats.bonus[type] + extra } } : m.stats
    const reaction = type === 'physical' ? 'none' : m.reaction
    total += hitDamage(parts, m.talents[ti], stats, { type, charLevel: m.charLevel, enemy, reaction }).avg * n
  }
  return total
}

// Guide main-stat codes -> artifact main stat ids (FIGHT_PROP_ without prefix).
const MAIN_OF: Record<string, string> = {
  atk: 'ATTACK_PERCENT', hp: 'HP_PERCENT', def: 'DEFENSE_PERCENT', em: 'ELEMENT_MASTERY', er: 'CHARGE_EFFICIENCY',
  crit: 'CRITICAL', cr: 'CRITICAL', cd: 'CRITICAL_HURT', heal: 'HEAL_ADD', phys: 'PHYSICAL_ADD_HURT',
}
type GuideLike = {
  weapons?: { id: number; signature?: boolean }[]
  artifacts?: { kind: string; sets?: number[] }[]
  mainStats?: { sands?: string[]; goblet?: string[]; circlet?: string[] }
}

/**
 * The build a guide recommends, at level 90: signature (else first) weapon,
 * first listed set (4 pieces, or both sets of a 2 + 2), first main stat of
 * each piece, and 20 useful substat rolls (a good, not perfect, build):
 * CRIT 6 + 10 when CRIT matters, the rest on the scaling stat and ER.
 */
export function recommendedBuild(guide: GuideLike | null, element: Element, weaponType: string, weaponStats: Record<string, { type: string }> | null): Build {
  const fits = (id: number) => !weaponStats || weaponStats[id]?.type === weaponType
  const weapons = (guide?.weapons ?? []).filter((w) => fits(w.id))
  const weaponId = (weapons.find((w) => w.signature) ?? weapons[0])?.id ?? null
  const pick = guide?.artifacts?.find((a) => a.sets?.length && (a.kind === '4' || a.kind === '2+2'))
  const setA = pick?.sets?.[0] ?? null
  const setB = pick?.kind === '2+2' ? pick.sets?.[1] ?? null : setA
  const main = (slot: 'sands' | 'goblet' | 'circlet', fallback: string) => {
    const code = guide?.mainStats?.[slot]?.[0]
    if (!code) return fallback
    if (code === 'el') return GOBLET_OF[element]
    return MAIN_OF[code] ?? fallback
  }
  const sands = main('sands', 'ATTACK_PERCENT')
  const goblet = main('goblet', GOBLET_OF[element])
  const circlet = main('circlet', 'CRITICAL')
  const crit = circlet === 'CRITICAL' || circlet === 'CRITICAL_HURT'
  const scaling = ['ATTACK_PERCENT', 'HP_PERCENT', 'DEFENSE_PERCENT', 'ELEMENT_MASTERY'].includes(sands) ? sands : 'ATTACK_PERCENT'
  const rolls: Record<string, number> = crit
    ? { CRITICAL: 6, CRITICAL_HURT: 10, [scaling]: 2, CHARGE_EFFICIENCY: 2 }
    : { [scaling]: 12, CHARGE_EFFICIENCY: 6, CRITICAL: 2 }
  return { levelStep: 13, weaponId, setA, setB, sands, goblet, circlet, rolls }
}

