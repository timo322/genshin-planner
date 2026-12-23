// Character kits for the team calculator: what each action of a combo does
// (which talent rows it hits, how many times), and the effects of passives,
// constellations and weapons. Kits are hand-written in src/lib/kits/; a
// character without one gets a generic kit read from its talent rows.
import { applyLines, defMultiplier, resMultiplier, type DmgType, type Enemy, type Reaction, type ScalingRow, type StatLine, type Stats } from './damage'
import type { Element, Named } from './gameData'

export type Tag = 'normal' | 'charged' | 'plunge' | 'skill' | 'burst'
/** A damage row of one talent: [talent 0|1|2, English row name, variant]. */
export type HitDef = {
  t: 0 | 1 | 2
  row: string
  v?: number
  n?: number
  tag?: Tag
  /** Element of the hit; default: talent 0 is physical for non-catalysts. */
  el?: DmgType
  /** "Considered reaction DMG": no DEF, no DMG%, uses Mastery and reaction bonuses. */
  direct?: Direct
  /** Only from this constellation on. */
  cons?: number
  /** Only below this constellation (replaced by another hit from it on). */
  below?: number
  /** Multiplies the hit (e.g. "115% of its original DMG"). */
  scale?: number
}
export type Direct = 'stellar' | 'lunar'
export type ActionId = string
export type ActionDef = { hits: HitDef[]; cons?: number }

/** A number that comes from a talent parameter at the character's level. */
export type Val = number | { p: [0 | 1 | 2, string, number?]; mul?: number }
export type StatKey = 'atk' | 'hp' | 'def' | 'em' | 'er' | 'baseAtk'

export type Effect =
  | { k: 'stat'; prop: string; v: Val }
  | { k: 'dmg'; v: Val; tags?: Tag[]; el?: DmgType }
  | { k: 'dmgFrom'; from: StatKey; per: Val; max?: number; tags?: Tag[] }
  | { k: 'flatFrom'; from: StatKey; per: Val; tags?: Tag[]; el?: DmgType; only?: 'direct' | 'plain' }
  | { k: 'atkFrom'; from: StatKey; per: Val }
  | { k: 'emFlat'; v: Val }
  | { k: 'cr'; v: Val; tags?: Tag[] }
  | { k: 'cd'; v: Val; tags?: Tag[] }
  | { k: 'res'; v: Val; el?: DmgType[] }
  | { k: 'defShred'; v: Val }
  | { k: 'react'; which: Direct; v: Val }
  | { k: 'reactFrom'; which: Direct; from: StatKey; per: Val; max?: number }
  | { k: 'base'; which: Direct; from: StatKey; per: Val; max: number }
  | { k: 'elevate'; which: Direct; v: Val }
  /** Elevated by `per` for each point of a stat above `over`, up to `max`. */
  | { k: 'elevateFrom'; which: Direct; from: StatKey; per: Val; over?: number; max: number }

export type Mod = {
  id: string
  label: Named
  /** Needed constellation. */
  cons?: number
  /** The whole party (else only the character). */
  team?: boolean
  /** Off by default (situational). */
  off?: boolean
  /** Depends on a condition (shown as such; counted at full uptime). */
  conditional?: boolean
  fx: Effect[]
}
export type Kit = {
  actions?: Record<ActionId, ActionDef>
  /** Extra combo words for this character's actions, lowercase, accents removed. */
  words?: Record<string, ActionId>
  mods?: Mod[]
  /** Short note shown in the calculator (what is approximated). */
  note?: Named
}

export type Profile = {
  scaling: ScalingRow[][]
  params?: Record<string, number[][]>[]
}

/** Tag of a talent-0 row from its name. */
const tagOfRow = (t: 0 | 1 | 2, row: string): Tag =>
  t === 1 ? 'skill' : t === 2 ? 'burst' : /plunge/i.test(row) ? 'plunge' : /charged|aimed|fully/i.test(row) ? 'charged' : 'normal'

const isDirectRow = (row: string): Direct | undefined =>
  /stellar/i.test(row) ? 'stellar' : /lunar/i.test(row) ? 'lunar' : undefined

/** Generic actions from the talent rows: N1..N6, N (full string), CA, P, E, Ehold, Q. */
export function genericActions(p: Profile): Record<ActionId, ActionDef> {
  const out: Record<ActionId, ActionDef> = {}
  const rows = (t: 0 | 1 | 2) => p.scaling[t] ?? []
  const hits = rows(0).filter((r) => /^\d-Hit/i.test(r.name.en))
  hits.forEach((r, i) => { out[`N${i + 1}`] = { hits: [{ t: 0, row: r.name.en }] } })
  if (hits.length) out.N = { hits: hits.map((r) => ({ t: 0 as const, row: r.name.en })) }
  const ca = rows(0).find((r) => /charged attack|aimed shot|fully-charged/i.test(r.name.en) && !/stamina/i.test(r.name.en))
  if (ca) out.CA = { hits: [{ t: 0, row: ca.name.en }] }
  const pl = rows(0).find((r) => /low\/high plunge/i.test(r.name.en))
  if (pl) out.P = { hits: [{ t: 0, row: pl.name.en, v: 1 }] }
  const skill = rows(1)
  const hold = skill.find((r) => /hold/i.test(r.name.en))
  const press = skill.find((r) => !/hold/i.test(r.name.en)) ?? skill[0]
  if (press) out.E = { hits: [{ t: 1, row: press.name.en }] }
  if (hold) out.Ehold = { hits: [{ t: 1, row: hold.name.en }] }
  const burst = rows(2)
  if (burst.length) out.Q = { hits: burst.slice(0, 2).map((r) => ({ t: 2 as const, row: r.name.en })) }
  return out
}

/** Value of a parameter at the given talent levels. */
export function valOf(v: Val, p: Profile, levels: number[]): number {
  if (typeof v === 'number') return v
  const [t, label, idx = 0] = v.p
  const arr = p.params?.[t]?.[label]?.[idx]
  const x = arr?.[Math.min(arr.length, levels[t]) - 1] ?? 0
  return x * (v.mul ?? 1)
}

export type Ctx = {
  stats: Stats
  element: Element
  weaponType: string
  infusion: boolean
  reaction: Reaction
  charLevel: number
  levels: [number, number, number]
  cons: number
}

/** Effects gathered for one member: from its own mods, team mods of others, weapon. */
export type Applied = {
  dmg: { v: number; tags?: Tag[]; el?: DmgType }[]
  dmgFrom: { from: StatKey; per: number; max?: number; tags?: Tag[] }[]
  flatFrom: { from: StatKey; per: number; tags?: Tag[]; el?: DmgType; only?: 'direct' | 'plain'; src: Stats }[]
  cr: { v: number; tags?: Tag[] }[]
  cd: { v: number; tags?: Tag[] }[]
  res: { v: number; el?: DmgType[] }[]
  defShred: number
  react: Record<Direct, number>
  base: Record<Direct, number>
  elevate: Record<Direct, number>
}
export const emptyApplied = (): Applied => ({
  dmg: [], dmgFrom: [], flatFrom: [], cr: [], cd: [], res: [], defShred: 0,
  react: { stellar: 0, lunar: 0 }, base: { stellar: 0, lunar: 0 }, elevate: { stellar: 0, lunar: 0 },
})

const statOf = (s: Stats, k: StatKey) => (k === 'er' ? s.er : s[k])

/**
 * Applies one mod's effects. Stat effects change `target`; the others go into
 * `acc`. `src` is the stats of the character the mod comes from (team buffs
 * scale on the giver's stats).
 */
export function applyMod(mod: Mod, src: Stats, srcProfile: Profile, srcLevels: number[], target: Stats, acc: Applied): Stats {
  let s = target
  const val = (v: Val) => valOf(v, srcProfile, srcLevels)
  for (const e of mod.fx) {
    switch (e.k) {
      case 'stat': {
        const line: StatLine = { prop: e.prop, value: val(e.v) }
        s = applyLines(s, [line], 1, 0)
        break
      }
      case 'atkFrom': s = { ...s, atk: s.atk + statOf(src, e.from) * val(e.per) }; break
      case 'emFlat': s = { ...s, em: s.em + val(e.v) }; break
      case 'dmg': acc.dmg.push({ v: val(e.v), tags: e.tags, el: e.el }); break
      case 'dmgFrom': acc.dmgFrom.push({ from: e.from, per: val(e.per), max: e.max, tags: e.tags }); break
      case 'flatFrom': acc.flatFrom.push({ from: e.from, per: val(e.per), tags: e.tags, el: e.el, only: e.only, src }); break
      case 'cr': acc.cr.push({ v: val(e.v), tags: e.tags }); break
      case 'cd': acc.cd.push({ v: val(e.v), tags: e.tags }); break
      case 'res': acc.res.push({ v: val(e.v), el: e.el }); break
      case 'defShred': acc.defShred += val(e.v); break
      case 'react': acc.react[e.which] += val(e.v); break
      case 'reactFrom': acc.react[e.which] += Math.min(e.max ?? Infinity, statOf(src, e.from) * val(e.per)); break
      case 'base': acc.base[e.which] += Math.min(e.max, statOf(src, e.from) * val(e.per)); break
      case 'elevate': acc.elevate[e.which] += val(e.v); break
      case 'elevateFrom': acc.elevate[e.which] += Math.min(e.max, Math.max(0, statOf(src, e.from) - (e.over ?? 0)) * val(e.per)); break
    }
  }
  return s
}

const tagged = (tags: Tag[] | undefined, tag: Tag) => !tags || tags.includes(tag)

/** Mastery bonus of "considered reaction" damage (Lunar and Stellar formula). */
export const directEmBonus = (em: number) => (6 * em) / (em + 2000)

export type HitResult = { avg: number; nonCrit: number; crit: number }

/** Damage of one hit definition (already multiplied by its count). */
export function hitOf(h: HitDef, p: Profile, ctx: Ctx, acc: Applied, enemy: Enemy): HitResult | null {
  if ((h.cons && ctx.cons < h.cons) || (h.below != null && ctx.cons >= h.below)) return null
  const row = p.scaling[h.t]?.find((r) => r.name.en === h.row)
  const parts = row?.variants[h.v ?? 0]
  if (!parts) return null
  const lv = Math.min(15, ctx.levels[h.t])
  const tag = h.tag ?? tagOfRow(h.t, h.row)
  const direct = h.direct ?? isDirectRow(h.row)
  const s = ctx.stats
  const el: DmgType = h.el ?? (h.t === 0 && ctx.weaponType !== 'catalyst' && !ctx.infusion && !direct ? 'physical' : ctx.element)
  const i = Math.min(14, lv - 1)
  let base = parts.reduce((sum, part) => sum + (part.stat === 'flat' ? part.v[i] : part.v[i] * s[part.stat]) * part.hits, 0)
  for (const f of acc.flatFrom) {
    if (!tagged(f.tags, tag) || (f.el && f.el !== el) || (f.only === 'direct' && !direct) || (f.only === 'plain' && direct)) continue
    base += statOf(f.src, f.from) * f.per
  }
  base *= h.scale ?? 1
  const n = h.n ?? 1
  let cr = s.cr, cd = s.cd
  for (const c of acc.cr) if (tagged(c.tags, tag)) cr += c.v
  for (const c of acc.cd) if (tagged(c.tags, tag)) cd += c.v
  cr = Math.max(0, Math.min(1, cr))
  const resDown = acc.res.reduce((x, r) => x + (!r.el || r.el.includes(el) ? r.v : 0), 0)
  const res = resMultiplier(enemy.res - resDown)
  let nonCrit: number
  if (direct) {
    const reactBonus = directEmBonus(s.em) + acc.react[direct]
    nonCrit = base * (1 + acc.base[direct]) * (1 + reactBonus) * (1 + acc.elevate[direct]) * res
  } else {
    let bonus = s.bonus[el]
    for (const d of acc.dmg) if (tagged(d.tags, tag) && (!d.el || d.el === el)) bonus += d.v
    for (const d of acc.dmgFrom) if (tagged(d.tags, tag)) bonus += Math.min(d.max ?? Infinity, statOf(s, d.from) * d.per)
    const amp = ctx.reaction === 'none' || el === 'physical' ? 1
      : (ctx.reaction === 'vaporize' ? (el === 'pyro' ? 1.5 : el === 'hydro' ? 2 : 1) : (el === 'pyro' ? 2 : el === 'cryo' ? 1.5 : 1))
    const ampBonus = amp > 1 ? 1 + (2.78 * s.em) / (s.em + 1400) : 1
    nonCrit = base * (1 + bonus) * defMultiplier(ctx.charLevel, enemy.level, acc.defShred) * res * amp * ampBonus
  }
  nonCrit *= n
  return { nonCrit, crit: nonCrit * (1 + cd), avg: nonCrit * (1 + cr * cd) }
}

/** Damage of one action, or null when the character has no such action. */
export function actionDamage(id: ActionId, actions: Record<ActionId, ActionDef>, p: Profile, ctx: Ctx, acc: Applied, enemy: Enemy): number | null {
  const a = actions[id]
  if (!a || (a.cons && ctx.cons < a.cons)) return null
  return a.hits.reduce((sum, h) => sum + (hitOf(h, p, ctx, acc, enemy)?.avg ?? 0), 0)
}
