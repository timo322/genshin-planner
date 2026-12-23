// Recommended main stats per character: 'sands / goblet / circlet', each
// slot a list of acceptable stats separated by '|', best first.
//   atk hp def em er   the % stats (em is flat Mastery)
//   el                 the character's own element DMG Bonus
//   phys               Physical DMG Bonus
//   crit               CRIT Rate or CRIT DMG
//   cr                 CRIT Rate only (Favonius or a set that needs it)
//   cd                 CRIT DMG only
//   heal               Healing Bonus
// Merged into the guides by scripts/build-guides.mjs. Same sources as
// artifact-builds.mjs: KQM quick guides from 5.5 on, community consensus
// before. Characters left out get no main-stat check.

const ATK_DPS = 'atk / el / crit'
const ATK_EM_DPS = 'atk|em / el / crit'
const EM_DPS = 'em|atk / el / crit'
const EM_SUPPORT = 'em|er / em / em|cr'
const HP_DPS = 'hp / el|hp / crit'
const HP_SUPPORT = 'hp|er / hp / hp|cr'
const DEF_DPS = 'def / el|def / crit'
const ER_ATK_SUPPORT = 'er|atk / atk|el / cr|crit'
const HEALER_ATK = 'atk|er / atk / heal|atk'
const HEALER_HP = 'hp|er / hp / heal|hp'

export default {
  // ---- Mondstadt ----
  Jean: 'atk|er / el|atk / crit|heal',
  Lisa: EM_DPS,
  Barbara: HEALER_HP,
  Kaeya: ATK_DPS,
  Diluc: ATK_EM_DPS,
  Razor: 'atk / phys / crit',
  Amber: ATK_EM_DPS,
  Venti: 'em|er / em|el / em|crit',
  Klee: ATK_EM_DPS,
  Fischl: ATK_EM_DPS,
  Bennett: 'er|hp|atk / hp|el|atk / heal|cr|atk',
  Noelle: DEF_DPS,
  Mona: 'er|atk / el|atk / crit',
  Sucrose: 'em|er / em / em',
  Diona: 'hp|er / hp / heal|hp',
  Albedo: DEF_DPS,
  Rosaria: ER_ATK_SUPPORT,
  Eula: 'atk / phys / crit',
  Mika: HEALER_HP,
  Dahlia: HP_SUPPORT,
  // ---- Liyue ----
  Xiangling: ATK_EM_DPS,
  Beidou: 'atk|er / el / crit',
  Xingqiu: 'atk|er / el / crit',
  Ningguang: ATK_DPS,
  Zhongli: 'hp / hp|el / hp|crit',
  Xiao: ATK_DPS,
  Keqing: ATK_DPS,
  Qiqi: HEALER_ATK,
  Chongyun: ATK_DPS,
  Ganyu: ATK_EM_DPS,
  'Hu Tao': 'hp|em / el / crit',
  Xinyan: 'def|atk / phys|def / crit|def',
  Yanfei: ATK_EM_DPS,
  Shenhe: 'atk|er / atk / atk',
  'Yun Jin': 'def|er / def / def|cr',
  Yelan: HP_DPS,
  Yaoyao: HEALER_HP,
  Baizhu: HEALER_HP,
  Gaming: ATK_EM_DPS,
  Xianyun: HEALER_ATK,
  'Lan Yan': ER_ATK_SUPPORT,
  // ---- Inazuma ----
  'Kamisato Ayaka': ATK_DPS,
  'Kaedehara Kazuha': 'em|er / em / em',
  Yoimiya: ATK_EM_DPS,
  Sayu: 'em|er / em / em|heal',
  'Raiden Shogun': 'er|atk / el|atk / crit',
  'Kujou Sara': ER_ATK_SUPPORT,
  'Sangonomiya Kokomi': 'hp|er / el|hp / heal',
  Thoma: 'hp|er / hp / hp|cr',
  Gorou: 'er|def / def / def|cr',
  'Arataki Itto': DEF_DPS,
  'Yae Miko': ATK_EM_DPS,
  'Kamisato Ayato': HP_DPS,
  'Kuki Shinobu': 'em|hp / em|hp / em|heal',
  'Shikanoin Heizou': ATK_EM_DPS,
  Chiori: DEF_DPS,
  'Yumemizuki Mizuki': EM_SUPPORT,
  // ---- Sumeru ----
  Tighnari: EM_DPS,
  Collei: 'em|er / em|el / em|crit',
  Dori: HEALER_HP,
  Cyno: 'em|atk / el / crit',
  Candace: HP_SUPPORT,
  Nilou: 'hp / hp / hp',
  Nahida: 'em / el|em / crit|em',
  Layla: HP_SUPPORT,
  Wanderer: ATK_DPS,
  Faruzan: ER_ATK_SUPPORT,
  Alhaitham: 'em|atk / el / crit',
  Dehya: 'hp|atk / el|hp / crit',
  Kaveh: 'em / em / em',
  Kirara: HP_SUPPORT,
  Sethos: EM_DPS,
  // ---- Fontaine ----
  Lyney: ATK_DPS,
  Lynette: ER_ATK_SUPPORT,
  Freminet: 'atk / phys|el / crit',
  Neuvillette: HP_DPS,
  Wriothesley: ATK_DPS,
  Furina: 'hp|er / hp|el / crit',
  Charlotte: HEALER_ATK,
  Navia: ATK_DPS,
  Chevreuse: HP_SUPPORT,
  Clorinde: ATK_DPS,
  Sigewinne: 'hp|er / hp / heal|hp',
  Emilie: ATK_DPS,
  Arlecchino: ATK_DPS,
  Escoffier: 'atk|er / el|atk / crit',
  // ---- Natlan (KQM) ----
  Kachina: DEF_DPS,
  Kinich: ATK_DPS,
  Mualani: HP_DPS,
  Xilonen: 'def|er / def / def|heal',
  Chasca: ATK_DPS,
  Ororon: 'atk|em / el|atk / crit',
  Mavuika: 'atk|em / el / crit',
  Citlali: 'em|er / em / em|cr',
  Iansan: 'er|atk / atk / cr|atk',
  Varesa: ATK_DPS,
  Ifa: 'em|er / em / em|heal',
  // ---- Snezhnaya, Nod-Krai (KQM) ----
  Skirk: ATK_DPS,
  Ineffa: 'atk|em / atk|em / crit',
  Lauma: 'em|er / em / em|crit',
  Flins: 'atk|em / atk|em / crit',
  Aino: 'er|em / em|el / em|crit',
  Nefer: 'em / em / crit|em',
  Durin: 'atk|em / atk|el / crit',
  Jahoda: 'er|atk / atk / cr|heal',
  Columbina: 'er|hp / hp|el / crit|hp',
  Zibai: 'def / def / crit',
  Illuga: 'er|em / em / em|cr',
  Varka: 'atk / el|atk / crit',
  Lohen: 'atk|em / el|atk / crit',
  Nicole: 'atk|er / atk / atk',
  Prune: 'atk|er / atk / atk',
  Sandrone: 'atk / atk / crit',
  Vodyanitsa: 'hp / hp / hp',
  Alyosha: 'er|atk / atk / heal|atk',
  Odette: 'atk / atk / crit',
  // Sent by the user (2026-12). 4th part: substats, best first; erN = ER target %.
  Mitya: 'em / em / cr / crit > em > er120',
  Valeriy: 'atk / atk / atk / atk > er200',
  Anastasya: 'atk / atk / cd / crit > atk > er120',
  Vesna: 'atk / atk / cd / crit > atk > er125',
  Danica: 'atk / atk / atk / atk > er200',
  Linnea: 'def / def / cr / crit > def > er0',
  // ---- Travelers ----
  'Traveler (Anemo)': 'atk|em / el / crit',
  'Traveler (Geo)': ATK_DPS,
  'Traveler (Electro)': 'er|atk / el / crit',
  'Traveler (Dendro)': 'em|atk / el / crit',
  'Traveler (Hydro)': HP_DPS,
  'Traveler (Cryo)': 'atk / atk / crit',
  'Traveler (Pyro)': ATK_DPS,
}
