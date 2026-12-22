// Builds src/data/guides/<key>.json from the hand-written sources in
// scripts/guides/*.mjs. Sources use English names for characters and weapons;
// this resolves them to ids and fails on anything unknown, so a typo can never
// ship as a broken link. Run with `npm run guides` after `npm run data`.
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises'

const data = (await import('../src/data/game-data.json', { with: { type: 'json' } })).default
const { weapons } = (await import('../src/data/weapons.json', { with: { type: 'json' } })).default
const OUT = new URL('../src/data/guides/', import.meta.url)
const VERSION = '5.7'

const fail = (msg) => { console.error(`build-guides: ${msg}`); process.exit(1) }
const charKeys = new Map()
for (const [key, c] of Object.entries(data.characters)) {
  // Travelers: "Traveler (Geo)" names both twins' entries for that element.
  const name = /^1000000[57]-/.test(key) ? `Traveler (${c.element[0].toUpperCase()}${c.element.slice(1)})` : c.name.en
  charKeys.set(name, [...(charKeys.get(name) ?? []), key])
}
const weaponIds = new Map(Object.entries(weapons).map(([id, w]) => [w.name.en, Number(id)]))
const one = (name) => {
  const keys = charKeys.get(name)
  if (!keys) fail(`unknown character "${name}"`)
  return keys[0]
}
const pair = (v, where) => {
  if (!Array.isArray(v) || v.length !== 2 || !v[0] || !v[1]) fail(`${where}: expected [fr, en]`)
  return { fr: v[0], en: v[1] }
}

const KQM_SLUG = { 'Raiden Shogun': 'raiden', 'Yae Miko': 'yae', 'Yun Jin': 'yunjin' }
const NO_KQM = new Set(['Xinyan'])
const kqmSlug = (n) => KQM_SLUG[n] ?? n.toLowerCase()
  .replace(/^(kaedehara|kamisato|sangonomiya|kujou|arataki|shikanoin|yumemizuki|kuki) /, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')
function sources(name) {
  if (name.startsWith('Traveler')) return [{ label: 'KQM · Traveler', url: 'https://keqingmains.com/traveler/' }]
  const wiki = { label: 'Genshin Impact Wiki', url: `https://genshin-impact.fandom.com/wiki/${name.replace(/ /g, '_')}` }
  if (NO_KQM.has(name)) return [wiki]
  return [{ label: `KQM · ${name} Quick Guide`, url: `https://keqingmains.com/q/${kqmSlug(name)}-quickguide/` }, wiki]
}

const STEP = /^(hold-E|E|Q|N|CA|plunge|jump|dash|swap|wait)(\d*)(?::(.+))?$/
function step(s, where) {
  const [raw, fr, en] = Array.isArray(s) ? s : [s]
  const m = STEP.exec(raw)
  if (!m) fail(`${where}: bad combo step "${raw}"`)
  const out = { key: m[1] }
  if (m[2]) out.count = Number(m[2])
  if (m[3]) out.to = one(m[3])
  if (fr) out.note = pair([fr, en], where)
  return out
}
const IMPACT = new Set(['low', 'mid', 'high', 'key'])

function build(name, g) {
  const where = (s) => `${name} ${s}`
  // cons may be left out until the impacts are known: the page then shows the game text.
  const cons = g.cons ? g.cons.trim().split(/\s+/) : []
  // '-' leaves one constellation unrated (its game text shows).
  if (g.cons && (cons.length !== 6 || !cons.every((c) => c === '-' || IMPACT.has(c)))) fail(where('cons: six of low|mid|high|key|-'))
  // A quoted figure: 'value' (first source) or ['value', sourceIndex].
  const quote = (q) => (Array.isArray(q) ? { value: q[0], source: q[1] } : { value: q, source: 0 })
  const guide = {
    // version: null for a source that states none.
    ...(g.version !== null && { version: g.version ?? VERSION }),
    role: pair(g.role, where('role')),
    dps: g.dps.map((d, i) => pair(d, where(`dps ${i}`))),
    teams: g.teams.map((t, i) => {
      const members = t.m.map(one)
      if (!t.m.includes(name)) fail(where(`team ${i}: must include the character`))
      if (members.length !== 4) fail(where(`team ${i}: 4 members`))
      return { name: pair(t.n, where(`team ${i} name`)), members, note: pair(t.t, where(`team ${i} note`)) }
    }),
    combo: { steps: g.combo[0].map((s) => step(s, where('combo'))), note: pair(g.combo[1], where('combo note')) },
    constellations: cons.flatMap((impact, i) => {
      if (impact === '-') return []
      const note = g.consNotes?.[i + 1]
      const gain = g.consGains?.[i + 1]
      return [{ c: i + 1, impact, ...(note && { note: pair(note, where(`C${i + 1}`)) }), ...(gain && { gain: quote(gain) }) }]
    }),
    weapons: g.weapons.map(([wname, impact, ...rest]) => {
      const id = weaponIds.get(wname)
      if (!id) fail(where(`unknown weapon "${wname}"`))
      if (!IMPACT.has(impact)) fail(where(`${wname}: impact`))
      const note = rest.find(Array.isArray)
      // A figure quoted from the first source (KQM), e.g. { gain: '+30 %' }.
      const gain = rest.find((r) => r && typeof r === 'object' && !Array.isArray(r))?.gain
      return { id, impact, ...(rest.includes('sig') && { signature: true }), ...(note && { note: pair(note, where(wname)) }), ...(gain && { gain: quote(gain) }) }
    }),
    sources: g.sources ?? sources(name),
  }
  return guide
}

await rm(OUT, { recursive: true, force: true })
await mkdir(OUT, { recursive: true })
let n = 0
const seen = new Map()
for (const f of (await readdir(new URL('./guides/', import.meta.url))).filter((f) => f.endsWith('.mjs')).sort()) {
  const { default: batch } = await import(new URL(`./guides/${f}`, import.meta.url))
  for (const [name, g] of Object.entries(batch)) {
    const keys = charKeys.get(name)
    if (!keys) fail(`${f}: unknown character "${name}"`)
    if (seen.has(name)) fail(`${name}: written twice (${seen.get(name)} and ${f})`)
    seen.set(name, f)
    const guide = build(name, g)
    for (const key of keys) {
      // Travelers: each twin's guide names that twin in its teams and combo.
      const own = (k) => (keys.includes(k) ? key : k)
      const mine = {
        ...guide,
        teams: guide.teams.map((t) => ({ ...t, members: t.members.map(own) })),
        combo: { ...guide.combo, steps: guide.combo.steps.map((st) => (st.to ? { ...st, to: own(st.to) } : st)) },
      }
      await writeFile(new URL(`${key}.json`, OUT), JSON.stringify(mine) + '\n')
      n++
    }
  }
}
console.log(`guides: ${n} files.`)
