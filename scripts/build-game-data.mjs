// Builds src/data/game-data.json from genshin-db (costs, books, domain days,
// FR/EN names) and Enka's characters.json (talent skill order per avatar).
// Run: npm run data. Fails loudly when the data stops matching the app's
// assumptions, instead of shipping wrong plans.
import { createRequire } from 'node:module'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

const require = createRequire(import.meta.url)
const g = require('genshin-db')
const gdbVersion = require('genshin-db/package.json').version

const ENKA_CHARACTERS =
  'https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/characters.json'
const CACHE = new URL('../.cache/enka-characters.json', import.meta.url)
const OUT = new URL('../src/data/game-data.json', import.meta.url)

// Must match LEVEL_COST in src/lib/game.ts: book cost to go from L to L+1.
const EXPECTED_COST = {
  1: ['teachings', 3], 2: ['guide', 2], 3: ['guide', 4], 4: ['guide', 6], 5: ['guide', 9],
  6: ['philosophies', 4], 7: ['philosophies', 6], 8: ['philosophies', 12], 9: ['philosophies', 16],
}
const TIER_BY_RARITY = { 2: 'teachings', 3: 'guide', 4: 'philosophies' }
const DAY = { Monday: 1, Tuesday: 2, Wednesday: 3, Thursday: 4, Friday: 5, Saturday: 6 }
const TALENT_BOOK = 'Character Talent Material'

async function enkaCharacters() {
  try {
    const res = await fetch(ENKA_CHARACTERS, { headers: { 'User-Agent': 'genshin-planner-build' } })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const text = await res.text()
    await mkdir(new URL('.', CACHE), { recursive: true })
    await writeFile(CACHE, text)
    return JSON.parse(text)
  } catch (err) {
    console.warn(`Enka characters.json unreachable (${err.message}); using cached copy.`)
    return JSON.parse(await readFile(CACHE, 'utf8'))
  }
}

const fail = (msg) => {
  throw new Error(`game data check failed: ${msg}`)
}

const enka = await enkaCharacters()
const series = {}
const characters = {}
const skipped = []
const materials = {}
const MORA = 202
const CROWN = 104319 // Crown of Insight: rarity 5 like weekly boss drops, but not one
let talentMora = null

/** Remember a material's names and icon once; the app looks items up by id. */
function material(id, nameEn) {
  if (materials[id]) return
  const m = g.materials(nameEn)
  const fr = g.materials(nameEn, { resultLanguage: 'French' })
  if (!m?.images?.filename_icon) fail(`material ${id} ${nameEn} has no icon`)
  materials[id] = { name: { en: m.name, fr: fr?.name ?? m.name }, rarity: m.rarity ?? 1, icon: m.images.filename_icon }
}

for (const name of g.characters('names', { matchCategories: true })) {
  const en = g.characters(name)
  const talents = g.talents(name)
  const id = String(en?.id ?? '')
  const enkaEntry = enka[id]
  if (!en || !talents?.costs) {
    skipped.push(name) // Travelers: one talent set per element, not modelled yet.
    continue
  }

  // The talent book is the day-gated item; find its three tiers in the cost table.
  const books = {}
  // Non-book talent items per level-up (index L-1 for L -> L+1): enemy drops,
  // weekly boss drop, Crown of Insight. Same for all three talents.
  const talentItems = []
  for (const [lvl, items] of Object.entries(talents.costs)) {
    const from = Number(lvl.slice(3)) - 1
    const book = items
      .map((i) => ({ i, m: g.materials(i.name) }))
      .find(({ m }) => m?.typeText === TALENT_BOOK && TIER_BY_RARITY[m.rarity])
    if (!book) fail(`${name} lvl${from + 1} has no talent book`)
    const tier = TIER_BY_RARITY[book.m.rarity]
    const [wantTier, wantCount] = EXPECTED_COST[from]
    if (tier !== wantTier || book.i.count !== wantCount) {
      fail(`${name} ${lvl}: ${book.i.count} ${tier}, app expects ${wantCount} ${wantTier}`)
    }
    books[tier] = book.m
    talentItems[from - 1] = items
      .filter((x) => x.id !== MORA && x.id !== book.i.id)
      .map((x) => {
        material(x.id, x.name)
        // Weekly boss drops: the only rarity-5 talent item besides the crown.
        if (materials[x.id].rarity === 5 && x.id !== CROWN) materials[x.id].weekly = true
        return [x.id, x.count]
      })
  }
  if (talentItems.length !== 9 || talentItems.some((x) => !x?.length)) fail(`${name} talent items incomplete`)

  const slug = books.teachings.name.replace(/^Teachings of (the )?/, '').toLowerCase().replace(/\W+/g, '-')
  if (!series[slug]) {
    const days = books.teachings.daysOfWeek.filter((d) => d !== 'Sunday').map((d) => DAY[d])
    if (days.length !== 2 || days.some((d) => !d)) fail(`${slug} days ${books.teachings.daysOfWeek}`)
    const label = (lang) => {
      const t = g.materials(books.teachings.name, { resultLanguage: lang }).name
      return lang === 'English'
        ? t.replace(/^Teachings of (the )?/, '')
        : t.replace(/^Enseignements? (de la |de l’|de l'|du |des |de |d’|d')/i, '')
    }
    const tiers = {}
    for (const [tier, m] of Object.entries(books)) {
      if (!m.images?.filename_icon) fail(`${m.name} has no icon`)
      tiers[tier] = {
        en: m.name,
        fr: g.materials(m.name, { resultLanguage: 'French' }).name,
        icon: m.images.filename_icon,
      }
    }
    series[slug] = { days, name: { en: label('English'), fr: label('French') }, tiers }
  }

  // Mora per talent level-up (index L-1 for L -> L+1): the same for every
  // character, so the app keeps one table and this checks it holds.
  const mora = Array.from({ length: 9 }, (_, i) =>
    talents.costs[`lvl${i + 2}`].find((x) => x.id === MORA)?.count ?? 0)
  if (!talentMora) talentMora = mora
  else if (mora.join() !== talentMora.join()) fail(`${name} talent mora ${mora} differs from ${talentMora}`)

  // Ascension phases 1..6: mora plus gems, boss drop, local specialty, enemy drops.
  if (!en.costs || Object.keys(en.costs).length !== 6) fail(`${name} has no ascension costs`)
  const ascension = []
  for (let phase = 1; phase <= 6; phase++) {
    const items = en.costs[`ascend${phase}`]
    if (!items) fail(`${name} missing ascend${phase}`)
    const phaseMora = items.find((x) => x.id === MORA)?.count ?? 0
    const mats = items.filter((x) => x.id !== MORA).map((x) => {
      material(x.id, x.name)
      return [x.id, x.count]
    })
    ascension.push({ mora: phaseMora, items: mats })
  }

  const fr = g.characters(name, { resultLanguage: 'French' })
  characters[id] = {
    name: { en: en.name, fr: fr.name },
    element: en.elementType.replace('ELEMENT_', '').toLowerCase(),
    series: slug,
    icon: en.images.filename_icon,
    // Normal attack, skill, burst. Enka's public store lags new releases; without
    // it the app falls back to ascending skill ids. Costs are the same for all
    // three talents, so only the displayed order can be off.
    skillOrder: enkaEntry?.SkillOrder ?? null,
    ascension,
    talentItems,
  }
}

if (Object.keys(characters).length < 80) fail(`only ${Object.keys(characters).length} characters`)
const elements = new Set(Object.values(characters).map((c) => c.element))
for (const e of elements) {
  if (!['pyro', 'hydro', 'anemo', 'electro', 'dendro', 'cryo', 'geo'].includes(e)) fail(`element ${e}`)
}

await writeFile(
  OUT,
  JSON.stringify({ source: `genshin-db@${gdbVersion} + Enka characters.json`, talentMora, series, materials, characters }) + '\n',
)
console.log(
  `game-data.json: ${Object.keys(characters).length} characters, ${Object.keys(series).length} book series, ${Object.keys(materials).length} materials.` +
    (skipped.length ? ` Skipped: ${skipped.join(', ')}.` : ''),
)
