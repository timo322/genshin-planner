// Kits of Yae Miko, Odette, Valeriy and Mitya, from their in-game texts
// (gi.yatta.moe). Hit counts per action are estimates of a standard rotation.
import type { Kit } from '../kit'

const n = (fr: string, en: string) => ({ fr, en })

export const KITS: Record<string, Kit> = {
  // Yae Miko
  '10000058': {
    actions: {
      // One Sesshou Sakura attacks about every 2.9 s for 14 s: ~5 hits. With 3
      // sakuras out they are Level 3 (Level 4 from C2).
      E: { hits: [{ t: 1, row: 'Sesshou Sakura DMG: Level 3', n: 5, below: 2 }, { t: 1, row: 'Sesshou Sakura DMG: Level 4', n: 5, cons: 2 }] },
      // The burst, then one Tenko Thunderbolt per sakura (3).
      Q: { hits: [{ t: 2, row: 'Skill DMG' }, { t: 2, row: 'Tenko Thunderbolt DMG', n: 3 }] },
    },
    mods: [
      { id: 'a4', label: n('Passif : DGT des sakuras +0,15 % par point de maîtrise', 'Passive: sakura DMG +0.15% per Mastery point'), fx: [{ k: 'dmgFrom', from: 'em', per: 0.0015, tags: ['skill'] }] },
      { id: 'c4', cons: 4, team: true, label: n('C4 : DGT Électro de l’équipe +20 %', 'C4: party Electro DMG +20%'), fx: [{ k: 'dmg', v: 0.2, el: 'electro' }] },
      { id: 'c6', cons: 6, label: n('C6 : les sakuras ignorent 60 % de la DÉF', 'C6: sakuras ignore 60% DEF'), fx: [{ k: 'defShred', v: 0.6 }] },
    ],
    note: n('Compétence : un sakura, environ 5 coups au niveau 3.', 'Skill: one sakura, about 5 hits at Level 3.'),
  },

  // Odette
  '10000150': {
    actions: {
      // In a Polestar Field she is in Radiance: Stellar-Conduct, so her dance
      // moves deal their Stellar-Conduct DMG.
      E: { hits: [{ t: 1, row: 'Skill DMG' }] },
      E1: { hits: [{ t: 1, row: 'Skill DMG' }, { t: 1, row: '"Plume" Dance Move Stellar-Conduct/Stellar Swirl DMG', n: 3 }] },
      E2: { hits: [{ t: 1, row: '"Wing" Dance Move Stellar-Conduct/Stellar Swirl DMG', n: 3 }] },
      // After the burst her skill becomes Coda at Dawn's Tolling.
      Ecoda: { hits: [{ t: 1, row: 'Coda at Dawn\'s Tolling Stellar-Conduct/Stellar Swirl DMG' }] },
      Q: { hits: [{ t: 2, row: 'Slash DMG' }, { t: 2, row: 'Final Slash DMG' }] },
    },
    words: { coda: 'Ecoda', 'competence coda': 'Ecoda' },
    mods: [
      { id: 'q', label: n('Rêve du cygne des neiges : DGT Stellar d’Odette +50 %', 'Snow Swan’s Dream: Odette’s Stellar DMG +50%'), fx: [{ k: 'react', which: 'stellar', v: { p: [2, 'Snow Swan\'s Dream Stellar Glimmer Reaction DMG Bonus'] } }] },
      { id: 'a4', label: n('Passif : DGT Stellar +1,5 % par 100 ATQ au-delà de 1 000 (30 % max)', 'Passive: Stellar DMG +1.5% per 100 ATK over 1,000 (30% max)'), fx: [{ k: 'elevateFrom', which: 'stellar', from: 'atk', per: 0.00015, over: 1000, max: 0.3 }] },
      { id: 'jub', team: true, label: n('Jubilé : DGT de base Stellar-Conduct +0,7 % par 100 ATQ (14 % max)', 'Jubilee: Base Stellar-Conduct DMG +0.7% per 100 ATK (14% max)'), fx: [{ k: 'base', which: 'stellar', from: 'atk', per: 0.00007, max: 0.14 }] },
      { id: 'c2', cons: 2, label: n('C2 : ATQ +28 % (4 cumuls)', 'C2: ATK +28% (4 stacks)'), fx: [{ k: 'stat', prop: 'FIGHT_PROP_ATTACK_PERCENT', v: 28 }] },
      { id: 'c2r', cons: 2, team: true, label: n('C2 : RÉS Cryo et Électro −20 %', 'C2: Cryo and Electro RES −20%'), fx: [{ k: 'res', v: 0.2, el: ['cryo', 'electro'] }] },
      { id: 'c4', cons: 4, team: true, label: n('C4 : l’équipe reçoit la moitié du Rêve (+25 % DGT Stellar)', 'C4: party gets half of the Dream (+25% Stellar DMG)'), fx: [{ k: 'react', which: 'stellar', v: 0.25 }] },
      { id: 'c6', cons: 6, team: true, label: n('C6 : DGT Stellar élevés de 25 %', 'C6: Stellar DMG elevated by 25%'), fx: [{ k: 'elevate', which: 'stellar', v: 0.25 }] },
    ],
    note: n('Compétence 1 : danse Plume (3 coups), compétence 2 : danse Wing (3 coups), en Stellar-Conduct. « coda » après l’ultime.', 'Skill 1: Plume dance (3 hits), skill 2: Wing dance (3 hits), as Stellar-Conduct. “coda” after the burst.'),
  },

  // Valeriy
  '10000137': {
    actions: {
      E: { hits: [{ t: 1, row: 'Skill DMG', el: 'electro' }] },
      // His skill grants 40 Impact Momentum: the next Charged Attack is the mortar.
      CA: { hits: [{ t: 0, row: 'Direct-Fire Mortar: Point-Blank Bombardment DMG', el: 'electro' }] },
      CAplain: { hits: [{ t: 0, row: 'Charged Attack DMG' }] },
      Q: { hits: [{ t: 2, row: 'Skill DMG' }, { t: 2, row: 'Thunderburst Shell DMG', n: 8 }] },
    },
    words: { 'attaque chargee simple': 'CAplain' },
    mods: [
      // Offensive Directive after the mortar: party Electro hits gain flat DMG.
      { id: 'od', team: true, label: n('Directive offensive : DGT Électro + 43,8 % de son ATQ (Stellar-Conduct : 131 %)', 'Offensive Directive: Electro DMG + 43.8% of his ATK (Stellar-Conduct: 131%)'),
        fx: [
          { k: 'flatFrom', from: 'atk', per: { p: [0, 'Electro DMG Bonus'] }, el: 'electro', only: 'plain' },
          { k: 'flatFrom', from: 'atk', per: { p: [0, 'Stellar-Conduct DMG Bonus'] }, only: 'direct' },
        ] },
      { id: 'a4', team: true, label: n('Passif : +0,9 % de son ATQ par point d’élan consommé (40), en Stellar-Conduct', 'Passive: +0.9% of his ATK per Momentum point used (40), in Stellar-Conduct'),
        fx: [{ k: 'flatFrom', from: 'atk', per: 0.36, only: 'direct' }] },
    ],
    note: n('Attaque chargée : le mortier (après sa compétence). La directive offensive (15 cumuls) est comptée sur tous les coups Électro.', 'Charged attack: the mortar (after his skill). Offensive Directive (15 stacks) is counted on every Electro hit.'),
  },

  // Mitya
  '10000136': {
    actions: {
      E: { hits: [{ t: 1, row: 'Tap Skill DMG' }] },
      Ehold: { hits: [{ t: 1, row: 'Hold Skill DMG' }, { t: 1, row: 'Steady State Core DMG', n: 4 }] },
      // In a Stellar-Conduct team beacons are around: charged attacks detonate them.
      CA: { hits: [{ t: 0, row: 'Gradient Detonation Stellar-Conduct DMG' }] },
      CAplain: { hits: [{ t: 0, row: 'Charged Attack DMG' }] },
      Q: { hits: [{ t: 2, row: 'Skill DMG' }] },
    },
    words: { 'attaque chargee simple': 'CAplain' },
    mods: [
      { id: 'a1', team: true, label: n('Passif : +30 maîtrise par balise (3)', 'Passive: +30 Mastery per beacon (3)'), fx: [{ k: 'emFlat', v: 90 }] },
      { id: 'a4', label: n('Passif : taux CRIT +20 % (4 cumuls)', 'Passive: CRIT Rate +20% (4 stacks)'), fx: [{ k: 'cr', v: 0.2 }] },
      { id: 'jub', team: true, label: n('Jubilé : DGT de base Stellar-Conduct +0,028 % par maîtrise (14 % max)', 'Jubilee: Base Stellar-Conduct DMG +0.028% per Mastery (14% max)'), fx: [{ k: 'base', which: 'stellar', from: 'em', per: 0.00028, max: 0.14 }] },
      { id: 'c6', cons: 6, team: true, label: n('C6 : DGT Stellar-Conduct élevés de 20 %', 'C6: Stellar-Conduct DMG elevated by 20%'), fx: [{ k: 'elevate', which: 'stellar', v: 0.2 }] },
    ],
    note: n('Compétence chargée : 4 coups du noyau stable. Attaque chargée : détonation Stellar-Conduct d’une balise.', 'Held skill: 4 Steady State Core hits. Charged attack: a beacon’s Stellar-Conduct detonation.'),
  },
}
