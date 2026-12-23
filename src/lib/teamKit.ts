// Runs a parsed combo for a team: each member's own and team effects
// (passives, constellations, weapon), then the damage of every step.
import type { Enemy, Reaction, Stats } from './damage'
import type { Element } from './gameData'
import { actionDamage, applyMod, emptyApplied, genericActions, type ActionDef, type ActionId, type Applied, type Kit, type Mod, type Profile } from './kit'
import { KITS } from './kits'
import { weaponMods } from './kits/weapons'
import type { ComboStep } from './combo'

export type MemberIn = {
  key: string
  /** Stats before passives and team buffs (showcase or build, with the user's buffs). */
  stats: Stats
  profile: Profile
  element: Element
  weaponType: string
  weaponId: number | null
  refine: number
  infusion: boolean
  reaction: Reaction
  charLevel: number
  levels: [number, number, number]
  cons: number
  /** Mod ids the user switched off (or on, for mods off by default). */
  toggled: string[]
  /** Extra self effects (e.g. 2-piece set bonuses on talent DMG). */
  extra?: Mod[]
}

export const kitOf = (key: string): Kit | null => KITS[key] ?? null

export function actionsOf(key: string, p: Profile): Record<ActionId, ActionDef> {
  return { ...genericActions(p), ...(KITS[key]?.actions ?? {}) }
}

/** Every mod of a member: kit mods, then weapon mods, with whether each is on. */
export function modsOf(m: Pick<MemberIn, 'key' | 'cons' | 'weaponId' | 'refine' | 'toggled'>): { mod: Mod; on: boolean; source: 'kit' | 'weapon' }[] {
  const kit = (KITS[m.key]?.mods ?? []).filter((x) => !x.cons || m.cons >= x.cons).map((mod) => ({ mod, source: 'kit' as const }))
  const weapon = (m.weaponId != null ? weaponMods(m.weaponId, m.refine) : []).map((mod) => ({ mod, source: 'weapon' as const }))
  return [...kit, ...weapon].map(({ mod, source }) => {
    const flipped = m.toggled.includes(`${source}:${mod.id}`)
    return { mod, source, on: mod.off ? flipped : !flipped }
  })
}

export type MemberOut = { key: string; damage: number; stats: Stats; byAction: { action: ActionId; count: number; damage: number }[] }
export type TeamOut = { members: MemberOut[]; total: number; unknown: ComboStep[] }

export function runCombo(members: MemberIn[], steps: ComboStep[], enemy: Enemy): TeamOut {
  // 1. Each member's stats with their own stat effects.
  const own = members.map((m) => {
    const acc = emptyApplied()
    let stats = m.stats
    for (const { mod, on } of modsOf(m)) if (on && !mod.team) stats = applyMod(mod, m.stats, m.profile, m.levels, stats, acc)
    for (const mod of m.extra ?? []) stats = applyMod(mod, m.stats, m.profile, m.levels, stats, acc)
    return { m, stats, acc }
  })
  // 2. Team effects, scaled on the giver's stats from step 1.
  const final = own.map(({ m, stats, acc }) => {
    let s = stats
    const a: Applied = acc
    for (const giver of own) {
      for (const { mod, on } of modsOf(giver.m)) if (on && mod.team) s = applyMod(mod, giver.stats, giver.m.profile, giver.m.levels, s, a)
    }
    return { m, stats: s, acc: a }
  })
  // 3. The steps.
  const out = new Map<string, MemberOut>(final.map(({ m, stats }) => [m.key, { key: m.key, damage: 0, stats, byAction: [] }]))
  const unknown: ComboStep[] = []
  for (const step of steps) {
    const f = final.find((x) => x.m.key === step.key)
    if (!f) { unknown.push(step); continue }
    const { m, stats, acc } = f
    const dmg = actionDamage(step.action, actionsOf(m.key, m.profile), m.profile, {
      stats, element: m.element, weaponType: m.weaponType, infusion: m.infusion, reaction: m.reaction,
      charLevel: m.charLevel, levels: m.levels, cons: m.cons,
    }, acc, enemy)
    if (dmg == null) { unknown.push(step); continue }
    const o = out.get(m.key)!
    o.damage += dmg
    const row = o.byAction.find((r) => r.action === step.action)
    if (row) { row.count++; row.damage += dmg } else o.byAction.push({ action: step.action, count: 1, damage: dmg })
  }
  const list = [...out.values()]
  return { members: list, total: list.reduce((s, x) => s + x.damage, 0), unknown }
}
