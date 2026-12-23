import type { Showcase } from '../lib/gameData'

/**
 * Demo account for "Try with sample data": real characters, invented levels.
 * Skill ids are each character's [normal, skill, burst] from Enka's store.
 */
export const SAMPLE_UID = '700000001'

const phase = (level: number) => Math.max(0, (level - 30) / 10)
const entry = (id: number, level: number, skillIds: number[], talents: number[], weapon: [number, number], depot?: number) => ({
  id, depot, level, ascension: phase(level),
  weapon: { id: weapon[0], level: weapon[1], ascension: phase(weapon[1]) },
  skills: Object.fromEntries(skillIds.map((s, i) => [s, talents[i]])),
})

type Artifact = NonNullable<Showcase['characters'][number]['artifacts']>[number]
const piece = (set: number, slot: Artifact['slot'], icon: number, main: [string, number], subs: [string, number][]): Artifact => ({
  set, slot, rarity: 5, level: 20, icon: `UI_RelicIcon_${set}_${icon}`,
  main: { prop: `FIGHT_PROP_${main[0]}`, value: main[1] },
  subs: subs.map(([p, v]) => ({ prop: `FIGHT_PROP_${p}`, value: v })),
})
/** Nahida in 4pc Deepwood Memories, a typical EM build. */
const NAHIDA_ARTIFACTS: Artifact[] = [
  piece(15025, 'flower', 4, ['HP', 4780], [['ELEMENT_MASTERY', 40], ['CRITICAL', 7.0], ['CRITICAL_HURT', 13.2], ['ATTACK_PERCENT', 5.3]]),
  piece(15025, 'plume', 2, ['ATTACK', 311], [['CRITICAL', 9.7], ['ELEMENT_MASTERY', 23], ['CHARGE_EFFICIENCY', 11.0], ['CRITICAL_HURT', 7.8]]),
  piece(15025, 'sands', 5, ['ELEMENT_MASTERY', 187], [['CRITICAL_HURT', 20.2], ['CRITICAL', 3.5], ['ATTACK', 33], ['HP_PERCENT', 4.7]]),
  piece(15025, 'goblet', 1, ['GRASS_ADD_HURT', 46.6], [['ELEMENT_MASTERY', 44], ['CRITICAL', 6.2], ['DEFENSE', 21], ['CRITICAL_HURT', 14.0]]),
  piece(15025, 'circlet', 3, ['CRITICAL', 31.1], [['CRITICAL_HURT', 19.4], ['ELEMENT_MASTERY', 35], ['ATTACK_PERCENT', 4.1], ['HP', 269]]),
]

/** Nahida's character-screen stats with that build and Kagura's Verity R1 (calculator demo). */
const NAHIDA_COMBAT = {
  stats: { '1': 10360, '4': 907, '7': 630, '2000': 15896, '2001': 1336, '2002': 651, '20': 0.625, '22': 1.908, '23': 1.11, '26': 0, '28': 444, '30': 0, '43': 0.616 },
  cons: 0,
  extra: {},
}
const KAGURA = { refine: 1, stats: [{ prop: 'FIGHT_PROP_BASE_ATTACK', value: 608 }, { prop: 'FIGHT_PROP_CRITICAL_HURT', value: 66.2 }] }

export const SAMPLE_SHOWCASE: Showcase = {
  uid: SAMPLE_UID,
  nickname: 'Demo',
  characters: [
    entry(10000087, 80, [10871, 10872, 10875], [6, 8, 6], [14514, 70]), // Neuvillette, Tome of the Eternal Flow
    entry(10000054, 90, [10541, 10542, 10545], [9, 7, 7], [14506, 90]), // Kokomi, Everlasting Moonglow
    entry(10000026, 90, [10261, 10262, 10265], [9, 9, 5], [13505, 90]), // Xiao, Primordial Jade Winged-Spear
    entry(10000029, 70, [10291, 10292, 10295], [4, 4, 4], [14413, 60]), // Klee, Dodoco Tales
    entry(10000089, 90, [10891, 10892, 10895], [7, 8, 8], [11401, 80]), // Furina, Favonius Sword
    { ...entry(10000073, 90, [10731, 10732, 10735], [6, 9, 9], [14509, 90]), ...NAHIDA_COMBAT, weapon: { id: 14509, level: 90, ascension: 6, ...KAGURA }, artifacts: NAHIDA_ARTIFACTS }, // Nahida, Kagura's Verity
    entry(10000032, 80, [10321, 10322, 10323], [2, 8, 6], [11405, 70]), // Bennett, Lion's Roar
    entry(10000005, 80, [100545, 10077, 10078], [6, 6, 4], [11509, 80], 506), // Aether, Geo, Mistsplitter Reforged
  ],
}
