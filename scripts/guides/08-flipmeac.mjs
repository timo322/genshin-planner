// Written from FlipMeAC's team damage sheets (November-December 2026), shared
// by the user as screenshots. Figures are FlipMeAC's simulated team DPS.
// Constellation impacts come later: until then the game text shows.
const FLIP = [{ label: 'FlipMeAC (X)', url: 'https://x.com/FlipMeAC' }]

export default {
  Mitya: {
    version: null,
    sources: FLIP,
    role: ['DPS Électro sur le terrain, attaques chargées', 'On-field Electro DPS, charged attacks'],
    dps: [
      ['Il fait 33 à 43 % des dégâts de son équipe, sur 8 s de terrain par rotation de 15 s.', 'He deals 33 to 43% of his team’s damage, over 8 s of field time per 15 s rotation.'],
      ['Sa rotation enchaîne compétence maintenue, attaques chargées et déchaînement.', 'His rotation chains a held Skill, charged attacks and his Burst.'],
      ['Joué avec Yae Miko et Odette ; construit en Maîtrise élémentaire.', 'Played with Yae Miko and Odette; built on Elemental Mastery.'],
    ],
    teams: [
      { n: ['Danica', 'Danica'], m: ['Mitya', 'Danica', 'Odette', 'Yae Miko'], t: ['Sa meilleure équipe chez FlipMeAC : 214k DPS.', 'His best team in FlipMeAC’s sheets: 214k DPS.'] },
      { n: ['Valeriy', 'Valeriy'], m: ['Mitya', 'Valeriy', 'Odette', 'Yae Miko'], t: ['174k DPS ; 208k avec Valeriy C6.', '174k DPS; 208k with C6 Valeriy.'] },
      { n: ['Anastasya', 'Anastasya'], m: ['Mitya', 'Valeriy', 'Anastasya', 'Yae Miko'], t: ['167k DPS ; 196k avec Valeriy C6.', '167k DPS; 196k with C6 Valeriy.'] },
    ],
    combo: [['hold-E', 'CA4', 'Q', 'CA5'], ['Rotation FlipMeAC : hE 4CQ 5C. Lancer la compétence maintenue à des moments différents selon les rotations pour éviter les soucis de recharge.', 'FlipMeAC rotation: hE 4CQ 5C. Cast the held Skill at different points across rotations to avoid cooldown issues.']],
    weapons: [['Etherlight Spindlelute', 'mid', ['Arme utilisée dans toutes ses équipes chez FlipMeAC.', 'Weapon used in all his FlipMeAC teams.']]],
  },
  Valeriy: {
    version: null,
    sources: FLIP,
    role: ['Soutien Électro', 'Electro support'],
    dps: [
      ['Il passe 3 s sur le terrain et fait 2 à 3 % des dégâts : son intérêt est ce qu’il apporte à l’équipe.', 'He spends 3 s on field and deals 2 to 3% of the damage: his value is what he gives the team.'],
      ['Joué avec Mitya ou Danica, à côté de Yae Miko et Odette.', 'Played with Mitya or Danica, next to Yae Miko and Odette.'],
    ],
    teams: [
      { n: ['Mitya', 'Mitya'], m: ['Valeriy', 'Mitya', 'Odette', 'Yae Miko'], t: ['174k DPS (Valeriy C2), 208k avec Valeriy C6.', '174k DPS (C2 Valeriy), 208k with C6 Valeriy.'] },
      { n: ['Danica', 'Danica'], m: ['Valeriy', 'Danica', 'Yae Miko', 'Odette'], t: ['157k DPS (Valeriy C2), 189k avec Valeriy C6.', '157k DPS (C2 Valeriy), 189k with C6 Valeriy.'] },
    ],
    combo: [['E', 'CA', 'Q', 'swap'], ['Rotation FlipMeAC : E C Q, puis changer.', 'FlipMeAC rotation: E C Q, then swap.']],
    cons: 'low low low low low high',
    consGains: { 6: '+19–21 %' },
    consNotes: { 6: ['De C2 à C6, le DPS de l’équipe passe de 174k à 208k avec Mitya (+19 %) et de 157k à 189k avec Danica (+21 %), selon FlipMeAC. Les autres constellations n’ont pas encore d’évaluation.', 'From C2 to C6, team DPS goes from 174k to 208k with Mitya (+19%) and from 157k to 189k with Danica (+21%), according to FlipMeAC. The other constellations are not rated yet.'] },
    weapons: [['Finale of the Deep', 'mid', ['Arme utilisée dans ses équipes chez FlipMeAC.', 'Weapon used in his FlipMeAC teams.']]],
  },
  Anastasya: {
    version: null,
    sources: FLIP,
    role: ['DPS Cryo sur le terrain, ou soutien', 'On-field Cryo DPS, or support'],
    dps: [
      ['En DPS, elle fait 52 à 73 % des dégâts de l’équipe sur 12 à 14 s de terrain.', 'As DPS, she deals 52 to 73% of the team’s damage over 12 to 14 s of field time.'],
      ['Sa rotation : compétence maintenue, déchaînement, puis des séries de 3 attaques normales annulées au sprint.', 'Her rotation: held Skill, Burst, then strings of 3 normal attacks cancelled by a dash.'],
      ['En soutien, elle reste 3 s : compétence simple puis déchaînement.', 'As support, she stays 3 s: tap Skill then Burst.'],
    ],
    teams: [
      { n: ['Danica', 'Danica'], m: ['Anastasya', 'Yae Miko', 'Danica', 'Odette'], t: ['Sa meilleure équipe chez FlipMeAC : 277k DPS.', 'Her best team in FlipMeAC’s sheets: 277k DPS.'] },
      { n: ['Qiqi', 'Qiqi'], m: ['Anastasya', 'Yae Miko', 'Danica', 'Qiqi'], t: ['224k DPS. Première rotation : Qiqi après la compétence de Danica.', '224k DPS. First rotation: Qiqi after Danica’s Skill.'] },
      { n: ['Alyosha', 'Alyosha'], m: ['Anastasya', 'Yae Miko', 'Alyosha', 'Odette'], t: ['212k DPS ; 247k avec Alyosha C6.', '212k DPS; 247k with C6 Alyosha.'] },
    ],
    combo: [['hold-E', 'Q', ['N3', '2 fois, sprint', '2 times, dash'], 'E', ['N3', '3 fois, sprint', '3 times, dash']], ['Rotation FlipMeAC : hE Q 2N3D 2N3E 3N3D.', 'FlipMeAC rotation: hE Q 2N3D 2N3E 3N3D.']],
    weapons: [
      ['Breezeborne Refrain', 'mid', ['En soutien dans l’équipe de Vesna : 240k DPS contre 227k avec Rainbow Serpent’s Rain Bow.', 'As support in Vesna’s team: 240k DPS against 227k with Rainbow Serpent’s Rain Bow.'], { gain: '+6 %' }],
      ['Rainbow Serpent\'s Rain Bow', 'mid'],
    ],
  },
  Vesna: {
    version: null,
    sources: FLIP,
    role: ['DPS Anémo sur le terrain', 'On-field Anemo DPS'],
    dps: [
      ['Elle fait environ 60 % des dégâts de l’équipe sur 11,5 s de terrain.', 'She deals about 60% of the team’s damage over 11.5 s of field time.'],
      ['Sa rotation alterne attaques normales et chargées avec plusieurs compétences.', 'Her rotation weaves normal and charged attacks with several Skills.'],
      ['Jouée avec Vodyanitsa, Odette et Anastasya.', 'Played with Vodyanitsa, Odette and Anastasya.'],
    ],
    teams: [
      { n: ['Stellaire', 'Stellar'], m: ['Vesna', 'Vodyanitsa', 'Odette', 'Anastasya'], t: ['227k DPS ; 240k avec Breezeborne Refrain R1 sur Anastasya.', '227k DPS; 240k with R1 Breezeborne Refrain on Anastasya.'] },
    ],
    combo: [['N1', 'CA', 'N1', 'CA', 'E', 'N1', 'CA', 'Q', 'E', 'N1', 'CA', 'E', 'E'], ['Rotation FlipMeAC : 2N1CE N1C (Q / 2N1C) E N1C EE.', 'FlipMeAC rotation: 2N1CE N1C (Q / 2N1C) E N1C EE.']],
    weapons: [['Emberwell', 'mid', ['Arme utilisée dans ses équipes chez FlipMeAC.', 'Weapon used in her FlipMeAC teams.']]],
  },
  Danica: {
    version: null,
    sources: FLIP,
    role: ['DPS Électro sur le terrain, ou soutien', 'On-field Electro DPS, or support'],
    dps: [
      ['En DPS, elle fait 22 à 36 % des dégâts sur 14 s de terrain : Yae Miko et Odette pèsent autant qu’elle.', 'As DPS, she deals 22 to 36% of the damage over 14 s of field time: Yae Miko and Odette weigh as much as she does.'],
      ['En soutien, elle ne fait que 3 à 5 % des dégâts mais ses équipes montent à 214–277k DPS.', 'As support, she deals only 3 to 5% of the damage but her teams reach 214–277k DPS.'],
      ['En soutien, elle lance sa compétence en ouverture et son déchaînement juste avant le DPS.', 'As support, she opens with her Skill and casts her Burst right before the DPS.'],
    ],
    teams: [
      { n: ['Anastasya (soutien)', 'Anastasya (support)'], m: ['Anastasya', 'Yae Miko', 'Danica', 'Odette'], t: ['277k DPS : sa meilleure équipe chez FlipMeAC.', '277k DPS: her best team in FlipMeAC’s sheets.'] },
      { n: ['Wriothesley (soutien)', 'Wriothesley (support)'], m: ['Wriothesley', 'Yae Miko', 'Odette', 'Danica'], t: ['236k DPS.', '236k DPS.'] },
      { n: ['Danica DPS', 'Danica DPS'], m: ['Danica', 'Yae Miko', 'Anastasya', 'Odette'], t: ['236k DPS, sans soigneur.', '236k DPS, no healer.'] },
    ],
    combo: [['E', 'N2', 'N2', 'Q', 'E', 'E', 'N2', 'E', 'N1', 'N1', 'E'], ['En DPS, rotation FlipMeAC : E 2N2D QEE N2E 2N1E. En soutien : E en ouverture, Q avant le DPS.', 'As DPS, FlipMeAC rotation: E 2N2D QEE N2E 2N1E. As support: E to open, Q before the DPS.']],
    weapons: [['Blade of Atonement', 'mid', ['Arme utilisée en DPS chez FlipMeAC.', 'Weapon used as DPS in FlipMeAC’s sheets.']]],
  },
}
