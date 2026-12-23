import { DAILY_RESIN, isOpen, RUN_COST, RUN_YIELD, toEquivalent, type BookSeries } from './game'
import { fusionChain, material } from './gameData'
import type { Plan } from '../plan'

/**
 * Weekly farming plan: which domain to run on each of the next 7 game days,
 * and how many runs, so the daily resin goes where it is needed most.
 *
 * Each domain's need is turned into a run count (average Lv. IV yield). Every
 * day, the day's runs are split between open domains in proportion to their
 * need left divided by the times they still open this week: a domain that
 * cannot wait, or needs much more, gets more runs.
 */

/** Average Lv. IV weapon domain run, in lowest-tier equivalent (1/3/9/27). */
export const WEAPON_RUN_YIELD = 2.2 * 1 + 2 * 3 + 0.65 * 9 + 0.08 * 27
export const RUNS_PER_DAY = Math.floor(DAILY_RESIN / RUN_COST)

export type Domain =
  | { kind: 'books'; id: string; series: BookSeries; chars: string[]; runs: number }
  | { kind: 'weapon'; id: string; family: number[]; chars: string[]; runs: number }

export type DayPlan = {
  /** Days from today (0 = today). */
  offset: number
  weekday: number
  /** Runs given to each open domain that day, largest first. */
  runs: { domain: Domain; runs: number }[]
  /** Runs left over: nothing open still needs farming. */
  spare: number
}

const weaponOpen = (family: number[], weekday: number) => {
  const days = material(family[family.length - 1])?.days ?? material(family[0])?.days
  return days !== undefined && (weekday === 0 || days.includes(weekday))
}
export const domainOpen = (d: Domain, weekday: number) =>
  d.kind === 'books' ? isOpen(d.series, weekday) : weaponOpen(d.family, weekday)

/** Domains the plans still need, with their total run count. */
export function domainsOf(plans: Plan[]): Domain[] {
  const books = new Map<BookSeries, { eq: number; chars: Set<string> }>()
  const weapons = new Map<number, { eq: number; chars: Set<string>; family: number[] }>()
  for (const p of plans) {
    for (const b of p.books) {
      const eq = toEquivalent(b.missing)
      if (eq <= 0) continue
      const e = books.get(b.series) ?? { eq: 0, chars: new Set<string>() }
      e.eq += eq
      e.chars.add(p.character.key)
      books.set(b.series, e)
    }
    for (const m of p.materials) {
      if (m.missing <= 0 || !material(m.id)?.days) continue
      const family = fusionChain(m.id)
      const e = weapons.get(family[0]) ?? { eq: 0, chars: new Set<string>(), family }
      e.eq += m.missing * 3 ** family.indexOf(m.id)
      e.chars.add(p.character.key)
      weapons.set(family[0], e)
    }
  }
  return [
    ...[...books].map(([series, e]): Domain => ({ kind: 'books', id: `b:${series}`, series, chars: [...e.chars], runs: Math.ceil(e.eq / RUN_YIELD) })),
    ...[...weapons].map(([root, e]): Domain => ({ kind: 'weapon', id: `w:${root}`, family: e.family, chars: [...e.chars], runs: Math.ceil(e.eq / WEAPON_RUN_YIELD) })),
  ]
}

/** The next 7 game days, today first, with the runs given to each domain. */
export function weekPlan(plans: Plan[], weekday: number, runsPerDay = RUNS_PER_DAY): { days: DayPlan[]; domains: Domain[]; left: Map<string, number> } {
  const domains = domainsOf(plans)
  const left = new Map(domains.map((d) => [d.id, d.runs]))
  const days: DayPlan[] = []
  for (let offset = 0; offset < 7; offset++) {
    const wd = (weekday + offset) % 7
    // Open days still ahead this week, today included: fewer means more urgent.
    const chances = (d: Domain) => {
      let n = 0
      for (let o = offset; o < 7; o++) if (domainOpen(d, (weekday + o) % 7)) n++
      return n
    }
    const open = domains.filter((d) => domainOpen(d, wd) && left.get(d.id)! > 0)
    // Split the day's runs: every open domain with a need first gets one run
    // (so weapon materials are not starved by books needing hundreds), then
    // the rest goes in proportion to urgency (need left / chances left), by
    // largest remainder. A domain never gets more than it still needs.
    const weight = new Map(open.map((d) => [d.id, left.get(d.id)! / chances(d)]))
    const give = new Map<string, number>()
    const room = (d: Domain) => left.get(d.id)! - (give.get(d.id) ?? 0)
    let budget = runsPerDay
    for (const d of [...open].sort((x, y) => weight.get(y.id)! - weight.get(x.id)!)) {
      if (budget === 0) break
      give.set(d.id, 1)
      budget--
    }
    while (budget > 0) {
      const live = open.filter((d) => room(d) > 0)
      if (live.length === 0) break
      const total = live.reduce((sum, d) => sum + weight.get(d.id)!, 0)
      const shares = live.map((d) => {
        const exact = (budget * weight.get(d.id)!) / total
        return { d, n: Math.min(Math.floor(exact), room(d)), frac: exact - Math.floor(exact) }
      })
      let handed = shares.reduce((sum, x) => sum + x.n, 0)
      for (const x of shares) give.set(x.d.id, (give.get(x.d.id) ?? 0) + x.n)
      for (const x of shares.sort((p, q) => q.frac - p.frac)) {
        if (handed >= budget) break
        if (room(x.d) > 0) { give.set(x.d.id, give.get(x.d.id)! + 1); handed++ }
      }
      if (handed === 0) break
      budget -= handed
    }
    const runs: DayPlan['runs'] = []
    for (const d of open) {
      const n = give.get(d.id) ?? 0
      if (n <= 0) continue
      runs.push({ domain: d, runs: n })
      left.set(d.id, left.get(d.id)! - n)
    }
    runs.sort((a, b) => b.runs - a.runs)
    days.push({ offset, weekday: wd, runs, spare: budget })
  }
  return { days, domains, left }
}
