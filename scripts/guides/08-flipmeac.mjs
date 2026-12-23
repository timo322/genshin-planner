// Written from FlipMeAC's team damage sheets (November-December 2026), shared
// by the user as screenshots. Figures are FlipMeAC's simulated team DPS.
// Constellation impacts come later: until then the game text shows.
const FLIP = { label: 'FlipMeAC (X)', url: 'https://x.com/FlipMeAC' }
// Further sheets shared by the user as screenshots (no public link to them).
const REVERIE = { label: '4pcreverie (KQMS)', url: 'https://www.reddit.com/user/4pcreverie/' }
const HOYO = { label: 'HoYoverse · recommandation de constellations', url: 'https://www.hoyolab.com/' }
const KQMS = { label: 'Calcul KQMS (auteur non indiqué)', url: 'https://keqingmains.com/' }
const IWTL = { label: 'iwintolose (YouTube)', url: 'https://www.youtube.com/@iwintolose' }

export default {
  Mitya: {
    version: null,
    sources: [FLIP, REVERIE],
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
    cons: 'mid key low mid mid high',
    consGains: { 1: ['+10,8 %', 1], 2: ['+28,1 %', 1], 3: ['+0 %', 1], 4: ['+6,8 %', 1], 5: ['+7,7 %', 1], 6: ['+27,3 %', 1] },
    consNotes: {
      1: ['5 balises au lieu de 4, une balise de plus à la compétence, +40 % de DGT CRIT pour le perso actif. Gain de DPS d’équipe par rapport à C0 (4pcreverie).', '5 Beacons instead of 4, one more Beacon on Skill, +40% CRIT DMG for the active character. Team DPS gain over C0 (4pcreverie).'],
      2: ['−20 % de RÉS Électro et Cryo ; en Surcharge, +234 de Maîtrise. Le plus gros palier avant C6.', '−20% Electro and Cryo RES; when Overloaded, +234 EM. The biggest step before C6.'],
      3: ['+3 niveaux de compétence : aucun gain de DPS d’équipe mesuré.', '+3 Skill levels: no measured team DPS gain.'],
      4: ['Multiplicateur de 300 % de la Maîtrise toutes les 5 balises.', '300% EM multiplier every 5 Beacons.'],
      6: ['+20 % d’élévation pour toute l’équipe et une chance de balise supplémentaire. Équipe C6 : ×2,08 par rapport à C0.', '+20% Elevation for the whole team and a chance of an extra Beacon. C6 team: ×2.08 over C0.'],
    },
    weapons: [
      ['Starsealed Edict', 'high', 'sig', ['Meilleure arme de Mitya, y compris hors-terrain dans l’équipe de Sandrone (4pcreverie).', 'Mitya’s best weapon, off-field in Sandrone’s team too (4pcreverie).'], { gain: ['+5,9 %', 1] }],
      ['Etherlight Spindlelute', 'mid', ['Arme utilisée dans toutes ses équipes chez FlipMeAC.', 'Weapon used in all his FlipMeAC teams.']],
      ['Reliquary of Truth', 'mid', ['Hors-terrain dans l’équipe de Sandrone : meilleure arme après sa signature (4pcreverie).', 'Off-field in Sandrone’s team: best weapon after his signature (4pcreverie).'], { gain: ['+2,1 %', 1] }],
      ['Wandering Evenstar', 'mid', ['Référence (R1) du comparatif 4pcreverie ; R5 : +2,4 %.', 'Baseline (R1) of 4pcreverie’s comparison; R5: +2.4%.']],
      ['A Thousand Floating Dreams', 'mid', ['Valeur variable selon l’équipe.', 'Value varies with the team.'], { gain: ['+0,9 %', 1] }],
      ['Sacrificial Fragments', 'low', ['R5, arme de la bannière standard.', 'R5, standard banner weapon.'], { gain: ['−1,4 %', 1] }],
    ],
  },
  Valeriy: {
    version: null,
    sources: [FLIP, IWTL],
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
    cons: '- mid low low - high',
    consGains: { 2: ['+11,4 %', 1], 3: ['+2,9 %', 1], 4: ['+3,2 %', 1], 6: '+19–21 %' },
    consNotes: {
      2: ['+100 de Maîtrise. Gain mesuré sur l’attaque chargée de Mitya (iwintolose) ; à C0, Valeriy l’augmente déjà de 44 %.', '+100 EM. Gain measured on Mitya’s charged attack (iwintolose); at C0, Valeriy already raises it by 44%.'],
      3: ['+3 niveaux d’attaque normale.', '+3 Normal Attack levels.'],
      4: ['+30 d’Impact.', '+30 Impact.'],
      6: ['DPS d’équipe de C2 à C6 : 174k → 208k avec Mitya, 157k → 189k avec Danica (FlipMeAC). Sur l’attaque chargée de Mitya : +28,7 % (iwintolose).', 'Team DPS from C2 to C6: 174k → 208k with Mitya, 157k → 189k with Danica (FlipMeAC). On Mitya’s charged attack: +28.7% (iwintolose).'],
    },
    weapons: [['Finale of the Deep', 'mid', ['Arme utilisée dans ses équipes chez FlipMeAC.', 'Weapon used in his FlipMeAC teams.']]],
  },
  Anastasya: {
    version: null,
    sources: [FLIP, HOYO],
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
    cons: 'mid key - - - high',
    consGains: { 2: ['+24–25 %', 1] },
    consNotes: {
      1: ['+24 % de DGT CRIT pour l’équipe, plus de l’ATQ et de la Maîtrise : la constellation des joueurs qui la jouent en soutien (HoYoverse).', '+24% CRIT DMG for the party, plus ATK and EM: the pick for support players (HoYoverse).'],
      2: ['Constellation la plus recommandée par HoYoverse. Hors-terrain : +50 % de DGT CRIT des réactions stellaires ; sur le terrain : ses dégâts ×1,3. De C1 à C2 : +24–25 % en DPS principal, +19–21 % en sous-DPS.', 'HoYoverse’s most recommended constellation. Off-field: +50% CRIT DMG on Stellar reactions; on-field: her damage ×1.3. From C1 to C2: +24–25% as main DPS, +19–21% as sub-DPS.'],
      6: ['Compétence maintenue : attaque spéciale à 250 %, dégâts de suivi doublés au changement de perso, +10 % de dégâts de réactions stellaires.', 'Held Skill: special attack at 250%, follow-up damage doubled on swap, +10% Stellar reaction damage.'],
    },
    weapons: [
      ['Silverdawn', 'high', 'sig'],
      ['King\'s Squire', 'mid', ['Arme à forger : à C0, un seul déchaînement peut faire près de 600 000 dégâts (HoYoverse).', 'Craftable weapon: at C0, a single Burst can deal nearly 600,000 damage (HoYoverse).']],
      ['Breezeborne Refrain', 'mid', ['En soutien dans l’équipe de Vesna : 240k DPS contre 227k avec Rainbow Serpent’s Rain Bow.', 'As support in Vesna’s team: 240k DPS against 227k with Rainbow Serpent’s Rain Bow.'], { gain: '+6 %' }],
      ['Rainbow Serpent\'s Rain Bow', 'mid'],
    ],
  },
  Vesna: {
    version: null,
    sources: [FLIP, REVERIE],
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
    cons: 'mid high mid mid low high',
    consGains: { 1: ['+12,4 %', 1], 2: ['+15,3 %', 1], 3: ['+9,0 %', 1], 4: ['+6,7 %', 1], 5: ['+0,8 %', 1], 6: ['+33,5 %', 1] },
    consNotes: {
      1: ['Une compétence spéciale en plus et +20 % de dégâts. Gain de DPS d’équipe par rapport à la constellation précédente (4pcreverie, Emberwell R5).', 'One more special Skill and +20% damage. Team DPS gain over the previous constellation (4pcreverie, R5 Emberwell).'],
      2: ['Son aptitude A1 atteint directement le maximum de cumuls, +60 % d’ATQ.', 'Her A1 reaches max stacks at once, +60% ATK.'],
      4: ['Triple l’ATQ % et la Maîtrise données par son aptitude A4.', 'Triples the ATK% and EM from her A4.'],
      6: ['Multiplicateurs en plus et +20 % d’élévation pour elle. Équipe C6 : ×2,03 par rapport à C0.', 'Extra multipliers and +20% Elevation for herself. C6 team: ×2.03 over C0.'],
    },
    weapons: [['Beyond the Chrysalis', 'high', 'sig'], ['Emberwell', 'mid', ['Arme utilisée dans ses équipes chez FlipMeAC (R5 dans le calcul de 4pcreverie).', 'Weapon used in her FlipMeAC teams (R5 in 4pcreverie’s calc).']]],
  },
  Danica: {
    version: null,
    sources: [FLIP, KQMS],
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
    cons: 'high mid low low mid key',
    consGains: { 1: ['+15,2 %', 1], 2: ['+8,3 %', 1], 3: ['+4,5 %', 1], 4: ['+1,2 %', 1], 5: ['+7,0 %', 1], 6: ['+38,9 %', 1] },
    consNotes: {
      1: ['Gain de DPS d’équipe par rapport à la constellation précédente, équipe Danica + Alyosha C6 + Anastasya + Odette, rotation de 21 s (calcul KQMS).', 'Team DPS gain over the previous constellation, team Danica + C6 Alyosha + Anastasya + Odette, 21 s rotation (KQMS calc).'],
      6: ['Le plus gros palier : équipe C6 avec Torrents of Spring à 326k DPS, contre 153k à C0 avec Blade of Atonement (×2,12).', 'The biggest step: C6 team with Torrents of Spring at 326k DPS, against 153k at C0 with Blade of Atonement (×2.12).'],
    },
    weapons: [
      ['Torrents of Spring', 'high', 'sig', ['R1 contre Blade of Atonement R5 : +6,9 % à C0, +8,2 % à C1 (calcul KQMS).', 'R1 against R5 Blade of Atonement: +6.9% at C0, +8.2% at C1 (KQMS calc).'], { gain: ['+6,9 %', 1] }],
      ['Blade of Atonement', 'mid', ['Arme utilisée en DPS chez FlipMeAC ; référence R5 du calcul KQMS.', 'Weapon used as DPS in FlipMeAC’s sheets; R5 baseline of the KQMS calc.']],
    ],
  },
}
