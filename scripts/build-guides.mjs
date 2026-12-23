// Builds src/data/guides/<key>.json from the hand-written sources in
// scripts/guides/*.mjs. Sources use English names for characters and weapons;
// this resolves them to ids and fails on anything unknown, so a typo can never
// ship as a broken link. Run with `npm run guides` after `npm run data`.
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises'

const data = (await import('../src/data/game-data.json', { with: { type: 'json' } })).default
const { weapons } = (await import('../src/data/weapons.json', { with: { type: 'json' } })).default
const artifactSets = (await import('../src/data/artifacts.json', { with: { type: 'json' } })).default
const { default: artifactBuilds } = await import('./artifact-builds.mjs')
const { default: artifactStats } = await import('./artifact-stats.mjs')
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

// Artifact entries (scripts/artifact-builds.mjs): '4pc', 'A + B' or 'mix: …'.
const setIds = new Map(Object.entries(artifactSets).map(([id, a]) => [a.name.en, Number(id)]))
const BONUS = new Set(['atk', 'em', 'er', 'hp', 'def', 'heal', 'el', 'phys', 'burst'])
// Set names in French notes are written in English (short forms too) and
// replaced here by the game's French name, so a note never mixes languages.
const SHORT = {
  'Deepwood': 'Deepwood Memories', 'Noblesse': 'Noblesse Oblige', 'VV': 'Viridescent Venerer', 'TotM': 'Tenacity of the Millelith',
  'Millelith': 'Tenacity of the Millelith', 'Gilded': 'Gilded Dreams', 'GD': 'Gilded Dreams', 'Emblem': 'Emblem of Severed Fate',
  'Shimenawa': "Shimenawa's Reminiscence", 'Petra': 'Archaic Petra', 'Husk': 'Husk of Opulent Dreams', 'Clam': 'Ocean-Hued Clam',
  'Rising Winds': 'A Day Carved From Rising Winds', 'Marechaussee': 'Marechaussee Hunter', 'Codex': 'Obsidian Codex',
  'Galleries': 'Finale of the Deep Galleries', 'Furnace': 'Heart of the Furnace', 'Celestial': 'Celestial Gift',
  'Aubade': 'Aubade of Morningstar and Moon', 'SMS': "Silken Moon's Serenade", 'Silken': "Silken Moon's Serenade",
  'NotSU': "Night of the Sky's Unveiling", 'Glad': "Gladiator's Finale", 'Troupe': 'Golden Troupe', 'Crimson': 'Crimson Witch of Flames',
  'Blizzard': 'Blizzard Strayer', 'Scroll': 'Scroll of the Hero of Cinder City', 'Instructor': 'Instructor', 'Exile': 'The Exile',
}
const frSetNames = [
  ...Object.values(artifactSets).map((a) => [a.name.en, a.name.fr]),
  ...Object.entries(SHORT).map(([short, full]) => [short, artifactSets[setIds.get(full)]?.name.fr ?? full]),
].sort((a, b) => b[0].length - a[0].length) // longest first: "Rising Winds" before "Winds"
const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const frSetRe = new RegExp(`\\b(?:${frSetNames.map(([en]) => esc(en)).join('|')})\\b`, 'g')
const frSet = new Map(frSetNames)
const frenchSets = (text) => text.replace(frSetRe, (m) => frSet.get(m))

// Main stats (scripts/artifact-stats.mjs): 'sands / goblet / circlet', then
// optionally ' / sub > sub > erN': substats best first, erN the ER target in %.
const STATS = new Set(['atk', 'hp', 'def', 'em', 'er', 'el', 'phys', 'crit', 'cr', 'cd', 'heal'])
const SUBS = new Set(['atk', 'hp', 'def', 'em', 'er', 'crit', 'cr', 'cd'])
function mainStats(name) {
  const spec = artifactStats[name]
  if (!spec) return undefined
  const parts = spec.split('/').map((x) => x.trim())
  const slots = parts.slice(0, 3).map((x) => x.split('|'))
  if (parts.length < 3 || parts.length > 4 || !slots.flat().every((x) => STATS.has(x))) fail(`${name} main stats: "${spec}"`)
  return { sands: slots[0], goblet: slots[1], circlet: slots[2] }
}
function subStats(name) {
  const sub = artifactStats[name]?.split('/')[3]
  if (!sub) return undefined
  let er
  const order = sub.split('>').map((x) => x.trim()).map((x) => {
    const m = /^er(\d+)$/.exec(x)
    if (m) { er = Number(m[1]); return 'er' }
    if (!SUBS.has(x)) fail(`${name} substats: "${x}"`)
    return x
  })
  return { order, ...(er !== undefined && { er }) }
}

function artifacts(name) {
  return (artifactBuilds[name] ?? []).map(([spec, impact, note], i) => {
    const where = `${name} artifacts ${i}`
    if (!IMPACT.has(impact)) fail(`${where}: impact`)
    const id = (n) => setIds.get(n) ?? fail(`${where}: unknown artifact set "${n}"`)
    let entry
    if (spec.startsWith('mix:')) {
      const bonus = spec.slice(4).trim().split(/\s+/)
      if (!bonus.every((b) => BONUS.has(b))) fail(`${where}: bonus is one of ${[...BONUS]}`)
      entry = { kind: 'mix', bonus }
    } else if (spec.includes(' + ')) {
      entry = { kind: '2+2', sets: spec.split(' + ').map(id) }
    } else {
      entry = { kind: '4', sets: [id(spec)] }
      if (!artifactSets[entry.sets[0]].e4) fail(`${where}: "${spec}" has no 4-piece bonus`)
    }
    const n = note && pair(note, where)
    return { ...entry, impact, ...(n && { note: { ...n, fr: frenchSets(n.fr) } }) }
  })
}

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
    artifacts: artifacts(name),
    ...(mainStats(name) && { mainStats: mainStats(name) }),
    ...(subStats(name) && { subStats: subStats(name) }),
    sources: g.sources ?? sources(name),
  }
  return guide
}

await rm(OUT, { recursive: true, force: true })
await mkdir(OUT, { recursive: true })
let n = 0
const signatures = {}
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
      for (const w of guide.weapons) if (w.signature) (signatures[w.id] ??= []).push(key)
      n++
    }
  }
}
// Weapon id -> characters it is the signature of (banner advice).
await writeFile(new URL('../src/data/signatures.json', import.meta.url), JSON.stringify(signatures) + '\n')
const unknown = [...Object.keys(artifactBuilds), ...Object.keys(artifactStats)].filter((k) => !seen.has(k))
if (unknown.length) fail(`artifact-builds.mjs: no guide for ${unknown.join(', ')}`)
console.log(`guides: ${n} files, artifact sets for ${Object.keys(artifactBuilds).length}, main stats for ${Object.keys(artifactStats).length} characters.`)
