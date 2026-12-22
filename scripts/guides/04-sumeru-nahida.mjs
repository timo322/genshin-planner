// Guide sources. Format: see scripts/build-guides.mjs. Text pairs are [fr, en].
// cons: impact of C1..C6 (low | mid | high | key); consNotes only where the
// game text alone does not say why it matters. Weapons: [name, impact, 'sig'?, note?].
export default {
  Nahida: {
    role: ['Dendro hors-terrain : déclenche et entretient les réactions', 'Off-field Dendro: drives and sustains reactions'],
    dps: [
      ['Sa compétence maintenue marque jusqu’à 8 ennemis avec la Graine de skandha.', 'Her held Skill marks up to 8 enemies with the Seed of Skandha.'],
      ['Chaque réaction sur un ennemi marqué (ou dégât de Quicken/Spread) lance la Purification des trois karmas : des dégâts Dendro sur tous les ennemis liés.', 'Each reaction on a marked enemy (or Quicken/Spread hit) fires Tri-Karma Purification: Dendro damage on every linked enemy.'],
      ['Ces dégâts montent avec l’ATQ et surtout la Maîtrise élémentaire ; son aptitude passive ajoute des dégâts et du taux CRIT selon sa Maîtrise.', 'That damage scales with ATK and mostly Elemental Mastery; her passive adds damage and CRIT Rate from her Mastery.'],
      ['Son déchaînement accélère ou renforce la Purification selon les éléments de l’équipe (Pyro, Électro, Hydro).', 'Her Burst speeds up or strengthens Purification depending on the team’s elements (Pyro, Electro, Hydro).'],
    ],
    teams: [
      { n: ['Hyperbloom', 'Hyperbloom'], m: ['Nahida', 'Xingqiu', 'Yelan', 'Kuki Shinobu'], t: ['Deux Hydro créent les graines, Kuki les fait exploser en Hyperbloom et soigne.', 'Two Hydro units make seeds, Kuki pops them into Hyperbloom and heals.'] },
      { n: ['Aggravate', 'Aggravate'], m: ['Alhaitham', 'Nahida', 'Fischl', 'Kuki Shinobu'], t: ['Nahida soutient Alhaitham en Spread ; Fischl et Kuki entretiennent l’Électro.', 'Nahida supports Alhaitham’s Spread; Fischl and Kuki keep Electro applied.'] },
      { n: ['Bloom de Nilou', 'Nilou Bloom'], m: ['Nilou', 'Nahida', 'Sangonomiya Kokomi', 'Baizhu'], t: ['Équipe 100 % Hydro et Dendro : les graines de Nilou font l’essentiel des dégâts.', 'Pure Hydro and Dendro team: Nilou’s Bountiful Cores deal most of the damage.'] },
    ],
    combo: [[['hold-E', 'Marquer tous les ennemis', 'Mark every enemy'], 'Q', ['swap', 'Les autres réagissent', 'Others trigger reactions']],
      ['Maintenir E et viser large pour marquer un maximum d’ennemis. Lancer Q avant le perso principal pour qu’il profite du bonus.', 'Hold E and sweep wide to mark as many enemies as possible. Cast Q before the main damage dealer so they get the buff.']],
    cons: 'mid key low mid mid high',
    consNotes: {
      1: ['Compte un élément de plus pour le déchaînement : son bonus s’active même avec un seul Pyro ou Hydro.', 'Counts one more element for her Burst: its bonus works with a single Pyro or Hydro unit.'],
      2: ['Bloom et Brûlure peuvent faire des coups critiques, et Quicken baisse la DÉF ennemie de 30 %. Gros gain pour la plupart de ses équipes.', 'Bloom and Burning can crit, and Quicken lowers enemy DEF by 30%. A large gain in most of her teams.'],
      6: ['Jusqu’à 60 % de déclenchements de Purification en plus par rotation selon le guide KQM.', 'Up to 60% more Purification procs per rotation according to the KQM guide.'],
    },
    weapons: [
      ['A Thousand Floating Dreams', 'high', 'sig', ['Maîtrise et bonus de dégâts selon les éléments de l’équipe, plus de la Maîtrise pour les alliés.', 'Mastery and damage bonus based on the team’s elements, plus Mastery for allies.']],
      ['Wandering Evenstar', 'mid'],
      ['Sacrificial Fragments', 'mid'],
      ['Magic Guide', 'low', ['3★ de Maîtrise, solution gratuite en attendant mieux.', 'Mastery 3-star, a free stopgap.']],
    ],
  },
}
