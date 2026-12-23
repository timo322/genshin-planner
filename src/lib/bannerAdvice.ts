import type { Guide, Impact } from './guide'

/**
 * "Should I wish?" for one featured 5★, from what the player's account shows:
 * whether they own the character (and at which constellation, when Enka gave
 * it), and what the guide says the next constellation or the weapon is worth.
 */

export type Owned = { key: string; cons: number | null }

export type Advice =
  | { kind: 'new'; teammates: string[] }
  | { kind: 'cons'; next: number; impact: Impact }
  | { kind: 'consUnknown' }
  | { kind: 'maxed' }
  | { kind: 'weaponOwned'; owners: string[]; impact: Impact | null; gain: string | null }
  | { kind: 'weaponNoOwner'; owners: string[] }
  | { kind: 'weaponNone' }

/** Pull / think / skip, for the badge colour. */
export type Verdict = 'pull' | 'maybe' | 'skip'

const STRONG: Impact[] = ['key', 'high']

export function characterAdvice(key: string, owned: Owned | undefined, guide: Guide | null, ownedKeys: Set<string>): Advice {
  if (!owned) {
    // Teammates from the guide's teams that the player already has.
    const mates = new Set<string>()
    for (const t of guide?.teams ?? []) for (const m of t.members) if (m !== key && ownedKeys.has(m)) mates.add(m)
    return { kind: 'new', teammates: [...mates] }
  }
  if (owned.cons === null) return { kind: 'consUnknown' }
  if (owned.cons >= 6) return { kind: 'maxed' }
  const next = owned.cons + 1
  const impact = guide?.constellations.find((c) => c.c === next)?.impact ?? 'low'
  return { kind: 'cons', next, impact }
}

export function weaponAdvice(weaponId: number, signatures: Record<string, string[]>, ownedKeys: Set<string>, guides: Map<string, Guide | null>): Advice {
  const owners = signatures[String(weaponId)] ?? []
  if (owners.length === 0) return { kind: 'weaponNone' }
  const mine = owners.filter((k) => ownedKeys.has(k))
  if (mine.length === 0) return { kind: 'weaponNoOwner', owners }
  const entry = guides.get(mine[0])?.weapons.find((w) => w.id === weaponId)
  return { kind: 'weaponOwned', owners: mine, impact: entry?.impact ?? null, gain: entry?.gain?.value ?? null }
}

export function verdictOf(a: Advice): Verdict {
  switch (a.kind) {
    case 'new': return a.teammates.length > 0 ? 'pull' : 'maybe'
    case 'cons': return STRONG.includes(a.impact) ? 'pull' : a.impact === 'mid' ? 'maybe' : 'skip'
    case 'consUnknown': return 'maybe'
    case 'maxed': return 'skip'
    case 'weaponOwned': return a.impact && STRONG.includes(a.impact) ? 'pull' : 'maybe'
    case 'weaponNoOwner': return 'skip'
    case 'weaponNone': return 'skip'
  }
}
