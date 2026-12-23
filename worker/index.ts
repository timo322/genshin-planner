import { Hono } from 'hono'

// Enka.Network proxy. The browser cannot call Enka directly (no CORS, and Enka
// asks clients for an identifying User-Agent), so the app goes through here.
// Responses are trimmed to what the planner reads and cached for Enka's TTL.

const app = new Hono()

const UID_RE = /^[1-9]\d{8,9}$/
const USER_AGENT = 'genshin-planner/0.1 (fan-made planner; +https://github.com)'
const MIN_TTL = 60

/** What the app consumes: one entry per showcased character. */
export type ShowcaseCharacter = {
  id: number
  /** Skill depot: tells a Traveler's element apart. */
  depot: number
  /** Equipped weapon: item id, level, ascension phase, refinement (1-5), and
   *  its current stats (prop is FIGHT_PROP_*, value as Enka shows it). */
  weapon?: { id: number; level: number; ascension: number; refine?: number; stats?: { prop: string; value: number }[] }
  /** Final stats from the character screen (Enka's fightPropMap), by prop id. */
  stats?: Record<string, number>
  /** Constellations unlocked, 0..6. */
  cons?: number
  /** Talent levels added by constellations, keyed by proud-skill group. */
  extra?: Record<string, number>
  level: number
  ascension: number
  /** Talent levels keyed by Enka skill id, before constellation bonuses. */
  skills: Record<string, number>
  /** Equipped artifacts, flower to circlet; prop is Enka's FIGHT_PROP_* name. */
  artifacts: {
    set: number; slot: string; rarity: number; level: number; icon: string
    main: { prop: string; value: number } | null
    subs: { prop: string; value: number }[]
  }[]
}

export type ShowcaseResponse = {
  uid: string
  nickname: string
  characters: ShowcaseCharacter[]
}

type EnkaAvatar = {
  avatarId: number
  skillDepotId: number
  propMap?: Record<string, { val?: string }>
  skillLevelMap?: Record<string, number>
  fightPropMap?: Record<string, number>
  talentIdList?: number[]
  proudSkillExtraLevelMap?: Record<string, number>
  equipList?: {
    itemId: number
    weapon?: { level?: number; promoteLevel?: number; affixMap?: Record<string, number> }
    reliquary?: { level?: number }
    flat?: {
      setId?: number; equipType?: string; rankLevel?: number; icon?: string
      reliquaryMainstat?: { mainPropId: string; statValue: number }
      reliquarySubstats?: { appendPropId: string; statValue: number }[]
      weaponStats?: { appendPropId: string; statValue: number }[]
    }
  }[]
}

// Enka's artifact slots, in the game's order.
const SLOTS = ['EQUIP_BRACER', 'EQUIP_NECKLACE', 'EQUIP_SHOES', 'EQUIP_RING', 'EQUIP_DRESS'] as const
const SLOT_NAME = ['flower', 'plume', 'sands', 'goblet', 'circlet'] as const

// The fightPropMap ids the damage calculator reads: base HP/ATK/DEF, totals,
// crit, energy recharge, healing, mastery and each damage bonus.
const STAT_IDS = ['1', '4', '7', '2000', '2001', '2002', '20', '22', '23', '26', '28', '30', '40', '41', '42', '43', '44', '45', '46']
const pickStats = (m: Record<string, number> | undefined) =>
  m && Object.fromEntries(STAT_IDS.filter((k) => typeof m[k] === 'number').map((k) => [k, Math.round(m[k] * 1e4) / 1e4]))

type EnkaResponse = {
  ttl?: number
  playerInfo?: { nickname?: string }
  avatarInfoList?: EnkaAvatar[]
}

// Enka's documented status codes, mapped to stable codes the UI translates.
const ENKA_ERRORS: Record<number, { status: 400 | 404 | 424 | 429 | 502 | 503; code: string }> = {
  400: { status: 400, code: 'invalid_uid' },
  404: { status: 404, code: 'not_found' },
  424: { status: 424, code: 'maintenance' },
  429: { status: 429, code: 'rate_limited' },
  500: { status: 502, code: 'upstream' },
  503: { status: 503, code: 'upstream' },
}

app.get('/api/showcase/:uid', async (c) => {
  const uid = c.req.param('uid')
  if (!UID_RE.test(uid)) return c.json({ error: 'invalid_uid' }, 400)

  const cache = caches.default
  const cacheKey = new Request(new URL(`/api/showcase/${uid}`, c.req.url).toString())
  const hit = await cache.match(cacheKey)
  if (hit) return hit

  let upstream: Response
  try {
    upstream = await fetch(`https://enka.network/api/uid/${uid}/`, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
    })
  } catch {
    return c.json({ error: 'upstream' }, 502)
  }

  if (!upstream.ok) {
    const mapped = ENKA_ERRORS[upstream.status] ?? { status: 502, code: 'upstream' }
    return c.json({ error: mapped.code }, mapped.status)
  }

  const raw = (await upstream.json()) as EnkaResponse
  const avatars = raw.avatarInfoList ?? []
  // A profile can be public with no character details shown.
  if (avatars.length === 0) return c.json({ error: 'empty_showcase' }, 404)

  const body: ShowcaseResponse = {
    uid,
    nickname: raw.playerInfo?.nickname ?? '',
    characters: avatars.map((a) => {
      const w = a.equipList?.find((e) => e.weapon)
      return {
        id: a.avatarId,
        depot: a.skillDepotId,
        level: Number(a.propMap?.['4001']?.val ?? 1),
        ascension: Number(a.propMap?.['1002']?.val ?? 0),
        skills: a.skillLevelMap ?? {},
        stats: pickStats(a.fightPropMap),
        cons: a.talentIdList?.length ?? 0,
        extra: a.proudSkillExtraLevelMap ?? {},
        weapon: w && {
          id: w.itemId,
          level: w.weapon?.level ?? 1,
          ascension: w.weapon?.promoteLevel ?? 0,
          refine: (Object.values(w.weapon?.affixMap ?? {})[0] ?? 0) + 1,
          stats: (w.flat?.weaponStats ?? []).map((x) => ({ prop: x.appendPropId, value: x.statValue })),
        },
        artifacts: (a.equipList ?? [])
          .filter((e) => e.reliquary && e.flat?.setId && SLOTS.includes(e.flat.equipType as (typeof SLOTS)[number]))
          .map((e) => {
            const f = e.flat!
            return {
              set: f.setId!,
              slot: SLOT_NAME[SLOTS.indexOf(f.equipType as (typeof SLOTS)[number])],
              rarity: f.rankLevel ?? 5,
              // Enka counts levels from 1; the game shows +0 to +20.
              level: Math.max(0, (e.reliquary!.level ?? 1) - 1),
              icon: f.icon ?? '',
              main: f.reliquaryMainstat ? { prop: f.reliquaryMainstat.mainPropId, value: f.reliquaryMainstat.statValue } : null,
              subs: (f.reliquarySubstats ?? []).map((x) => ({ prop: x.appendPropId, value: x.statValue })),
            }
          })
          .sort((x, y) => SLOT_NAME.indexOf(x.slot) - SLOT_NAME.indexOf(y.slot)),
      }
    }),
  }

  const ttl = Math.max(MIN_TTL, Math.round(raw.ttl ?? MIN_TTL))
  const res = new Response(JSON.stringify(body), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${ttl}` },
  })
  c.executionCtx.waitUntil(cache.put(cacheKey, res.clone()))
  return res
})


/** One wish banner of the current phase, ids as in game-data.json. */
export type Banner = {
  kind: 'character' | 'weapon'
  version: string
  /** Unix seconds. */
  start: number
  end: number
  five: number[]
  four: number[]
}
type EnneadBanner = {
  name?: string; version?: string; start_time?: number; end_time?: number
  characters?: { id: number; rarity: number | string }[]
  weapons?: { id: number; rarity: number | string }[]
}

// Current wish banners, from the community mirror of HoYoverse's in-game
// calendar (api.ennead.cc). Only the running phase is published there:
// upcoming banners are unknown until HoYoverse announces them.
app.get('/api/banners', async (c) => {
  const cache = caches.default
  const cacheKey = new Request(new URL('/api/banners', c.req.url).toString())
  const hit = await cache.match(cacheKey)
  if (hit) return hit
  let upstream: Response
  try {
    upstream = await fetch('https://api.ennead.cc/mihoyo/genshin/calendar', {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
    })
  } catch {
    return c.json({ error: 'upstream' }, 502)
  }
  if (!upstream.ok) return c.json({ error: 'upstream' }, 502)
  const raw = (await upstream.json()) as { banners?: EnneadBanner[] }
  const now = Date.now() / 1000
  const banners: Banner[] = (raw.banners ?? [])
    .filter((b) => typeof b.start_time === 'number' && typeof b.end_time === 'number' && b.end_time > now)
    .map((b) => {
      const items = [...(b.characters ?? []), ...(b.weapons ?? [])]
      const ids = (r: number) => items.filter((x) => Number(x.rarity) === r && Number.isInteger(x.id)).map((x) => x.id)
      return {
        kind: (b.weapons?.length ?? 0) > 0 && !(b.characters?.length) ? 'weapon' : 'character',
        version: b.version ?? '',
        start: b.start_time!,
        end: b.end_time!,
        five: ids(5),
        four: ids(4),
      } satisfies Banner
    })
    .filter((b) => b.five.length > 0)
  const res = new Response(JSON.stringify({ banners }), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=3600' },
  })
  c.executionCtx.waitUntil(cache.put(cacheKey, res.clone()))
  return res
})

app.all('/api/*', (c) => c.json({ error: 'not_found' }, 404))

export default app
