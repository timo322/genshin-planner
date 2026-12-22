import type { Showcase } from '../lib/gameData'

/**
 * Demo account for "Try with sample data": real characters, invented levels.
 * Skill ids are each character's [normal, skill, burst] from Enka's store.
 */
export const SAMPLE_UID = '700000001'

const entry = (id: number, level: number, skillIds: number[], talents: number[], depot?: number) => ({
  id, depot, level, ascension: Math.max(0, (level - 30) / 10),
  skills: Object.fromEntries(skillIds.map((s, i) => [s, talents[i]])),
})

export const SAMPLE_SHOWCASE: Showcase = {
  uid: SAMPLE_UID,
  nickname: 'Demo',
  characters: [
    entry(10000087, 80, [10871, 10872, 10875], [6, 8, 6]), // Neuvillette
    entry(10000054, 90, [10541, 10542, 10545], [9, 7, 7]), // Kokomi
    entry(10000026, 90, [10261, 10262, 10265], [9, 9, 5]), // Xiao
    entry(10000029, 70, [10291, 10292, 10295], [4, 4, 4]), // Klee
    entry(10000089, 90, [10891, 10892, 10895], [7, 8, 8]), // Furina
    entry(10000073, 90, [10731, 10732, 10735], [6, 9, 9]), // Nahida
    entry(10000032, 80, [10321, 10322, 10323], [2, 8, 6]), // Bennett
    entry(10000005, 80, [100545, 10077, 10078], [6, 6, 4], 506), // Aether, Geo
  ],
}
