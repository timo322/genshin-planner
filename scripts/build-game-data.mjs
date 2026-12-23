// Builds src/data/game-data.json from genshin-db (costs, books, domain days,
// FR/EN names), Enka's characters.json (talent skill order per avatar) and,
// for the Travelers, Yatta's per-element talent costs (genshin-db has one
// table per element and misses that Geo's normal attack uses Mondstadt books).
// Run: npm run data. Fails loudly when the data stops matching the app's
// assumptions, instead of shipping wrong plans.
import { createRequire } from 'node:module'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

const require = createRequire(import.meta.url)
const g = require('genshin-db')
const gdbVersion = require('genshin-db/package.json').version

const ENKA_CHARACTERS =
  'https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/gi/avatars.json'
const CACHE = new URL('../.cache/enka-characters.json', import.meta.url)
const YATTA = (key) => `https://gi.yatta.moe/api/v2/en/avatar/${key}`
const OUT = new URL('../src/data/game-data.json', import.meta.url)
// Weapons and the materials only they use: loaded after first paint.
const OUT_WEAPONS = new URL('../src/data/weapons.json', import.meta.url)

// Must match LEVEL_COST in src/lib/game.ts: book cost to go from L to L+1.
const EXPECTED_COST = {
  1: ['teachings', 3], 2: ['guide', 2], 3: ['guide', 4], 4: ['guide', 6], 5: ['guide', 9],
  6: ['philosophies', 4], 7: ['philosophies', 6], 8: ['philosophies', 12], 9: ['philosophies', 16],
}
const TIER_BY_RARITY = { 2: 'teachings', 3: 'guide', 4: 'philosophies' }
const DAY = { Monday: 1, Tuesday: 2, Wednesday: 3, Thursday: 4, Friday: 5, Saturday: 6 }
const TALENT_BOOK = 'Character Talent Material'

/** Fetch JSON and keep a copy in .cache, so the build still runs offline. */
async function cachedJson(url, cache) {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'genshin-planner-build' } })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const text = await res.text()
    await mkdir(new URL('.', cache), { recursive: true })
    await writeFile(cache, text)
    return JSON.parse(text)
  } catch (err) {
    console.warn(`${url} unreachable (${err.message}); using cached copy.`)
    return JSON.parse(await readFile(cache, 'utf8'))
  }
}
const enkaCharacters = () => cachedJson(ENKA_CHARACTERS, CACHE)

const fail = (msg) => {
  throw new Error(`game data check failed: ${msg}`)
}

const enka = await enkaCharacters()
const series = {}
const characters = {}
const skipped = []
/** genshin-db name per character key, for the per-character profile files. */
const gdbNames = new Map()
const materials = {}
const MORA = 202
const CROWN = 104319 // Crown of Insight: rarity 5 like weekly boss drops, but not one
let talentMora = null
/** Talent book item id -> its series and tier, filled as series are found. */
const bookById = {}

/** Remember a material's names and icon once; the app looks items up by id. */
function material(id, nameEn) {
  if (materials[id]) return
  const m = g.materials(nameEn)
  const fr = g.materials(nameEn, { resultLanguage: 'French' })
  if (!m?.images?.filename_icon) fail(`material ${id} ${nameEn} has no icon`)
  materials[id] = { name: { en: m.name, fr: fr?.name ?? m.name }, rarity: m.rarity ?? 1, icon: m.images.filename_icon }
}

const WEAPON_TYPE = { WEAPON_SWORD_ONE_HAND: 'sword', WEAPON_CLAYMORE: 'claymore', WEAPON_POLE: 'polearm', WEAPON_BOW: 'bow', WEAPON_CATALYST: 'catalyst' }
const TRAVELER_SPLASH = { UI_AvatarIcon_PlayerBoy: 'UI_Gacha_AvatarImg_PlayerBoy', UI_AvatarIcon_PlayerGirl: 'UI_Gacha_AvatarImg_PlayerGirl' }
/** Profile page fields: rarity, wish splash art (2048 px, transparent), title, weapon type, region. */
function profile(en, fr) {
  const splash = en.images.filename_gachaSplash ?? TRAVELER_SPLASH[en.images.filename_icon]
  const weapon = WEAPON_TYPE[en.weaponType]
  if (!splash || !weapon || ![4, 5].includes(en.rarity)) fail(`${en.name}: profile data (${splash}, ${en.weaponType}, ${en.rarity})`)
  if (!/^\d+\.\d+$/.test(en.version ?? '')) fail(`${en.name}: release version "${en.version}"`)
  return {
    rarity: en.rarity,
    /** Game version the character was released in, e.g. "7.3". */
    version: en.version,
    splash,
    weapon,
    ...(en.title && { title: { en: en.title, fr: fr?.title || en.title } }),
    ...(en.region && { region: { en: en.region, fr: fr?.region || en.region } }),
  }
}

for (const name of g.characters('names', { matchCategories: true })) {
  const en = g.characters(name)
  const talents = g.talents(name)
  const id = String(en?.id ?? '')
  const enkaEntry = enka[id]
  if (!en || !talents?.costs) {
    skipped.push(name) // Travelers are added below from Yatta; Manekin(a) have no talent data.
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
    bookById[book.m.id] = { tier }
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
  for (const m of Object.values(books)) bookById[m.id].series = slug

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
  gdbNames.set(String(id), name)
  characters[id] = {
    name: { en: en.name, fr: fr.name },
    element: en.elementType.replace('ELEMENT_', '').toLowerCase(),
    series: slug,
    icon: en.images.filename_icon,
    ...profile(en, fr),
    // Normal attack, skill, burst. Enka's public store lags new releases; without
    // it the app falls back to ascending skill ids. Costs are the same for all
    // three talents, so only the displayed order can be off.
    skillOrder: enkaEntry?.SkillOrder ?? null,
    ascension,
    talentItems,
  }
}

// Travelers: one data entry per element, keyed by Enka's avatar id plus skill
// depot (the showcase sends both). Ascension is the same for every element.
const ELEMENT = { Wind: 'anemo', Rock: 'geo', Electric: 'electro', Grass: 'dendro', Water: 'hydro', Fire: 'pyro', Ice: 'cryo' }
const TRAVELERS = { 10000005: 'Aether', 10000007: 'Lumine' }
for (const [key, entry] of Object.entries(enka)) {
  const [avatarId, depot] = key.split('-')
  const who = TRAVELERS[avatarId]
  if (!who || !depot || entry.Element === 'None') continue
  const element = ELEMENT[entry.Element]
  if (!element) fail(`${key}: unknown element ${entry.Element}`)
  const y = (await cachedJson(YATTA(`${avatarId}-${element}`), new URL(`../.cache/yatta-${avatarId}-${element}.json`, import.meta.url))).data
  if (!y?.talent) fail(`${key}: no Yatta talent data`)
  // Yatta lists combat talents with promote tables (normal, skill, burst, in that order).
  const combat = Object.values(y.talent).filter((t) => t.promote?.['2'])
  if (combat.length !== 3) fail(`${key}: ${combat.length} combat talents`)
  const talentPlan = combat.map((t) => {
    const plan = { series: [], items: [] }
    for (let from = 1; from <= 9; from++) {
      const p = t.promote[String(from + 1)]
      if (!p || p.coinCost !== talentMora[from - 1]) fail(`${key} ${t.name} lvl${from + 1} mora ${p?.coinCost}`)
      const entries = Object.entries(p.costItems).map(([id, n]) => [Number(id), n])
      const bookEntry = entries.find(([id]) => bookById[id])
      if (!bookEntry) fail(`${key} ${t.name} lvl${from + 1}: no known talent book`)
      const book = bookById[bookEntry[0]]
      const [wantTier, wantCount] = EXPECTED_COST[from]
      if (book.tier !== wantTier || bookEntry[1] !== wantCount) fail(`${key} ${t.name} lvl${from + 1}: ${bookEntry[1]} ${book.tier}`)
      plan.series.push(book.series)
      plan.items.push(entries.filter(([id]) => id !== bookEntry[0]).map(([id, n]) => {
        material(id, y.items[id]?.name)
        if (materials[id].rarity === 5 && id !== CROWN) materials[id].weekly = true
        return [id, n]
      }))
    }
    return plan
  })
  const base = g.characters(who)
  if (!base?.costs) fail(`${who} has no ascension costs`)
  const ascension = []
  for (let phase = 1; phase <= 6; phase++) {
    const items = base.costs[`ascend${phase}`]
    ascension.push({
      mora: items.find((x) => x.id === MORA)?.count ?? 0,
      items: items.filter((x) => x.id !== MORA).map((x) => (material(x.id, x.name), [x.id, x.count])),
    })
  }
  gdbNames.set(key, `Traveler (${element[0].toUpperCase()}${element.slice(1)})`)
  characters[key] = {
    name: { en: base.name, fr: g.characters(who, { resultLanguage: 'French' }).name },
    element,
    series: talentPlan[1].series[0],
    icon: base.images.filename_icon,
    ...profile(base, g.characters(who, { resultLanguage: 'French' })),
    skillOrder: entry.SkillOrder ?? null,
    ascension,
    talentItems: talentPlan[1].items,
    talentPlan,
  }
}
skipped.splice(0, skipped.length, ...skipped.filter((n) => !Object.values(TRAVELERS).includes(n)))

// Book crafting (3 -> 1): same mora for every series; the app keeps one value per tier.
const bookCraftMora = { guide: null, philosophies: null }
for (const s of Object.values(series)) {
  for (const tier of ['guide', 'philosophies']) {
    const craft = g.crafts(s.tiers[tier].en)
    if (craft?.recipe?.[0]?.count !== 3) fail(`${s.tiers[tier].en}: not crafted 3 for 1`)
    bookCraftMora[tier] ??= craft.moraCost
    if (craft.moraCost !== bookCraftMora[tier]) fail(`${s.tiers[tier].en}: craft mora ${craft.moraCost}`)
  }
}

// Weapons: ascension costs per phase (4 phases for 1-2 star weapons, 6 above),
// and the weekdays of each weapon domain material, encoded like book series.
const weapons = {}
const WEAPON_MAT = 'Weapon Ascension Material'
for (const name of g.weapons('names', { matchCategories: true })) {
  const w = g.weapons(name)
  if (!w?.costs || !w.images?.filename_icon) continue
  const phases = Object.keys(w.costs).filter((k) => /^ascend\d$/.test(k)).length
  if (phases !== (w.rarity <= 2 ? 4 : 6)) fail(`${name}: ${phases} ascension phases`)
  const ascension = []
  for (let phase = 1; phase <= phases; phase++) {
    const items = w.costs[`ascend${phase}`]
    ascension.push({
      mora: items.find((x) => x.id === MORA)?.count ?? 0,
      items: items.filter((x) => x.id !== MORA).map((x) => {
        material(x.id, x.name)
        const m = g.materials(x.name)
        if (m?.typeText === WEAPON_MAT && !materials[x.id].days) {
          const days = (m.daysOfWeek ?? []).filter((d) => d !== 'Sunday').map((d) => DAY[d])
          if (days.length !== 2 || days.some((d) => !d)) fail(`${x.name} days ${m.daysOfWeek}`)
          materials[x.id].days = days
        }
        return [x.id, x.count]
      }),
    })
  }
  const fr = g.weapons(name, { resultLanguage: 'French' })
  weapons[w.id] = { name: { en: w.name, fr: fr?.name ?? w.name }, rarity: w.rarity, icon: w.images.filename_icon, ascension }
}
if (Object.keys(weapons).length < 150) fail(`only ${Object.keys(weapons).length} weapons`)

// Alchemy: an item made from 3 of the tier below (gems, enemy drops). The app
// carries a lower tier's surplus up, as it does for books.
for (const [id, m] of Object.entries(materials)) {
  const craft = g.crafts(m.name.en)
  const recipe = craft?.recipe
  if (recipe?.length === 1 && recipe[0].count === 3) {
    m.from = recipe[0].id
    m.fromMora = craft.moraCost ?? 0
  }
  else if (recipe && recipe.length === 1) fail(`${m.name.en}: craft from ${recipe[0].count}, app assumes 3`)
}

if (Object.keys(characters).length < 80) fail(`only ${Object.keys(characters).length} characters`)
const elements = new Set(Object.values(characters).map((c) => c.element))
for (const e of elements) {
  if (!['pyro', 'hydro', 'anemo', 'electro', 'dendro', 'cryo', 'geo'].includes(e)) fail(`element ${e}`)
}

// Split materials: what characters use (with whole fusion chains) stays in the
// main file; weapon-only items go with the weapons.
const characterItems = new Set()
for (const c of Object.values(characters)) {
  for (const p of c.ascension) for (const [id] of p.items) characterItems.add(id)
  for (const level of c.talentItems) for (const [id] of level) characterItems.add(id)
  for (const t of c.talentPlan ?? []) for (const level of t.items) for (const [id] of level) characterItems.add(id)
}
for (let grew = true; grew; ) {
  grew = false
  for (const [id, m] of Object.entries(materials)) {
    if (!m.from) continue
    const up = characterItems.has(Number(id)), down = characterItems.has(m.from)
    if (up !== down) { characterItems.add(Number(id)); characterItems.add(m.from); grew = true }
  }
}
const pick = (keep) => Object.fromEntries(Object.entries(materials).filter(([id]) => keep(characterItems.has(Number(id)))))
await writeFile(
  OUT,
  JSON.stringify({ source: `genshin-db@${gdbVersion} + Enka characters.json`, talentMora, bookCraftMora, series, materials: pick((c) => c), characters }) + '\n',
)
await writeFile(OUT_WEAPONS, JSON.stringify({ weapons, materials: pick((c) => !c) }) + '\n')
console.log(
  `game-data.json: ${Object.keys(characters).length} characters, ${Object.keys(weapons).length} weapons, ${Object.keys(series).length} book series, ${Object.keys(materials).length} materials.` +
    (skipped.length ? ` Skipped: ${skipped.join(', ')}.` : ''),
)

// Profile page data, one lazily loaded file per character (constellations and
// combat talent names), plus every weapon's passive for the signature weapon.
const OUT_PROFILES = new URL('../src/data/profiles/', import.meta.url)
const OUT_WEAPON_FX = new URL('../src/data/weapon-effects.json', import.meta.url)
const both = (name, kind) => {
  const en = g[kind](name), fr = g[kind](name, { resultLanguage: 'French' })
  if (!en) fail(`${name}: no ${kind}`)
  return (pick) => ({ en: pick(en), fr: pick(fr ?? en) || pick(en) })
}
// Damage rows of each combat talent, for the damage calculator. A label is
// "Name|template": the template holds {paramN:FORMAT} tokens, each followed by
// the stat it scales on ("Max HP", "DEF", "Elemental Mastery"; ATK when none)
// and an optional hit count ("×3"). "a/b" lists alternatives (low/high plunge).
const NOT_DAMAGE = /cost|duration|\bcd\b|cooldown|interval|regenerat|heal|shield|absorption|stamina|increase|bonus|reduction|limit|energy|stack|count|range|threshold|resistance|decrease|consumption|charges|speed|radius|max|buff|duration|movement/i
const IS_DAMAGE = /dmg|attack|shot|plunge|hit/i
const TOKEN = /\{(param\d+):([A-Z0-9]+)\}\s*(Max HP|HP|DEF|ATK|Elemental Mastery)?\s*(?:[×x*]\s*(\d+))?/g
const STAT_OF = { 'Max HP': 'hp', HP: 'hp', DEF: 'def', ATK: 'atk', 'Elemental Mastery': 'em' }
function parseVariant(tpl, params) {
  const parts = []
  for (const m of tpl.matchAll(TOKEN)) {
    const values = params[m[1]]
    if (!values) return null
    parts.push({
      stat: m[2].includes('P') ? STAT_OF[m[3] ?? 'ATK'] : 'flat',
      hits: m[4] ? Number(m[4]) : 1,
      v: values.map((x) => Math.round(x * 1e5) / 1e5),
    })
  }
  // A damage value always scales on a stat; a flat-only template is not damage.
  return parts.some((p) => p.stat !== 'flat') ? parts : null
}
function scalingOf(en, fr) {
  return ['combat1', 'combat2', 'combat3'].map((k) => {
    const a = en?.[k]?.attributes
    if (!a) return []
    const frLabels = fr?.[k]?.attributes?.labels ?? []
    const rows = []
    a.labels.forEach((label, i) => {
      const [name, tpl] = label.split('|')
      if (!tpl || !IS_DAMAGE.test(name) || NOT_DAMAGE.test(name)) return
      const variants = tpl.split('/').map((v) => parseVariant(v, a.parameters))
      if (!variants.length || variants.some((v) => !v)) return
      rows.push({ name: { en: name, fr: (frLabels[i] ?? '').split('|')[0] || name }, variants })
    })
    return rows
  })
}
function consTalentOf(name) {
  const t = g.talents(name)
  const c = g.constellations(name)
  if (!t || !c) return null
  const names = ['combat1', 'combat2', 'combat3'].map((k) => t[k]?.name)
  return ['c3', 'c5'].map((k) => {
    const text = c[k]?.description ?? ''
    const i = names.findIndex((n) => n && text.includes(n))
    return i < 0 ? null : i
  })
}
function paramsOf(t) {
  return ['combat1', 'combat2', 'combat3'].map((k) => {
    const a = t?.[k]?.attributes
    const out = {}
    a?.labels.forEach((label) => {
      const [name, tpl] = label.split('|')
      const ids = [...(tpl ?? '').matchAll(/\{(param\d+):/g)].map((m) => m[1])
      if (!ids.length) return
      out[name] = ids.map((id) => (a.parameters[id] ?? []).map((x) => Math.round(x * 1e5) / 1e5))
    })
    return out
  })
}
// Base HP/ATK/DEF and the ascension stat at each level step, for the team
// calculator's build editor: [level, ascension, hp, atk, def, special]. The
// special stat is in game units (EM raw, percent stats in %).
const LEVEL_STEPS = [[1, 0], [20, 0], [20, 1], [40, 1], [40, 2], [50, 2], [50, 3], [60, 3], [60, 4], [70, 4], [70, 5], [80, 5], [80, 6], [90, 6]]
const r2 = (x) => Math.round(x * 100) / 100
function baseStatsOf(key, name) {
  const c = g.characters(name) ?? (key.startsWith('10000007') ? g.characters('Lumine') : g.characters('Aether'))
  if (!c?.stats) return null
  const sub = c.substatType
  const pct = sub !== 'FIGHT_PROP_ELEMENT_MASTERY'
  return {
    sub,
    levels: LEVEL_STEPS.map(([lv, asc]) => {
      const st = c.stats(lv, asc === (lv === 1 ? 0 : LEVEL_STEPS.find(([l]) => l === lv)[1]) ? '-' : '+')
      return [lv, asc, r2(st.hp), r2(st.attack), r2(st.defense), r2(pct ? st.specialized * 100 : st.specialized)]
    }),
  }
}
await mkdir(OUT_PROFILES, { recursive: true })
for (const key of Object.keys(characters)) {
  const name = gdbNames.get(key)
  if (!name) fail(`${key}: no genshin-db name`)
  const cons = both(name, 'constellations')
  const tal = both(name, 'talents')
  const enCons = g.constellations(name)
  const profile = {
    talents: ['combat1', 'combat2', 'combat3'].map((k) => tal((t) => t[k]?.name)),
    scaling: scalingOf(g.talents(name), g.talents(name, { resultLanguage: 'French' })),
    // Every talent row's first value per level (buffs, bonuses, durations),
    // by English label: the kits read non-damage numbers from here.
    params: paramsOf(g.talents(name)),
    // Talent (0..2) whose level C3 and C5 raise by 3, read from their text.
    consTalent: consTalentOf(name),
    base: baseStatsOf(key, name),
    // Enka's proud-skill group per combat talent: the key of the extra
    // levels constellations add (proudSkillExtraLevelMap).
    proud: (enka[key]?.SkillOrder ?? []).map((id) => enka[key]?.ProudMap?.[id] ?? null),
    constellations: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'].map((c) => ({
      name: cons((x) => x[c]?.name),
      text: cons((x) => x[c]?.description),
      icon: enCons.images?.[`filename_${c}`] ?? null,
    })),
  }
  if (profile.constellations.some((c) => !c.name.en || !c.text.en)) fail(`${key}: incomplete constellations`)
  await writeFile(new URL(`${key}.json`, OUT_PROFILES), JSON.stringify(profile) + '\n')
}
const weaponFx = {}
for (const name of g.weapons('names', { matchCategories: true })) {
  const en = g.weapons(name), fr = g.weapons(name, { resultLanguage: 'French' })
  if (!en?.r1?.description || !weapons[en.id]) continue
  weaponFx[en.id] = { name: { en: en.effectName, fr: fr?.effectName || en.effectName }, text: { en: en.r1.description, fr: fr?.r1?.description || en.r1.description } }
}
await writeFile(OUT_WEAPON_FX, JSON.stringify(weaponFx) + '\n')
// Level 90 (70 for 1-2★) stats of every weapon, for the calculator's weapon
// swap: base ATK and the secondary stat, as FIGHT_PROP_* with the value the
// game shows (percent stats in %).
const WTYPE = { WEAPON_SWORD_ONE_HAND: 'sword', WEAPON_CLAYMORE: 'claymore', WEAPON_POLE: 'polearm', WEAPON_BOW: 'bow', WEAPON_CATALYST: 'catalyst' }
const weaponStats = {}
for (const name of g.weapons('names', { matchCategories: true })) {
  const w = g.weapons(name)
  if (!w || !weapons[w.id] || !WTYPE[w.weaponType]) continue
  const st = w.stats(w.rarity <= 2 ? 70 : 90, '+')
  const sub = w.mainStatType && w.mainStatType !== 'FIGHT_PROP_NONE'
    ? { prop: w.mainStatType, value: Math.round((w.mainStatType === 'FIGHT_PROP_ELEMENT_MASTERY' ? st.specialized : st.specialized * 100) * 100) / 100 }
    : null
  weaponStats[w.id] = { type: WTYPE[w.weaponType], atk: Math.round(st.attack * 100) / 100, ...(sub && { sub }) }
}
await writeFile(new URL('../src/data/weapon-stats.json', import.meta.url), JSON.stringify(weaponStats) + '\n')
console.log(`profiles: ${Object.keys(characters).length} files, weapon effects: ${Object.keys(weaponFx).length}.`)

// Artifact sets: names, set bonuses and the flower icon (circlet for the
// one-piece "Prayers" sets), for the guides' recommended sets and the
// artifacts a showcased character wears. Lazily loaded.
const OUT_ARTIFACTS = new URL('../src/data/artifacts.json', import.meta.url)
const artifactSets = {}
for (const name of g.artifacts('names', { matchCategories: true })) {
  const en = g.artifacts(name), fr = g.artifacts(name, { resultLanguage: 'French' }) ?? en
  const icon = en.images?.filename_flower ?? en.images?.filename_circlet
  if (!icon) fail(`${name}: artifact set without icon`)
  const fx = (k) => (en[k] ? { en: en[k], fr: fr[k] || en[k] } : undefined)
  artifactSets[en.id] = {
    name: { en: en.name, fr: fr.name || en.name },
    rarity: Math.max(...en.rarityList),
    icon,
    ...(fx('effect1Pc') && { e1: fx('effect1Pc') }),
    ...(fx('effect2Pc') && { e2: fx('effect2Pc') }),
    ...(fx('effect4Pc') && { e4: fx('effect4Pc') }),
  }
}
await writeFile(OUT_ARTIFACTS, JSON.stringify(artifactSets) + '\n')
console.log(`artifacts: ${Object.keys(artifactSets).length} sets.`)

// Banner history: how many times each 5★ character was featured and when
// their last banner ended, from paimon.moe's banner list (community data).
// The file is JavaScript: it is read as text, never run.
const PAIMON_BANNERS = 'https://raw.githubusercontent.com/MadeBaruna/paimon-moe/main/src/data/banners.js'
const bannersJs = await fetch(PAIMON_BANNERS).then((r) => (r.ok ? r.text() : Promise.reject(new Error(`banners ${r.status}`))))
const charSection = bannersJs.slice(bannersJs.indexOf('characters: ['), bannersJs.indexOf('weapons: ['))
const slug = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')
const bySlug = new Map()
for (const [key, c] of Object.entries(characters)) {
  if (key.includes('-') || c.rarity !== 5) continue
  bySlug.set(slug(c.name.en), key)
  const last = c.name.en.split(' ').pop()
  if (!bySlug.has(slug(last))) bySlug.set(slug(last), key)
}
const history = {}
// Each banner object: an `end: 'YYYY-MM-DD hh:mm:ss'` then `featured: ['a', 'b']`.
for (const m of charSection.matchAll(/end:\s*'(\d{4}-\d{2}-\d{2})[^']*'[\s\S]*?featured:\s*\[([^\]]*)\]/g)) {
  const end = m[1]
  for (const f of m[2].matchAll(/'([a-z0-9_]+)'/g)) {
    const key = bySlug.get(f[1]) ?? bySlug.get(f[1].split('_').pop())
    if (!key) continue
    const h = (history[key] ??= { runs: 0, last: '', ends: new Set() })
    // Split banners of one phase share an end date: count the phase once.
    if (h.ends.has(end)) continue
    h.ends.add(end)
    h.runs++
    if (end > h.last) h.last = end
  }
}
if (Object.keys(history).length < 40) fail(`banner history: only ${Object.keys(history).length} characters matched`)
for (const h of Object.values(history)) delete h.ends
await writeFile(new URL('../src/data/banner-history.json', import.meta.url), JSON.stringify(history) + '\n')
console.log(`banner history: ${Object.keys(history).length} characters.`)

// Weapon passives as calculator effects, parsed from genshin-db's effect
// template ("Increases ATK by {0}") and the values of R1..R5. One entry per
// sentence; sentences with a condition ("When", "After"…) are still counted
// (full uptime, max stacks) and the calculator lets the user switch them off.
const STAT_RULES = [
  [/all elemental dmg bonus|elemental dmg bonus/i, 'allDmg'],
  [/(?:normal and charged attack|normal attack and charged attack) dmg/i, 'dmg:normal,charged'],
  [/elemental skill and elemental burst dmg/i, 'dmg:skill,burst'],
  [/normal attack dmg/i, 'dmg:normal'],
  [/charged attack dmg/i, 'dmg:charged'],
  [/plunging attack dmg/i, 'dmg:plunge'],
  [/elemental skill dmg/i, 'dmg:skill'],
  [/elemental burst dmg/i, 'dmg:burst'],
  [/elemental skill crit rate/i, 'cr:skill'],
  [/elemental burst crit rate/i, 'cr:burst'],
  [/charged attack crit rate/i, 'cr:charged'],
  [/crit rate/i, 'cr'],
  [/crit dmg/i, 'cd'],
  [/elemental mastery/i, 'em'],
  [/energy recharge/i, 'er'],
  [/\bdef\b/i, 'def'],
  [/max hp|\bhp\b/i, 'hp'],
  [/\batk\b/i, 'atk'],
  [/\bdmg\b/i, 'allDmg'],
]
const pctOf = (v) => (typeof v === 'string' && v.endsWith('%') ? Number(v.slice(0, -1)) / 100 : Number(v))
const weaponMods = {}
for (const wname of g.weapons('names', { matchCategories: true })) {
  const w = g.weapons(wname)
  if (!w || !weapons[w.id] || !w.effectTemplateRaw || !w.r1?.values) continue
  const tpl = w.effectTemplateRaw.replace(/<[^>]+>/g, '')
  const refs = [w.r1, w.r2, w.r3, w.r4, w.r5].map((r) => r?.values ?? w.r1.values)
  const sentences = tpl.split(/(?<=\.)\s+/).filter(Boolean)
  const out = []
  for (const sentence of sentences) {
    const stackM = /max(?:imum)?(?: of)? (\d+) stacks|up to (\d+) (?:stacks|times)|stack(?:s)? up to (\d+) times|(\d+) stacks max/i.exec(sentence)
    const stacks = stackM ? Number(stackM[1] ?? stackM[2] ?? stackM[3] ?? stackM[4]) : 1
    // "DMG increased by 40% of DEF": flat damage from a stat, not a DMG %; skipped.
    const flatFromStat = /by (?:an additional )?\{\d+\} of (?:the wielder's |their |its |the equipping character's )?(?:max hp|def|atk|elemental mastery)/i.test(sentence)
    const effects = []
    // "X based on {1} of the wielder's Max HP": a stat from another stat.
    const from = /(ATK|Elemental Mastery)[^.{]*?based on \{(\d+)\} of the wielder's (Max HP|Elemental Mastery|Energy Recharge|DEF)/i.exec(sentence)
    if (flatFromStat && !from) continue
    if (from) {
      effects.push({ k: from[1].toLowerCase().startsWith('atk') ? 'atkFrom' : 'emFrom', from: { 'max hp': 'hp', 'elemental mastery': 'em', 'energy recharge': 'er', def: 'def' }[from[3].toLowerCase()], i: Number(from[2]) })
    } else {
      // Every "<stat> ... by {i}" / "{i} <stat>" pair in the sentence.
      for (const m of sentence.matchAll(/([A-Za-z][A-Za-z '/]*?)\s+(?:is |are )?(?:increased |increases |boosted )?by \{(\d+)\}|\{(\d+)\}\s+(?:bonus )?([A-Za-z][A-Za-z ]*?)(?= for| and|,|\.|$)/g)) {
        const label = (m[1] ?? m[4] ?? '').trim()
        const i = Number(m[2] ?? m[3])
        const rule = STAT_RULES.find(([re]) => re.test(label))
        if (!rule) continue
        effects.push({ k: rule[1], i })
      }
    }
    if (!effects.length) continue
    const conditional = /\b(when|after|upon|within|while|if|for \d|every|each|stack|hits? an opponent|on hit)\b/i.test(sentence)
    out.push({
      text: sentence,
      conditional,
      stacks,
      effects: effects.map((e) => ({ ...e, v: refs.map((r) => pctOf(r[e.i])) })).filter((e) => e.v.every((x) => Number.isFinite(x))),
    })
    if (!out.at(-1).effects.length) out.pop()
  }
  if (out.length) weaponMods[w.id] = out
}
await writeFile(new URL('../src/data/weapon-mods.json', import.meta.url), JSON.stringify(weaponMods) + '\n')
console.log(`weapon mods: ${Object.keys(weaponMods).length} weapons.`)

