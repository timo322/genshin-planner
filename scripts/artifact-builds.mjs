// Recommended artifact sets per character, merged into the guides by
// scripts/build-guides.mjs. Best first. Each entry: [sets, impact, note?]
//   'Set Name'          4-piece set
//   'Set A + Set B'     2-piece + 2-piece of two named sets
//   'mix: atk em er'    2 + 2 from any sets giving these bonuses
//                       (atk, em, er, hp, def, heal, el = own element DMG, phys, burst)
// impact: key (the set to farm) | high | mid | low. note: [fr, en].
// Sets for characters from 5.5 on come from the KQM quick guides (read
// 2026-12); older ones follow the long-standing community consensus.
// Characters left out show no set list (their source states none yet).

const SUPPORT_NO = 'Noblesse Oblige'
const SCROLL = 'Scroll of the Hero of Cinder City'
const TOTM = 'Tenacity of the Millelith'

export default {
  // ---- Mondstadt ----
  Jean: [['Viridescent Venerer', 'key'], ['Ocean-Hued Clam', 'mid', ['Version soin.', 'Healer build.']], ['mix: atk el', 'low']],
  Lisa: [['Gilded Dreams', 'key', ['Pour l’Aggravate.', 'For Aggravate.']], ['Thundering Fury', 'high'], [SUPPORT_NO, 'mid', ['En soutien.', 'As a support.']]],
  Barbara: [['Ocean-Hued Clam', 'key'], [TOTM, 'mid'], ['mix: hp heal', 'mid']],
  Kaeya: [['Blizzard Strayer', 'key'], ['Emblem of Severed Fate', 'high'], ['mix: atk el', 'mid']],
  Diluc: [['Crimson Witch of Flames', 'key'], ['Gladiator\'s Finale', 'mid'], ['mix: atk el', 'mid']],
  Razor: [['Pale Flame', 'key'], ['Bloodstained Chivalry', 'high'], ['mix: phys atk', 'mid']],
  Amber: [['Crimson Witch of Flames', 'key'], ['Wanderer\'s Troupe', 'mid'], ['mix: atk el', 'mid']],
  Venti: [['Viridescent Venerer', 'key'], ['mix: em er', 'low']],
  Klee: [['Crimson Witch of Flames', 'key'], ['Wanderer\'s Troupe', 'mid'], ['mix: atk el', 'mid']],
  Fischl: [['Golden Troupe', 'key'], ['Thundering Fury', 'high', ['Pour l’Aggravate.', 'For Aggravate.']], ['Gilded Dreams', 'mid'], ['mix: atk el', 'mid']],
  Bennett: [[SUPPORT_NO, 'key', ['Toujours en soutien : +20 % d’ATQ pour l’équipe.', 'Always as support: +20% ATK for the team.']], ['Instructor', 'low', ['Si un autre membre porte déjà l’Ancien rituel royal : +120 de maîtrise pour l’équipe.', 'If a teammate already holds Noblesse: +120 Mastery for the team.']]],
  Noelle: [['Husk of Opulent Dreams', 'key'], ['Retracing Bolide', 'mid'], ['mix: def el', 'mid']],
  Diona: [[SUPPORT_NO, 'key'], [TOTM, 'high'], ['Instructor', 'low']],
  Mona: [['Emblem of Severed Fate', 'key'], [SUPPORT_NO, 'high'], [TOTM, 'mid']],
  Sucrose: [['Viridescent Venerer', 'key'], ['Instructor', 'low']],
  Rosaria: [[SUPPORT_NO, 'key'], ['Blizzard Strayer', 'high'], ['Emblem of Severed Fate', 'mid']],
  Eula: [['Pale Flame', 'key'], ['Bloodstained Chivalry + Pale Flame', 'high']],
  Albedo: [['Husk of Opulent Dreams', 'key'], ['Golden Troupe', 'high'], ['Archaic Petra', 'mid']],
  Mika: [[SUPPORT_NO, 'key'], [TOTM, 'high'], ['Instructor', 'low']],
  Dahlia: [[SUPPORT_NO, 'key', ['Son déchaînement sert à chaque rotation.', 'Her Burst is used every rotation.']], [SCROLL, 'high', ['Pour les persos qui ne montent pas avec l’ATQ (Neuvillette, Mualani).', 'For non-ATK scalers (Neuvillette, Mualani).']], ['Archaic Petra', 'mid', ['Avec un Geo dans l’équipe.', 'With a Geo teammate.']], ['mix: hp er', 'low']],
  Durin: [['A Day Carved From Rising Winds', 'key', ['Le meilleur pour ses propres dégâts.', 'Best for his own damage.']], ['Celestial Gift', 'high', ['Le meilleur en soutien.', 'Best as a support.']], [SUPPORT_NO, 'high'], ['Noblesse Oblige + Crimson Witch of Flames', 'mid', ['En attendant Rising Winds.', 'While farming Rising Winds.']]],
  Varka: [['A Day Carved From Rising Winds', 'key'], ['Marechaussee Hunter', 'high', ['Avec Furina.', 'With Furina.']], ['Scarlet Proof', 'mid', ['Équipes Stellar Swirl.', 'Stellar Swirl teams.']], ['Shimenawa\'s Reminiscence', 'mid'], ['mix: atk el', 'low']],

  // ---- Liyue ----
  Xiangling: [['Emblem of Severed Fate', 'key'], ['mix: atk er el', 'mid']],
  Beidou: [['Emblem of Severed Fate', 'key'], ['mix: atk er el', 'mid']],
  Xingqiu: [['Emblem of Severed Fate', 'key'], ['mix: atk er el', 'mid']],
  Xiao: [['Vermillion Hereafter', 'key'], ['Marechaussee Hunter', 'high', ['Avec Furina.', 'With Furina.']], ['mix: atk el', 'mid']],
  Ningguang: [['Archaic Petra', 'mid'], ['mix: el atk', 'key', ['2 Petra + 2 Glad : le plus simple et le plus fort.', '2 Petra + 2 ATK: simplest and strongest.']], ['Husk of Opulent Dreams', 'mid']],
  Zhongli: [[TOTM, 'key'], ['Archaic Petra', 'high'], [SUPPORT_NO, 'mid'], ['mix: hp', 'mid']],
  Qiqi: [['Ocean-Hued Clam', 'key'], ['mix: heal atk', 'mid']],
  Chongyun: [[SUPPORT_NO, 'key'], ['Blizzard Strayer', 'high'], ['Emblem of Severed Fate', 'mid']],
  Ganyu: [['Wanderer\'s Troupe', 'key', ['Melt.', 'Melt.']], ['Blizzard Strayer', 'key', ['Freeze.', 'Freeze.']], ['mix: atk el', 'mid']],
  Keqing: [['Thundering Fury', 'key', ['Pour l’Aggravate.', 'For Aggravate.']], ['Gilded Dreams', 'high'], ['mix: atk el', 'mid']],
  Xinyan: [[SUPPORT_NO, 'key'], ['Pale Flame', 'mid', ['Version physique.', 'Physical build.']]],
  'Hu Tao': [['Crimson Witch of Flames', 'key'], ['Shimenawa\'s Reminiscence', 'high'], ['Marechaussee Hunter', 'mid'], ['mix: hp em', 'mid']],
  Tartaglia: [['Nymph\'s Dream', 'key'], ['Heart of Depth', 'high'], ['mix: atk el', 'mid']],
  Yanfei: [['Crimson Witch of Flames', 'key'], ['Wanderer\'s Troupe', 'mid'], ['mix: atk el', 'mid']],
  Shenhe: [[SUPPORT_NO, 'key'], ['Blizzard Strayer', 'mid'], ['mix: atk er', 'mid']],
  'Yun Jin': [['Husk of Opulent Dreams', 'key'], [SUPPORT_NO, 'high'], ['mix: def er', 'mid']],
  Yelan: [['Emblem of Severed Fate', 'key'], ['mix: hp er el', 'mid']],
  Yaoyao: [['Deepwood Memories', 'key'], ['Ocean-Hued Clam', 'mid'], [TOTM, 'mid']],
  Baizhu: [['Deepwood Memories', 'key'], ['Ocean-Hued Clam', 'high'], [TOTM, 'mid']],
  Xianyun: [['Viridescent Venerer', 'key'], ['Song of Days Past', 'high'], [SUPPORT_NO, 'mid']],
  Gaming: [['Crimson Witch of Flames', 'key'], ['Marechaussee Hunter', 'high', ['Avec Furina.', 'With Furina.']], ['mix: atk el em', 'mid']],
  'Lan Yan': [['Viridescent Venerer', 'key'], [SCROLL, 'high'], [TOTM, 'mid']],

  // ---- Inazuma ----
  'Kamisato Ayaka': [['Blizzard Strayer', 'key'], ['mix: atk el', 'mid']],
  'Kaedehara Kazuha': [['Viridescent Venerer', 'key'], ['mix: em', 'low']],
  Yoimiya: [['Shimenawa\'s Reminiscence', 'key'], ['Echoes of an Offering', 'high'], ['mix: atk el', 'mid']],
  Thoma: [['Emblem of Severed Fate', 'key'], [TOTM, 'high'], ['mix: hp er', 'mid']],
  'Raiden Shogun': [['Emblem of Severed Fate', 'key'], ['mix: atk er el', 'mid']],
  Sayu: [['Viridescent Venerer', 'key'], ['Instructor', 'low']],
  'Sangonomiya Kokomi': [['Ocean-Hued Clam', 'key'], [TOTM, 'high'], ['mix: hp heal', 'mid']],
  Gorou: [[SUPPORT_NO, 'key'], ['The Exile', 'mid']],
  'Kujou Sara': [[SUPPORT_NO, 'key'], ['Emblem of Severed Fate', 'mid']],
  'Arataki Itto': [['Husk of Opulent Dreams', 'key'], ['mix: def el', 'mid']],
  'Yae Miko': [['Golden Troupe', 'key'], ['Gilded Dreams', 'high', ['Aggravate.', 'Aggravate.']], ['mix: atk el', 'mid']],
  'Shikanoin Heizou': [['Viridescent Venerer', 'key'], ['mix: atk el', 'mid']],
  'Kuki Shinobu': [['Flower of Paradise Lost', 'key', ['Hyperbloom.', 'Hyperbloom.']], ['Gilded Dreams', 'high'], [TOTM, 'mid']],
  'Kamisato Ayato': [['Echoes of an Offering', 'key'], ['Marechaussee Hunter', 'high'], ['mix: atk el', 'mid']],
  Kirara: [[TOTM, 'key'], ['Deepwood Memories', 'high'], ['mix: hp', 'mid']],
  Chiori: [['Golden Troupe', 'key'], ['Husk of Opulent Dreams', 'mid'], ['mix: def el', 'mid']],
  'Yumemizuki Mizuki': [['Viridescent Venerer', 'key'], ['Gilded Dreams', 'high'], ['mix: em', 'mid']],
  Aloy: [['Blizzard Strayer', 'key'], ['Wanderer\'s Troupe', 'mid'], ['mix: atk el', 'mid']],

  // ---- Sumeru ----
  Collei: [['Deepwood Memories', 'key'], ['Emblem of Severed Fate', 'mid']],
  Dori: [[SUPPORT_NO, 'key'], ['Ocean-Hued Clam', 'mid']],
  Tighnari: [['Wanderer\'s Troupe', 'key'], ['Gilded Dreams', 'high'], ['Deepwood Memories', 'mid']],
  Nilou: [['Tenacity of the Millelith + Vourukasha\'s Glow', 'key'], ['Flower of Paradise Lost', 'mid'], ['mix: hp', 'mid']],
  Cyno: [['Gilded Dreams', 'key'], ['Thundering Fury', 'high'], ['mix: em el atk', 'mid']],
  Candace: [[SUPPORT_NO, 'key'], [TOTM, 'mid']],
  Nahida: [['Deepwood Memories', 'key'], ['Gilded Dreams', 'high', ['Si un autre Dendro porte Deepwood.', 'If another Dendro holds Deepwood.']], ['mix: em el', 'mid']],
  Layla: [[TOTM, 'key'], [SUPPORT_NO, 'mid']],
  Wanderer: [['Desert Pavilion Chronicle', 'key'], ['Obsidian Codex', 'high'], ['Marechaussee Hunter', 'mid'], ['mix: atk el', 'mid']],
  Faruzan: [['Viridescent Venerer', 'key'], [TOTM, 'mid']],
  Alhaitham: [['Gilded Dreams', 'key'], ['Deepwood Memories', 'high'], ['mix: em el', 'mid']],
  Dehya: [['Vourukasha\'s Glow', 'key'], ['mix: hp el', 'mid']],
  Kaveh: [['Deepwood Memories', 'key'], ['Flower of Paradise Lost', 'mid'], ['Gilded Dreams', 'mid']],
  Sethos: [['Wanderer\'s Troupe', 'key'], ['Gilded Dreams', 'high'], ['mix: em el', 'mid']],
  Emilie: [['Unfinished Reverie', 'key'], ['mix: atk el', 'mid']],

  // ---- Fontaine ----
  Lynette: [['Viridescent Venerer', 'key'], ['mix: atk er', 'low']],
  Lyney: [['Marechaussee Hunter', 'key'], ['mix: atk el', 'mid']],
  Freminet: [['Pale Flame', 'key'], ['mix: phys atk', 'mid']],
  Wriothesley: [['Marechaussee Hunter', 'key'], ['mix: atk el', 'mid']],
  Neuvillette: [['Marechaussee Hunter', 'key'], ['mix: hp el', 'mid']],
  Charlotte: [['Song of Days Past', 'key'], ['Ocean-Hued Clam', 'high'], [SUPPORT_NO, 'mid']],
  Furina: [['Golden Troupe', 'key'], ['mix: hp er', 'mid']],
  Chevreuse: [[SUPPORT_NO, 'key'], [SCROLL, 'mid'], ['mix: hp er', 'mid']],
  Navia: [['Nighttime Whispers in the Echoing Woods', 'key'], ['Golden Troupe', 'mid'], ['mix: atk el', 'mid']],
  Sigewinne: [['Song of Days Past', 'key'], ['Ocean-Hued Clam', 'high'], ['mix: hp', 'mid']],
  Arlecchino: [['Fragment of Harmonic Whimsy', 'key'], ['Gladiator\'s Finale', 'mid'], ['mix: atk el', 'mid']],
  Clorinde: [['Fragment of Harmonic Whimsy', 'key'], ['Gilded Dreams', 'mid', ['Aggravate.', 'Aggravate.']], ['mix: atk el', 'mid']],
  Escoffier: [[TOTM, 'key', ['Supports : buffe l’équipe au prix de ses propres dégâts.', 'Support: buffs the team at the cost of her own damage.']], [SCROLL, 'high'], [SUPPORT_NO, 'high'], ['Golden Troupe', 'mid', ['Pour ses propres dégâts.', 'For her own damage.']], ['Blizzard Strayer', 'mid'], ['mix: atk el er', 'low']],

  // ---- Natlan ----
  Kachina: [[SCROLL, 'key'], ['Archaic Petra', 'high'], [SUPPORT_NO, 'mid']],
  Kinich: [['Obsidian Codex', 'key'], ['mix: atk el', 'mid']],
  Mualani: [['Obsidian Codex', 'key'], ['mix: hp el', 'mid']],
  Xilonen: [[SCROLL, 'key'], ['Archaic Petra', 'mid']],
  Chasca: [['Obsidian Codex', 'key'], ['mix: atk el', 'mid']],
  Ororon: [[SCROLL, 'key'], ['Emblem of Severed Fate', 'mid']],
  Mavuika: [['Obsidian Codex', 'key'], [SCROLL, 'mid', ['Si un autre porte Codex.', 'If someone else holds Codex.']], ['mix: atk el', 'mid']],
  Citlali: [[SCROLL, 'key'], ['Archaic Petra', 'mid']],
  Iansan: [[SCROLL, 'key', ['Électro de Natlan : elle profite de tout le bonus.', 'A Natlan Electro unit: she gets the full bonus.']], [SUPPORT_NO, 'high'], ['mix: atk er', 'low']],
  Varesa: [['Long Night\'s Oath', 'key', ['Bonus de dégâts plongeants facile à cumuler.', 'Easy-to-stack Plunge DMG bonus.']], ['Obsidian Codex', 'key'], ['Marechaussee Hunter', 'mid', ['Seulement avec Furina.', 'Only with Furina.']], ['mix: atk el er', 'low']],
  Ifa: [['Viridescent Venerer', 'key'], [SCROLL, 'high', ['Si un autre porte VV.', 'If someone else holds VV.']], ['Obsidian Codex', 'high', ['Version DPS Anemo.', 'Anemo DPS build.']], ['Gilded Dreams', 'mid']],
  Skirk: [['Finale of the Deep Galleries', 'key'], ['Marechaussee Hunter', 'high', ['Sur le terrain avec Furina.', 'On field with Furina.']], ['Blizzard Strayer', 'mid', ['Ennemis gelables.', 'Freezable enemies.']], ['mix: atk el', 'low']],

  // ---- Nod-Krai and beyond (KQM quick guides) ----
  Ineffa: [['Aubade of Morningstar and Moon', 'key'], ['Silken Moon\'s Serenade', 'high'], ['Gilded Dreams', 'mid'], ['Night of the Sky\'s Unveiling', 'mid'], ['mix: atk em er', 'low']],
  Aino: [['Silken Moon\'s Serenade', 'key'], ['Instructor', 'high'], [SUPPORT_NO, 'mid'], [SCROLL, 'mid'], ['Deepwood Memories', 'mid']],
  Flins: [['Night of the Sky\'s Unveiling', 'key'], ['Marechaussee Hunter', 'mid', ['Avec Furina.', 'With Furina.']], ['Gilded Dreams', 'low'], ['mix: atk em er', 'low']],
  Lauma: [['Silken Moon\'s Serenade', 'key'], ['Deepwood Memories', 'high'], ['mix: em er', 'mid', ['Meilleur en triple Dendro.', 'Better in triple Dendro.']], ['Gilded Dreams', 'low']],
  Nefer: [['Night of the Sky\'s Unveiling', 'key'], ['Gilded Dreams', 'low', ['En attendant.', 'Stopgap.']], ['mix: em', 'low']],
  Jahoda: [['Viridescent Venerer', 'key'], ['Silken Moon\'s Serenade', 'high'], [TOTM, 'mid'], ['Instructor', 'mid'], ['Deepwood Memories', 'mid', ['Équipes de Nefer.', 'Nefer teams.']]],
  Columbina: [['Silken Moon\'s Serenade', 'key'], ['Aubade of Morningstar and Moon', 'high', ['Si un autre porte Silken Moon.', 'If someone else holds Silken Moon.']], ['Night of the Sky\'s Unveiling', 'mid', ['Version sur le terrain.', 'On-field playstyle.']], ['mix: hp em er', 'low']],
  Zibai: [['Night of the Sky\'s Unveiling', 'key'], ['Husk of Opulent Dreams', 'low', ['En attendant.', 'Stopgap.']]],
  Illuga: [['Silken Moon\'s Serenade', 'key'], ['Instructor', 'high'], [SCROLL, 'mid'], [SUPPORT_NO, 'mid'], ['mix: em er', 'low']],
  Lohen: [['A Day Carved From Rising Winds', 'key'], ['Shimenawa\'s Reminiscence', 'mid'], ['mix: el atk', 'mid', ['Environ 10 % sous Rising Winds.', 'About 10% below Rising Winds.']], ['Unfinished Reverie', 'mid', ['Burnmelt.', 'Burnmelt.']]],
  Nicole: [['Celestial Gift', 'key'], [SCROLL, 'high'], [SUPPORT_NO, 'high'], ['mix: atk', 'mid']],
  Prune: [['Viridescent Venerer', 'key'], ['Celestial Gift', 'high'], [SCROLL, 'mid'], [SUPPORT_NO, 'mid']],
  Sandrone: [['Disenchantment in Deep Shadow', 'key'], ['Gilded Dreams', 'high'], ['mix: atk em', 'mid']],
  Vodyanitsa: [[TOTM, 'key'], ['Tenacity of the Millelith + Vourukasha\'s Glow', 'high', ['Si les DPS ne montent pas avec l’ATQ.', 'If the DPS do not scale with ATK.']], [SCROLL, 'mid'], ['Archaic Petra', 'mid', ['Avec un Geo.', 'With a Geo unit.']]],
  Alyosha: [['Heart of the Furnace', 'key', ['Équipes Stellar-Conduct.', 'Stellar-Conduct teams.']], [SUPPORT_NO, 'high'], ['Instructor', 'low']],
  Odette: [['Heart of the Furnace', 'key'], ['Disenchantment in Deep Shadow', 'high', ['Si un autre porte Heart of the Furnace.', 'If someone else holds Heart of the Furnace.']], ['A Day Carved From Rising Winds', 'mid'], [TOTM, 'mid'], ['mix: atk', 'low']],
  // Builds sent by the user (2026-12), after FlipMeAC.
  Mitya: [
    ['mix: em em', 'key', ['Le meilleur en DPS.', 'Best as DPS.']],
    ['Disenchantment in Deep Shadow', 'high'],
    [TOTM, 'mid', ['En soutien ou sub-DPS. Ne se cumule pas : un seul porteur par équipe.', 'As support or sub-DPS. Does not stack: one holder per team.']],
  ],
  Valeriy: [
    ['Instructor', 'key', ['Si le DPS principal monte avec la maîtrise (Mitya).', 'If the main DPS scales on Mastery (Mitya).']],
    ['Heart of the Furnace', 'high', ['Ne se cumule pas : un seul porteur par équipe.', 'Does not stack: one holder per team.']],
    [SUPPORT_NO, 'high', ['Ne se cumule pas : un seul porteur par équipe.', 'Does not stack: one holder per team.']],
  ],
  Anastasya: [
    ['Epochal Advent', 'key'],
    ['Disenchantment in Deep Shadow', 'high'],
    ['Heart of the Furnace', 'mid', ['En soutien. Ne se cumule pas : un seul porteur par équipe.', 'As support. Does not stack: one holder per team.']],
  ],
  Vesna: [['Scarlet Proof', 'key'], ['Viridescent Venerer', 'high', ['Ne se cumule pas : un seul porteur par équipe.', 'Does not stack: one holder per team.']]],
  Danica: [[TOTM, 'key', ['Ne se cumule pas : un seul porteur par équipe.', 'Does not stack: one holder per team.']], ['Heart of the Furnace', 'high', ['Ne se cumule pas : un seul porteur par équipe.', 'Does not stack: one holder per team.']], [SUPPORT_NO, 'high', ['Ne se cumule pas : un seul porteur par équipe.', 'Does not stack: one holder per team.']]],
  Linnea: [['Aubade of Morningstar and Moon', 'key'], ['Husk of Opulent Dreams', 'high']],

  // ---- Travelers ----
  'Traveler (Anemo)': [['Viridescent Venerer', 'key'], [SUPPORT_NO, 'mid']],
  'Traveler (Geo)': [[SUPPORT_NO, 'key'], ['mix: atk el', 'mid']],
  'Traveler (Electro)': [['Emblem of Severed Fate', 'key'], [SUPPORT_NO, 'mid']],
  'Traveler (Dendro)': [['Deepwood Memories', 'key'], [SUPPORT_NO, 'mid']],
  'Traveler (Hydro)': [['Emblem of Severed Fate', 'key'], ['mix: hp el', 'mid']],
  'Traveler (Cryo)': [
    ['Disenchantment in Deep Shadow', 'key', ['En DPS, selon KQM.', 'As DPS, according to KQM.']],
    ['A Day Carved From Rising Winds', 'high'],
    ['mix: atk em', 'mid'],
    ['Heart of the Furnace', 'mid', ['En soutien (sablier ATQ, coupe ATQ, diadème DGT CRIT).', 'As support (ATK sands, ATK goblet, CRIT DMG circlet).']],
  ],
  'Traveler (Pyro)': [[SCROLL, 'key'], [SUPPORT_NO, 'mid']],
}
