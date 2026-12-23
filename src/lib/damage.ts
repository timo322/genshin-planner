// Damage calculator. Starts from the character-screen stats Enka sends (they
// already hold weapon, artifacts, set bonuses and static passives) and applies
// the game's damage formula to one talent row. Conditional buffs (passives
// that need a trigger, team buffs) are not counted: the result is what the
// character screen supports alone, against one enemy.

import type { Element } from './gameData'

export type DmgType = Element | 'physical'

export type Stats = {
  baseHp: number; baseAtk: number; baseDef: number
  hp: number; atk: number; def: number
  em: number; cr: number; cd: number; er: number; heal: number
  bonus: Record<DmgType, number>
}

/** Enka's fightPropMap ids (values as fractions) to Stats. */
export function statsFromEnka(m: Record<string, number>): Stats {
  const n = (k: string) => m[k] ?? 0
  return {
    baseHp: n('1'), baseAtk: n('4'), baseDef: n('7'),
    hp: n('2000'), atk: n('2001'), def: n('2002'),
    cr: n('20'), cd: n('22'), er: n('23'), heal: n('26'), em: n('28'),
    bonus: {
      physical: n('30'), pyro: n('40'), electro: n('41'), hydro: n('42'),
      dendro: n('43'), anemo: n('44'), geo: n('45'), cryo: n('46'),
    },
  }
}

export const BONUS_PROP: Record<string, DmgType> = {
  FIGHT_PROP_PHYSICAL_ADD_HURT: 'physical', FIGHT_PROP_FIRE_ADD_HURT: 'pyro', FIGHT_PROP_ELEC_ADD_HURT: 'electro',
  FIGHT_PROP_WATER_ADD_HURT: 'hydro', FIGHT_PROP_GRASS_ADD_HURT: 'dendro', FIGHT_PROP_WIND_ADD_HURT: 'anemo',
  FIGHT_PROP_ROCK_ADD_HURT: 'geo', FIGHT_PROP_ICE_ADD_HURT: 'cryo',
}

/** One stat line, as artifacts and weapons carry it (percent stats in %). */
export type StatLine = { prop: string; value: number }

/**
 * Adds (sign 1) or removes (sign -1) stat lines. Percent lines scale on the
 * base stat, as in the game. BASE_ATTACK (a weapon's main stat) also scales
 * the ATK% the character already has from `atkPct`.
 */
export function applyLines(s: Stats, lines: StatLine[], sign: 1 | -1 = 1, atkPct = 0): Stats {
  const r: Stats = { ...s, bonus: { ...s.bonus } }
  for (const { prop, value } of lines) {
    const v = value * sign
    const pct = v / 100
    switch (prop) {
      case 'FIGHT_PROP_HP': r.hp += v; break
      case 'FIGHT_PROP_HP_PERCENT': r.hp += r.baseHp * pct; break
      case 'FIGHT_PROP_ATTACK': r.atk += v; break
      case 'FIGHT_PROP_ATTACK_PERCENT': r.atk += r.baseAtk * pct; break
      case 'FIGHT_PROP_BASE_ATTACK': r.baseAtk += v; r.atk += v * (1 + atkPct); break
      case 'FIGHT_PROP_DEFENSE': r.def += v; break
      case 'FIGHT_PROP_DEFENSE_PERCENT': r.def += r.baseDef * pct; break
      case 'FIGHT_PROP_CRITICAL': r.cr += pct; break
      case 'FIGHT_PROP_CRITICAL_HURT': r.cd += pct; break
      case 'FIGHT_PROP_CHARGE_EFFICIENCY': r.er += pct; break
      case 'FIGHT_PROP_HEAL_ADD': r.heal += pct; break
      case 'FIGHT_PROP_ELEMENT_MASTERY': r.em += v; break
      default: {
        const t = BONUS_PROP[prop]
        if (t) r.bonus[t] += pct
      }
    }
  }
  return r
}

/** Sum of the ATK% lines given, as a fraction. */
export const atkPercentOf = (lines: StatLine[]) =>
  lines.filter((l) => l.prop === 'FIGHT_PROP_ATTACK_PERCENT').reduce((a, l) => a + l.value / 100, 0)

/** One damage instance of a talent row: stat × multiplier parts, by talent level. */
export type ScalingPart = { stat: 'atk' | 'hp' | 'def' | 'em' | 'flat'; hits: number; v: number[] }
export type ScalingRow = { name: { en: string; fr: string }; variants: ScalingPart[][] }

export type Reaction = 'none' | 'vaporize' | 'melt'

/** The amplifying reactions an element can trigger, with their multiplier. */
export function reactionsFor(type: DmgType): { id: Reaction; mult: number }[] {
  if (type === 'pyro') return [{ id: 'vaporize', mult: 1.5 }, { id: 'melt', mult: 2 }]
  if (type === 'hydro') return [{ id: 'vaporize', mult: 2 }]
  if (type === 'cryo') return [{ id: 'melt', mult: 1.5 }]
  return []
}

export type Enemy = { level: number; res: number }
export const DEFAULT_ENEMY: Enemy = { level: 100, res: 0.1 }

export function resMultiplier(res: number) {
  if (res < 0) return 1 - res / 2
  if (res < 0.75) return 1 - res
  return 1 / (4 * res + 1)
}

/** `shred`: share of the enemy's DEF removed or ignored (0..1). */
export const defMultiplier = (charLevel: number, enemyLevel: number, shred = 0) =>
  (charLevel + 100) / (charLevel + 100 + (enemyLevel + 100) * (1 - Math.min(0.9, shred)))

export type Hit = { nonCrit: number; crit: number; avg: number }

export type Options = { type: DmgType; charLevel: number; enemy: Enemy; reaction: Reaction }

/** Damage of one variant of a row at a talent level (1-15). */
export function hitDamage(parts: ScalingPart[], level: number, s: Stats, o: Options): Hit {
  const i = Math.max(0, Math.min(level, parts[0]?.v.length ?? 1) - 1)
  const base = parts.reduce((sum, p) => sum + (p.stat === 'flat' ? p.v[i] : p.v[i] * s[p.stat]) * p.hits, 0)
  const amp = reactionsFor(o.type).find((r) => r.id === o.reaction)
  const reaction = amp ? amp.mult * (1 + (2.78 * s.em) / (s.em + 1400)) : 1
  const nonCrit = base * (1 + s.bonus[o.type]) * defMultiplier(o.charLevel, o.enemy.level) * resMultiplier(o.enemy.res) * reaction
  const cr = Math.max(0, Math.min(1, s.cr))
  return { nonCrit, crit: nonCrit * (1 + s.cd), avg: nonCrit * (1 + cr * s.cd) }
}

/** Average 5★ substat roll (KQM standard), as stat lines. */
export const ROLL_LINES: StatLine[] = [
  { prop: 'FIGHT_PROP_CRITICAL', value: 3.31 },
  { prop: 'FIGHT_PROP_CRITICAL_HURT', value: 6.62 },
  { prop: 'FIGHT_PROP_ATTACK_PERCENT', value: 4.96 },
  { prop: 'FIGHT_PROP_HP_PERCENT', value: 4.96 },
  { prop: 'FIGHT_PROP_DEFENSE_PERCENT', value: 6.2 },
  { prop: 'FIGHT_PROP_ELEMENT_MASTERY', value: 19.82 },
]

/** Relative gain of the average hit when `lines` are added: 0.05 is +5 %. */
export function gainOf(parts: ScalingPart[], level: number, s: Stats, o: Options, lines: StatLine[], atkPct = 0) {
  const before = hitDamage(parts, level, s, o).avg
  if (before <= 0) return 0
  return hitDamage(parts, level, applyLines(s, lines, 1, atkPct), o).avg / before - 1
}
