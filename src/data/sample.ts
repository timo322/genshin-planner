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

export const SAMPLE_SHOWCASE: Showcase = {
  uid: SAMPLE_UID,
  nickname: 'Demo',
  characters: [
    entry(10000087, 80, [10871, 10872, 10875], [6, 8, 6], [14514, 70]), // Neuvillette, Tome of the Eternal Flow
    entry(10000054, 90, [10541, 10542, 10545], [9, 7, 7], [14506, 90]), // Kokomi, Everlasting Moonglow
    entry(10000026, 90, [10261, 10262, 10265], [9, 9, 5], [13505, 90]), // Xiao, Primordial Jade Winged-Spear
    entry(10000029, 70, [10291, 10292, 10295], [4, 4, 4], [14413, 60]), // Klee, Dodoco Tales
    entry(10000089, 90, [10891, 10892, 10895], [7, 8, 8], [11401, 80]), // Furina, Favonius Sword
    entry(10000073, 90, [10731, 10732, 10735], [6, 9, 9], [14509, 90]), // Nahida, Kagura's Verity
    entry(10000032, 80, [10321, 10322, 10323], [2, 8, 6], [11405, 70]), // Bennett, Lion's Roar
    entry(10000005, 80, [100545, 10077, 10078], [6, 6, 4], [11509, 80], 506), // Aether, Geo, Mistsplitter Reforged
  ],
}
