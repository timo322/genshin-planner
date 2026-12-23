/**
 * Wish odds for a limited banner, from the community-measured rates:
 *
 * Character banner: 0.6 % per wish, soft pity from wish 74 (+6 % per wish),
 * guaranteed at 90. A 5★ is the featured one 50 % of the time; after losing,
 * the next 5★ is guaranteed featured. (Capturing Radiance makes a loss a bit
 * less likely; it is left out, so odds here are slightly pessimistic.)
 *
 * Weapon banner: 0.7 %, soft pity from wish 63 (+7 %), guaranteed at 80. With
 * Epitomized Path, the chosen weapon comes 37.5 % of the time; after one miss
 * (one fate point) the next 5★ is the chosen weapon.
 */

export type BannerKind = 'character' | 'weapon'

const RULES = {
  character: { base: 0.006, soft: 74, step: 0.06, hard: 90, win: 0.5 },
  weapon: { base: 0.007, soft: 63, step: 0.07, hard: 80, win: 0.375 },
} as const

/** Chance that wish number `n` (1-based since the last 5★) is a 5★. */
export function fiveStarRate(kind: BannerKind, n: number): number {
  const r = RULES[kind]
  if (n >= r.hard) return 1
  if (n < r.soft) return r.base
  return Math.min(1, r.base + r.step * (n - r.soft + 1))
}

export type PityState = {
  /** Wishes since the last 5★ (0..hard-1). */
  pity: number
  /** Next 5★ is the featured / chosen one. */
  guaranteed: boolean
}

/**
 * Chance of getting `copies` of the featured 5★ within `wishes` wishes,
 * by dynamic programming over (wishes since last 5★, guarantee, copies).
 */
export function chanceWithin(kind: BannerKind, state: PityState, wishes: number, copies = 1): number {
  const r = RULES[kind]
  const pity0 = Math.max(0, Math.min(r.hard - 1, Math.floor(state.pity)))
  // layers[k][g][p]: probability of holding k copies, at pity p, with
  // guarantee g (1 = next 5★ is the featured one).
  const layers: Float64Array[][] = []
  for (let k = 0; k < copies; k++) layers[k] = [new Float64Array(r.hard), new Float64Array(r.hard)]
  layers[0][state.guaranteed ? 1 : 0][pity0] = 1
  let got = 0
  for (let w = 0; w < wishes; w++) {
    const next = layers.map(() => [new Float64Array(r.hard), new Float64Array(r.hard)])
    for (let k = 0; k < layers.length; k++) {
      for (let g = 0; g < 2; g++) {
        const row = layers[k][g]
        for (let p = 0; p < r.hard; p++) {
          const pr = row[p]
          if (pr === 0) continue
          const hit = fiveStarRate(kind, p + 1)
          if (p + 1 < r.hard) next[k][g][p + 1] += pr * (1 - hit)
          const win = g === 1 ? 1 : r.win
          // Featured: one more copy, guarantee reset.
          if (k + 1 >= copies) got += pr * hit * win
          else next[k + 1][0][0] += pr * hit * win
          // Lost the 50/50: guarantee for the next one.
          if (win < 1) next[k][1][0] += pr * hit * (1 - win)
        }
      }
    }
    for (let k = 0; k < layers.length; k++) layers[k] = next[k]
  }
  return Math.min(1, got)
}

/** Smallest wish count giving at least `target` chance (capped at the worst case). */
export function wishesFor(kind: BannerKind, state: PityState, target: number, copies = 1): number {
  const r = RULES[kind]
  const worst = (r.hard * 2) * copies
  let lo = 0
  let hi = worst
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (chanceWithin(kind, state, mid, copies) >= target) hi = mid
    else lo = mid + 1
  }
  return lo
}

export const PRIMOS_PER_WISH = 160
