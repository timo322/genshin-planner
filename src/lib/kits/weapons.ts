// Weapon passives for the calculator, from src/data/weapon-mods.json (parsed
// at build time from the effect text). One mod per sentence of the passive;
// conditional ones count at full uptime and max stacks, and can be switched off.
import data from '../../data/weapon-mods.json'
import type { Effect, Mod, Tag } from '../kit'

type Parsed = { text: string; conditional: boolean; stacks: number; effects: { k: string; v: number[]; from?: string }[] }
const MODS = data as Record<string, Parsed[]>

const STAT_PROP: Record<string, string> = {
  atk: 'FIGHT_PROP_ATTACK_PERCENT', hp: 'FIGHT_PROP_HP_PERCENT', def: 'FIGHT_PROP_DEFENSE_PERCENT',
  er: 'FIGHT_PROP_CHARGE_EFFICIENCY',
}

function effectOf(k: string, v: number, from?: string): Effect | null {
  if (STAT_PROP[k]) return { k: 'stat', prop: STAT_PROP[k], v: v * 100 }
  if (k === 'em') return { k: 'emFlat', v }
  if (k === 'allDmg') return { k: 'dmg', v }
  if (k === 'cr') return { k: 'cr', v }
  if (k === 'cd') return { k: 'cd', v }
  if (k === 'atkFrom' && from) return { k: 'atkFrom', from: from as 'hp' | 'em' | 'er' | 'def', per: v }
  const m = /^(dmg|cr):(.+)$/.exec(k)
  if (m) {
    const tags = m[2].split(',') as Tag[]
    return m[1] === 'dmg' ? { k: 'dmg', v, tags } : { k: 'cr', v, tags }
  }
  return null
}

export function weaponMods(id: number, refine: number): Mod[] {
  const r = Math.max(1, Math.min(5, refine)) - 1
  return (MODS[id] ?? []).flatMap((p, i) => {
    const fx = p.effects.map((e) => effectOf(e.k, e.v[r] * p.stacks, e.from)).filter((e): e is Effect => e != null)
    if (!fx.length) return []
    const stacks = p.stacks > 1 ? ` (×${p.stacks})` : ''
    return [{ id: `w${i}`, label: { fr: p.text + stacks, en: p.text + stacks }, fx, conditional: p.conditional }]
  })
}
