// Nod-Krai and Snezhnaya, written from the KQM quick guides (read 2026-12-22).
// Parts of several guides could not be read: weapons are listed only where the
// guide named them, and gains are quoted only where it gave a figure.
export default {
  Dahlia: {
    version: '5.7',
    role: ['Soutien Hydro : bouclier et vitesse d’attaque', 'Hydro support: shield and attack speed'],
    dps: [
      ['Pas un perso de dégâts : son déchaînement crée un bouclier basé sur ses PV max, très efficace contre l’Hydro.', 'Not a damage dealer: his Burst creates a shield based on his Max HP, very strong against Hydro.'],
      ['Son passif donne jusqu’à 20 % de vitesse d’attaque au perso actif, maximum à 40 000 PV.', 'His passive gives up to 20% attack speed to the active character, maxed at 40,000 HP.'],
      ['Ses attaques normales ne sont jamais utilisées.', 'His normal attacks are never used.'],
    ],
    teams: [
      { n: ['Mono Géo', 'Mono Geo'], m: ['Ningguang', 'Illuga', 'Bennett', 'Dahlia'], t: ['Exemple du guide d’Illuga : bouclier et vitesse d’attaque pour un DPS sur le terrain.', 'Example from Illuga’s guide: shield and attack speed for an on-field DPS.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['Lancer E puis Q pour le bouclier, puis changer.', 'Cast E then Q for the shield, then swap.']],
    cons: 'low low low low low mid',
    consNotes: { 6: ['+10 % de vitesse d’attaque au perso actif, 30 % au total avec le passif.', '+10% attack speed for the active character, 30% total with the passive.'] },
    weapons: [],
  },
  Ineffa: {
    version: 'Luna V',
    role: ['Électro : DPS Lunar-Charged, déclencheuse Hyperbloom ou Surcharge, soutien', 'Electro: Lunar-Charged DPS, Hyperbloom or Overload trigger, support'],
    dps: [
      ['Son passif inflige des dégâts Électro de zone (65 % de son ATQ) comptés comme Lunar-Charged.', 'Her passive deals AoE Electro damage (65% of her ATK) counted as Lunar-Charged.'],
      ['Sa compétence crée un bouclier basé sur l’ATQ.', 'Her Skill creates an ATK-based shield.'],
      ['Elle augmente les dégâts de base Lunar-Charged de 0,7 % par 100 d’ATQ, jusqu’à 14 %.', 'She raises Lunar-Charged base damage by 0.7% per 100 ATK, up to 14%.'],
      ['Priorité des stats : Recharge (jusqu’au besoin) > CRIT > ATQ % > Maîtrise.', 'Stat priority: Energy Recharge (to requirement) > CRIT > ATK% > EM.'],
    ],
    teams: [
      { n: ['Lunar-Charged', 'Lunar-Charged'], m: ['Ineffa', 'Flins', 'Columbina', 'Sucrose'], t: ['Équipe de référence autour de Flins.', 'Reference team around Flins.'] },
      { n: ['Neuvillette', 'Neuvillette'], m: ['Ineffa', 'Neuvillette', 'Furina', 'Kaedehara Kazuha'], t: ['Ineffa ajoute des dégâts Lunar-Charged sur l’Hydro de Neuvillette.', 'Ineffa adds Lunar-Charged damage on Neuvillette’s Hydro.'] },
      { n: ['Hyperbloom', 'Hyperbloom'], m: ['Ineffa', 'Lauma', 'Columbina', 'Aino'], t: ['Ineffa déclenche les Hyperbloom.', 'Ineffa triggers the Hyperblooms.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['E puis Q (rotation de 16 à 20 s). Sur rotation courte : E ou Q, l’équipe, puis l’autre.', 'E then Q (16 to 20 s rotation). On a short rotation: E or Q, the team, then the other.']],
    cons: 'mid mid low mid low high',
    consNotes: {
      1: ['+2,5 % de bonus Lunar-Charged pour l’équipe par 100 d’ATQ, jusqu’à 50 %.', '+2.5% team Lunar-Charged bonus per 100 ATK, up to 50%.'],
      6: ['Sa meilleure constellation pour ses dégâts personnels selon KQM.', 'Her best constellation for personal damage according to KQM.'],
    },
    weapons: [
      ['Fractured Halo', 'high', 'sig', ['40 % de bonus Lunar-Charged et 24 % d’ATQ.', '40% Lunar-Charged bonus and 24% ATK.'], { gain: '+30–35 % vs Missive Windspear' }],
      ['Staff of the Scarlet Sands', 'mid'],
      ['Bloodsoaked Ruins', 'mid', ['Rend 12 d’énergie à peu près chaque rotation.', 'Restores 12 Energy about every rotation.']],
      ['Deathmatch', 'mid', ['Le meilleur 4★ en monocible.', 'Best 4-star on a single target.']],
    ],
  },
  Lauma: {
    version: 'Luna V',
    role: ['Dendro hors-terrain : soutien et dégâts Bloom et Lunar-Bloom', 'Off-field Dendro: Bloom and Lunar-Bloom support and damage'],
    dps: [
      ['Ses dégâts Lunar-Bloom utilisent sa Maîtrise et ses CRIT, ignorent la DÉF et ne montent pas avec l’ATQ.', 'Her Lunar-Bloom damage uses her EM and CRIT, ignores DEF and does not scale with ATK.'],
      ['Sa compétence maintenue ajoute un coup Lunar-Bloom ; son déchaînement donne 18 cumuls qui renforcent Bloom et Lunar-Bloom.', 'Her held Skill adds a Lunar-Bloom hit; her Burst gives 18 stacks that boost Bloom and Lunar-Bloom.'],
      ['Sa compétence applique du Dendro et réduit la RÉS Hydro et Dendro.', 'Her Skill applies Dendro and lowers Hydro and Dendro RES.'],
    ],
    teams: [
      { n: ['Bloom de Nilou', 'Nilou Bloom'], m: ['Lauma', 'Nilou', 'Sangonomiya Kokomi', 'Nahida'], t: ['Lauma renforce les graines de Nilou.', 'Lauma boosts Nilou’s cores.'] },
      { n: ['Lunar-Bloom', 'Lunar-Bloom'], m: ['Lauma', 'Nefer', 'Columbina', 'Nahida'], t: ['Équipe Lunar-Bloom autour de Nefer.', 'Lunar-Bloom team around Nefer.'] },
    ],
    combo: [['hold-E', 'Q', 'swap'], ['E maintenue puis Q (ou l’inverse). Avec Nefer sans Columbina : E simple puis Q.', 'Held E then Q (or the reverse). With Nefer and no Columbina: tap E then Q.']],
    cons: 'low high mid mid low high',
    consNotes: {
      1: ['Soins sur Lunar-Bloom : du confort, pas des dégâts.', 'Healing on Lunar-Bloom: comfort, not damage.'],
      6: ['Sa plus forte selon KQM.', 'Her strongest according to KQM.'],
    },
    weapons: [
      ['Nightweaver\'s Looking Glass', 'high', 'sig'],
      ['A Thousand Floating Dreams', 'mid'],
      ['Etherlight Spindlelute', 'mid'],
      ['Blackmarrow Lantern', 'mid'],
    ],
  },
  Flins: {
    version: 'Luna V',
    role: ['DPS Électro sur le terrain, Lunar-Charged direct', 'On-field Electro DPS, direct Lunar-Charged'],
    dps: [
      ['Son déchaînement fait l’essentiel de ses dégâts : priorité déchaînement > niveau 90 > compétence.', 'His Burst deals most of his damage: priority Burst > level 90 > Skill.'],
      ['Sa compétence convertit ses attaques normales et chargées en Électro.', 'His Skill converts his normal and charged attacks to Electro.'],
      ['Il augmente les dégâts de base Lunar-Charged de 0,7 % par 100 d’ATQ, jusqu’à 14 % à 2000 d’ATQ.', 'He raises Lunar-Charged base damage by 0.7% per 100 ATK, up to 14% at 2000 ATK.'],
    ],
    teams: [
      { n: ['Lunar-Charged', 'Lunar-Charged'], m: ['Flins', 'Ineffa', 'Columbina', 'Sucrose'], t: ['Équipe standard selon KQM.', 'Standard team according to KQM.'] },
      { n: ['Aino', 'Aino'], m: ['Flins', 'Ineffa', 'Aino', 'Sucrose'], t: ['Aino remplace Columbina pour l’Hydro et le niveau de Moonsign.', 'Aino replaces Columbina for Hydro and Moonsign level.'] },
    ],
    combo: [['E', 'N1', 'E', 'Q', 'N4', 'N4', 'N2', 'E', 'Q', 'N4'], ['Rotation KQM : E N1 E sQ 2[N4D] N2 E sQ N4D (N5). sQ = déchaînement spécial pendant la compétence ; D = sprint pour annuler.', 'KQM rotation: E N1 E sQ 2[N4D] N2 E sQ N4D (N5). sQ = special Burst during the Skill; D = dash cancel.']],
    cons: 'key mid low mid low high',
    consNotes: {
      1: ['Recharge de la lance à 4 s et 8 d’énergie par Lunar-Charged : une de ses meilleures.', 'Spear cooldown down to 4 s and 8 Energy per Lunar-Charged: one of his best.'],
      6: ['Lunar-Charged +35 %, +10 % pour les alliés : sa meilleure selon KQM.', 'Lunar-Charged +35%, +10% for allies: his best according to KQM.'],
    },
    weapons: [['Bloodsoaked Ruins', 'high', 'sig'], ['Prospector\'s Shovel', 'mid'], ['Deathmatch', 'mid'], ['Ballad of the Fjords', 'mid']],
  },
  Aino: {
    version: 'Luna I',
    role: ['Soutien Hydro hors-terrain, +1 niveau de Moonsign', 'Off-field Hydro support, +1 Moonsign level'],
    dps: [
      ['Son déchaînement applique de l’Hydro de zone depuis l’extérieur du terrain.', 'Her Burst applies AoE Hydro from off-field.'],
      ['Elle monte le niveau de Moonsign de l’équipe de 1, ce qui active les sets Moonsign.', 'She raises the team’s Moonsign level by 1, enabling the Moonsign sets.'],
    ],
    teams: [
      { n: ['Lunar-Charged', 'Lunar-Charged'], m: ['Aino', 'Flins', 'Ineffa', 'Sucrose'], t: ['Hydro et Moonsign pour Flins.', 'Hydro and Moonsign for Flins.'] },
      { n: ['Yoimiya', 'Yoimiya'], m: ['Aino', 'Ineffa', 'Yoimiya', 'Bennett'], t: ['Exemple d’équipe du guide KQM.', 'Example team from the KQM guide.'] },
      { n: ['Chasca', 'Chasca'], m: ['Aino', 'Ineffa', 'Chasca', 'Chevreuse'], t: ['Avec Chevreuse C6 selon KQM.', 'With C6 Chevreuse according to KQM.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['E puis Q, et laisser l’Hydro tourner.', 'E then Q, and let the Hydro work.']],
    cons: 'mid mid low low low mid',
    consNotes: { 2: ['Hydro de zone hors-terrain : 25 % de son ATQ et 100 % de sa Maîtrise, toutes les 5 s.', 'Off-field AoE Hydro: 25% of her ATK and 100% of her EM, every 5 s.'] },
    weapons: [],
  },
  Nefer: {
    role: ['DPS Dendro sur le terrain, Lunar-Bloom', 'On-field Dendro DPS, Lunar-Bloom'],
    dps: [
      ['Sa compétence la fait entrer en Danse de l’ombre ; son attaque chargée spéciale consomme de la Rosée verdoyante.', 'Her Skill puts her in Shadow Dance; her special charged attack consumes Verdant Dew.'],
      ['Les coups de son ombre sont du Lunar-Bloom et font la grande majorité de ses dégâts.', 'Her shade’s hits are Lunar-Bloom and deal the vast majority of her damage.'],
      ['Elle monte les dégâts de base Lunar-Bloom selon sa Maîtrise, jusqu’à 14 % à 800.', 'She raises Lunar-Bloom base damage from her EM, up to 14% at 800.'],
      ['Elle a besoin d’un coéquipier de Nod-Krai ; son déchaînement est faible.', 'She needs a Nod-Krai teammate; her Burst is weak.'],
    ],
    teams: [
      { n: ['Lunar-Bloom', 'Lunar-Bloom'], m: ['Nefer', 'Lauma', 'Columbina', 'Nahida'], t: ['Lauma est sa meilleure partenaire selon KQM.', 'Lauma is her best partner according to KQM.'] },
      { n: ['Petit budget', 'Limited roster'], m: ['Nefer', 'Aino', 'Collei', 'Kuki Shinobu'], t: ['Équipe accessible du guide KQM.', 'Accessible team from the KQM guide.'] },
    ],
    combo: [['E', 'CA3', 'E', 'CA3', 'Q'], ['Deux charges de compétence : une rotation de 18 s ou plus permet deux E. Priorité compétence > déchaînement.', 'Two Skill charges: an 18 s+ rotation allows two Skills. Priority Skill > Burst.']],
    cons: 'mid mid low mid low high',
    consNotes: { 6: ['Très forte selon KQM.', 'Very strong according to KQM.'] },
    weapons: [['Reliquary of Truth', 'high', 'sig']],
  },
  Durin: {
    version: '7.1',
    role: ['Pyro hors-terrain : soutien (forme blanche) ou DPS Fonte et Vaporisation (forme sombre)', 'Off-field Pyro: support (White form) or Melt and Vaporize DPS (Dark form)'],
    dps: [
      ['Son déchaînement est le cœur du kit. Forme blanche : Pyro de zone régulier et RÉS Pyro baissée de 20 % (35 % avec le passif Hexerei).', 'His Burst is the core of his kit. White form: steady AoE Pyro and Pyro RES down 20% (35% with the Hexerei passive).'],
      ['Forme sombre : Pyro monocible et dégâts de Fonte et Vaporisation +40 % (70 % avec Hexerei).', 'Dark form: single-target Pyro and Melt and Vaporize damage +40% (70% with Hexerei).'],
      ['Son passif augmente les dégâts de base du déchaînement selon l’ATQ, jusqu’à ×1,75 à 2500 d’ATQ.', 'His passive raises Burst base damage from ATK, up to ×1.75 at 2500 ATK.'],
    ],
    teams: [
      { n: ['Varka', 'Varka'], m: ['Durin', 'Varka', 'Nicole', 'Prune'], t: ['Durin et Nicole soutiennent Varka.', 'Durin and Nicole support Varka.'] },
      { n: ['Lohen', 'Lohen'], m: ['Durin', 'Lohen', 'Nicole', 'Citlali'], t: ['Équipe Fonte inverse autour de Lohen.', 'Reverse Melt team around Lohen.'] },
    ],
    combo: [['E', 'Q', 'E', 'swap'], ['Forme blanche : E deux fois (E Q E). Forme sombre : E, une attaque normale, puis Q.', 'White form: Skill twice (E Q E). Dark form: E, one normal attack, then Q.']],
    cons: 'mid key mid mid low high',
    consNotes: {
      2: ['+50 % de dégâts Pyro et de l’élément associé : la meilleure avant C6.', '+50% Pyro and matching element damage: the best before C6.'],
      6: ['Ignore 30 % de la DÉF (40 % de plus en forme sombre) : la plus forte pour ses dégâts.', 'Ignores 30% DEF (40% more in Dark form): the strongest for his damage.'],
    },
    weapons: [['Athame Artis', 'high', 'sig'], ['Freedom-Sworn', 'mid'], ['Wolf-Fang', 'mid', ['Le meilleur 4★ selon KQM.', 'Best 4-star according to KQM.']], ['Favonius Sword', 'mid']],
  },
  Jahoda: {
    role: ['Soigneuse Anémo, +1 niveau de Moonsign', 'Anemo healer, +1 Moonsign level'],
    dps: [
      ['Ses soins (déchaînement) montent avec l’ATQ ; sa compétence est sa principale source de dégâts.', 'Her healing (Burst) scales with ATK; her Skill is her main damage source.'],
      ['Ses robots s’adaptent à l’élément majoritaire de l’équipe : plus de dégâts en Pyro, plus de soins en Hydro, un robot de plus en Électro.', 'Her robots adapt to the team’s main element: more damage with Pyro, more healing with Hydro, one more robot with Electro.'],
      ['+100 de Maîtrise au perso actif quand ses robots le soignent au-dessus de 70 % de PV.', '+100 EM to the active character when her robots heal them above 70% HP.'],
    ],
    teams: [
      { n: ['Flins', 'Flins'], m: ['Jahoda', 'Flins', 'Mona', 'Fischl'], t: ['Soins et Moonsign pour Flins.', 'Healing and Moonsign for Flins.'] },
      { n: ['Ineffa', 'Ineffa'], m: ['Jahoda', 'Ineffa', 'Mona', 'Durin'], t: ['Exemple d’équipe du guide KQM.', 'Example team from the KQM guide.'] },
    ],
    combo: [['E', 'E', 'Q', 'swap'], ['Taper E deux fois (pas maintenir), puis Q.', 'Tap E twice (don’t hold), then Q.']],
    cons: 'low mid low mid mid high',
    consNotes: { 6: ['+5 % de taux CRIT et +40 % de DGT CRIT aux alliés Moonsign : sa meilleure.', '+5% CRIT Rate and +40% CRIT DMG to Moonsign allies: her best.'] },
    weapons: [],
  },
  Columbina: {
    version: '7.0',
    role: ['Soutien Hydro hors-terrain des réactions lunaires', 'Off-field Hydro support for Lunar reactions'],
    dps: [
      ['Elle convertit Électro-Chargé, Bloom et Cristallisation Hydro en leurs versions lunaires.', 'She converts Electro-Charged, Bloom and Hydro Crystallize into their Lunar versions.'],
      ['Sa compétence accumule de la gravité sur les réactions lunaires proches ; l’Interférence gravitationnelle fait ses dégâts hors-terrain.', 'Her Skill builds Gravity from nearby Lunar reactions; Gravity Interference is her off-field damage.'],
      ['Son déchaînement augmente les dégâts des réactions lunaires de l’équipe. Elle monte avec les PV.', 'Her Burst raises the team’s Lunar reaction damage. She scales with HP.'],
    ],
    teams: [
      { n: ['Lunar-Charged', 'Lunar-Charged'], m: ['Columbina', 'Ineffa', 'Flins', 'Sucrose'], t: ['Équipe de référence autour de Flins.', 'Reference team around Flins.'] },
      { n: ['Lunar-Bloom', 'Lunar-Bloom'], m: ['Columbina', 'Lauma', 'Nefer', 'Sucrose'], t: ['Équipe autour de Nefer.', 'Team around Nefer.'] },
      { n: ['Lunar-Crystallize', 'Lunar-Crystallize'], m: ['Columbina', 'Zibai', 'Linnea', 'Illuga'], t: ['Triple Géo autour de Zibai.', 'Triple Geo around Zibai.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['Hors du terrain : E puis Q.', 'Off-field: E then Q.']],
    cons: 'low key low high low high',
    consNotes: {
      1: ['Peu d’impact : son arme signature apporte plus.', 'Little impact: her signature weapon adds more.'],
      4: ['Réduit son besoin de Recharge de 65 %.', 'Cuts her Energy Recharge needs by 65%.'],
    },
    weapons: [['Nocturne\'s Curtain Call', 'high', 'sig'], ['Sacrificial Jade', 'mid'], ['Prototype Amber', 'mid'], ['Favonius Codex', 'mid']],
  },
  Zibai: {
    version: 'Luna VI',
    role: ['DPS Géo sur le terrain, Lunar-Crystallize', 'On-field Geo DPS, Lunar-Crystallize'],
    dps: [
      ['Sa compétence la met en Déphasage lunaire pendant 15 s : sa 4e attaque normale et sa compétence spéciale frappent deux fois, dont un coup Lunar-Crystallize.', 'Her Skill puts her in Lunar Phase Shift for 15 s: her 4th normal attack and special Skill hit twice, one of them Lunar-Crystallize.'],
      ['Elle gagne 15 % de DÉF par allié Géo et 60 de Maîtrise par allié Hydro. Monter la DÉF.', 'She gains 15% DEF per Geo ally and 60 EM per Hydro ally. Build DEF.'],
    ],
    teams: [
      { n: ['Triple Géo', 'Triple Geo'], m: ['Zibai', 'Illuga', 'Linnea', 'Columbina'], t: ['Équipe de référence selon KQM.', 'Reference team according to KQM.'] },
      { n: ['Petit budget', 'Limited roster'], m: ['Zibai', 'Aino', 'Gorou', 'Kachina'], t: ['Équipe accessible du guide KQM.', 'Accessible team from the KQM guide.'] },
    ],
    combo: [['E', 'N4', 'N4', 'E'], ['Priorité compétence > niveau = déchaînement. Le détail du combo n’a pas pu être lu.', 'Priority Skill > level = Burst. The full combo could not be read.']],
    cons: 'mid mid mid high low high',
    consNotes: { 6: ['Sa meilleure de loin selon KQM.', 'Her best by far according to KQM.'] },
    weapons: [['Lightbearing Moonshard', 'high', 'sig']],
  },
  Illuga: {
    version: '7.1',
    role: ['Soutien Géo des dégâts Géo et Lunar-Crystallize', 'Geo support for Geo and Lunar-Crystallize damage'],
    dps: [
      ['Son déchaînement donne des cumuls Chant du rossignol (36 par lancer en pratique) qui ajoutent des dégâts de base selon sa Maîtrise.', 'His Burst grants Nightingale’s Song stacks (36 per cast in practice) that add base damage from his EM.'],
      ['Le bonus est plus fort sur le Lunar-Crystallize direct ; il ne peut pas l’activer seul.', 'The bonus is bigger on direct Lunar-Crystallize; he cannot enable it alone.'],
      ['Priorité déchaînement > niveau ; monter au 80/90 pour la Maîtrise.', 'Priority Burst > level; ascend to 80/90 for EM.'],
    ],
    teams: [
      { n: ['Zibai', 'Zibai'], m: ['Illuga', 'Zibai', 'Columbina', 'Yelan'], t: ['Bonus Géo et Lunar-Crystallize pour Zibai.', 'Geo and Lunar-Crystallize bonus for Zibai.'] },
      { n: ['Itto', 'Itto'], m: ['Illuga', 'Arataki Itto', 'Columbina', 'Linnea'], t: ['Exemple d’équipe du guide KQM.', 'Example team from the KQM guide.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['E puis Q avant le DPS.', 'E then Q before the DPS.']],
    cons: 'low key low mid low high',
    consNotes: {
      2: ['La plus importante : 4 pièces Silken Moon’s Serenade actives en permanence.', 'The most important: permanent 4-piece Silken Moon’s Serenade uptime.'],
      6: ['De loin la plus forte pour les dégâts d’équipe.', 'By far the strongest for team damage.'],
    },
    weapons: [],
  },
  Varka: {
    version: '7.1',
    role: ['DPS Anémo sur le terrain, double élément', 'On-field Anemo DPS, dual element'],
    dps: [
      ['Sa compétence le met en Sturm und Drang : attaques normales et chargées en Anémo plus un élément de l’équipe (Pyro, Hydro, Électro, Cryo).', 'His Skill puts him in Sturm und Drang: normal and charged attacks deal Anemo plus a team element (Pyro, Hydro, Electro, Cryo).'],
      ['Sa compétence spéciale a 2 charges et se recharge plus vite à chaque coup normal.', 'His special Skill has 2 charges and recharges faster with each normal hit.'],
      ['Priorité CRIT > ATQ % > ATQ fixe ; son déchaînement ne vaut en général pas le coup.', 'Priority CRIT > ATK% > flat ATK; his Burst is generally not worth using.'],
    ],
    teams: [
      { n: ['Hexerei', 'Hexerei'], m: ['Varka', 'Prune', 'Nicole', 'Durin'], t: ['Durin et Nicole soutiennent, Prune buffe l’Anémo.', 'Durin and Nicole support, Prune buffs Anemo.'] },
      { n: ['Hydro', 'Hydro'], m: ['Varka', 'Prune', 'Furina', 'Mona'], t: ['Variante Hydro du guide KQM.', 'Hydro variant from the KQM guide.'] },
    ],
    combo: [['E', 'N5', 'E', 'N5', 'E', 'N2'], ['Rotation KQM : E 2[N5 sE] (N2). sE = compétence spéciale.', 'KQM rotation: E 2[N5 sE] (N2). sE = special Skill.']],
    cons: 'mid high low mid low key',
    consNotes: { 6: ['Jusqu’à +80 % de DGT CRIT : sa meilleure de loin.', 'Up to +80% CRIT DMG: his best by far.'] },
    weapons: [
      ['Gest of the Mighty Wolf', 'high', 'sig', ['À prendre avant ses constellations selon KQM.', 'Get it before his constellations according to KQM.']],
      ['A Thousand Blazing Suns', 'mid'], ['Beacon of the Reed Sea', 'mid'], ['Serpent Spine', 'mid'],
    ],
  },
  Lohen: {
    version: '7.1',
    role: ['DPS Cryo sur le terrain, active la Fonte', 'On-field Cryo DPS, Melt enabler'],
    dps: [
      ['Sa compétence ouvre le mode Masterstroke : attaques normales, chargées et plongeantes en Cryo, liées au niveau de compétence.', 'His Skill opens Masterstroke mode: normal, charged and plunging attacks become Cryo and scale with the Skill level.'],
      ['Sa compétence spéciale et son déchaînement montent avec la Volonté de vaincre accumulée par l’équipe.', 'His special Skill and Burst scale with Will to Win built by the team.'],
      ['Priorité Recharge (jusqu’au besoin) > CRIT > ATQ % ≥ Maîtrise.', 'Priority Energy Recharge (to requirement) > CRIT > ATK% ≥ EM.'],
    ],
    teams: [
      { n: ['Hexerei', 'Hexerei'], m: ['Lohen', 'Durin', 'Nicole', 'Citlali'], t: ['Sa meilleure équipe selon KQM.', 'His best team according to KQM.'] },
      { n: ['Fonte', 'Melt'], m: ['Lohen', 'Durin', 'Nicole', 'Sucrose'], t: ['Variante avec Sucrose à la place de Citlali.', 'Variant with Sucrose instead of Citlali.'] },
    ],
    combo: [['E', 'N1', 'CA', 'N1', 'CA', 'E', 'Q'], ['Rotation KQM moyenne : E 2[N1C] E/Q 4[N1C] E 5[N1C] E.', 'Average KQM rotation: E 2[N1C] E/Q 4[N1C] E 5[N1C] E.']],
    cons: 'mid low mid low low high',
    consNotes: { 6: ['Le plus gros gain de DPS de ses constellations selon KQM ; les autres ne valent pas le coup sauf C1 et C3.', 'The biggest DPS gain of his constellations according to KQM; the others are not worth it except C1 and C3.'] },
    weapons: [['Disaster and Remorse', 'high', 'sig'], ['Primordial Jade Winged-Spear', 'mid'], ['Crimson Moon\'s Semblance', 'mid'], ['Staff of the Scarlet Sands', 'mid']],
  },
  Linnea: {
    version: 'Luna VI',
    role: ['Géo hors-terrain : dégâts, soins et soutien Lunar-Crystallize', 'Off-field Geo: damage, healing and Lunar-Crystallize support'],
    dps: [
      ['Elle monte avec la DÉF : +0,7 % de dégâts de base Lunar-Crystallize par 100 de DÉF, jusqu’à 14 %.', 'She scales with DEF: +0.7% Lunar-Crystallize base damage per 100 DEF, up to 14%.'],
      ['Sa compétence fait ses dégâts hors-terrain ; son déchaînement sert aux soins.', 'Her Skill deals her off-field damage; her Burst is for healing.'],
      ['Elle a besoin d’un allié Hydro ; Zibai est son DPS.', 'She needs an Hydro ally; Zibai is her DPS.'],
    ],
    teams: [
      { n: ['Zibai', 'Zibai'], m: ['Zibai', 'Linnea', 'Columbina', 'Illuga'], t: ['Équipe de référence selon KQM.', 'Reference team according to KQM.'] },
      { n: ['Petit budget', 'Limited roster'], m: ['Linnea', 'Noelle', 'Aino', 'Gorou'], t: ['Équipe accessible du guide KQM.', 'Accessible team from the KQM guide.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['Priorité compétence > niveau > déchaînement.', 'Priority Skill > level > Burst.']],
    cons: 'high mid mid mid low high',
    weapons: [['Golden Frostbound Oath', 'high', 'sig']],
  },
  Nicole: {
    version: 'Luna VIII',
    role: ['Soutien hors-terrain : ATQ et bouclier', 'Off-field support: ATK and shield'],
    dps: [
      ['Sa compétence donne de l’ATQ fixe à l’équipe et un bouclier basé sur son ATQ.', 'Her Skill gives the team flat ATK and an ATK-based shield.'],
      ['Son déchaînement invoque des projections pendant 20 s qui frappent selon l’ATQ du perso actif.', 'Her Burst summons projections for 20 s that hit based on the active character’s ATK.'],
      ['+300 d’ATQ aux persos Hexerei qui entrent sur le terrain (passif).', '+300 ATK to Hexerei characters entering the field (passive).'],
    ],
    teams: [
      { n: ['Varka', 'Varka'], m: ['Nicole', 'Varka', 'Durin', 'Prune'], t: ['Équipe Hexerei de référence.', 'Reference Hexerei team.'] },
      { n: ['Varka avec Venti', 'Varka with Venti'], m: ['Nicole', 'Varka', 'Durin', 'Venti'], t: ['Venti remplace Prune.', 'Venti replaces Prune.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['E puis Q en début de rotation.', 'E then Q at the start of the rotation.']],
    cons: 'mid mid mid mid low high',
    consNotes: {
      1: ['Un peu meilleure que son arme signature dans la plupart des équipes.', 'Slightly better than her signature weapon in most teams.'],
      6: ['Ignore 40 % de la DÉF ennemie : excellente.', 'Ignores 40% enemy DEF: excellent.'],
    },
    weapons: [['Angelos\' Heptades', 'high', 'sig', ['Grosse ATQ selon KQM.', 'Big ATK according to KQM.']]],
  },
  Prune: {
    version: 'Luna VII',
    role: ['Soutien Anémo : bonus de dégâts pour l’équipe', 'Anemo support: team damage bonus'],
    dps: [
      ['Elle donne un bonus de dégâts à toute l’équipe, et de l’ATQ % aux DPS Anémo Hexerei.', 'She gives the whole team a damage bonus, and ATK% to Hexerei Anemo DPS.'],
      ['Son déchaînement est sa principale source de bonus ; elle vise 4000 d’ATQ.', 'Her Burst is her main buff source; aim for 4000 ATK.'],
      ['Priorité niveau >> déchaînement > compétence.', 'Priority level >> Burst > Skill.'],
    ],
    teams: [
      { n: ['Varka', 'Varka'], m: ['Prune', 'Varka', 'Durin', 'Nicole'], t: ['Avec 4 pièces Ombre verte.', 'With 4-piece Viridescent Venerer.'] },
      { n: ['Petit budget', 'Limited roster'], m: ['Prune', 'Fischl', 'Keqing', 'Kirara'], t: ['Équipe accessible du guide KQM.', 'Accessible team from the KQM guide.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['E puis Q avant le DPS.', 'E then Q before the DPS.']],
    cons: 'mid mid low low low key',
    consNotes: { 6: ['Sa meilleure constellation selon KQM.', 'Her best constellation according to KQM.'] },
    weapons: [],
  },
  Sandrone: {
    version: '7.1',
    role: ['DPS Cryo sur le terrain, Stellar-Conduct', 'On-field Cryo DPS, Stellar-Conduct'],
    dps: [
      ['Son attaque chargée (rayon) fait l’essentiel de ses dégâts ; attaques normales et plongeantes jamais utilisées.', 'Her charged attack (beam) deals most of her damage; normal and plunging attacks are never used.'],
      ['Le Stellar-Conduct monte avec ATQ, CRIT et Maîtrise ; le bonus Cryo ne compte pas.', 'Stellar-Conduct scales with ATK, CRIT and EM; Cryo DMG bonus does not apply.'],
      ['Elle a besoin d’un allié Électro.', 'She needs an Electro ally.'],
    ],
    teams: [
      { n: ['Stellar-Conduct', 'Stellar-Conduct'], m: ['Sandrone', 'Yae Miko', 'Odette', 'Escoffier'], t: ['Équipe de référence selon KQM.', 'Reference team according to KQM.'] },
      { n: ['Vodyanitsa', 'Vodyanitsa'], m: ['Sandrone', 'Alyosha', 'Odette', 'Vodyanitsa'], t: ['Avec Alyosha C6 selon KQM.', 'With C6 Alyosha according to KQM.'] },
    ],
    combo: [['CA', 'E', 'CA', 'E', 'CA', 'E', 'Q'], ['C0 : 3[C E] (Q). À partir de C1, deux attaques chargées par passage : 2[C E] (Q).', 'C0: 3[C E] (Q). From C1, two charged attacks per field time: 2[C E] (Q).']],
    cons: 'mid mid mid high low key',
    consGains: { 6: '×2+' },
    consNotes: { 6: ['Fait plus que doubler ses dégâts personnels par rapport à C0 selon KQM.', 'More than doubles her personal damage compared to C0 according to KQM.'] },
    weapons: [['A Teaspoon of Transcendence', 'high', 'sig'], ['A Thousand Blazing Suns', 'mid'], ['Blade of Atonement', 'mid'], ['Tidal Shadow', 'mid', ['À raffinement 5.', 'At refinement 5.']]],
  },
  Vodyanitsa: {
    version: '7.1',
    role: ['Soutien Hydro : soins et bonus pour Cryo, Hydro et Stellar Swirl', 'Hydro support: healing and buffs for Cryo, Hydro and Stellar Swirl'],
    dps: [
      ['Sa compétence soigne le perso actif et applique de l’Hydro toutes les 3 s, avec baisse de RÉS Hydro et Cryo.', 'Her Skill heals the active character and applies Hydro every 3 s, with Hydro and Cryo RES shred.'],
      ['Son passif ajoute des dégâts de base selon ses PV max au-delà de 40 000, jusqu’à 65 000.', 'Her passive adds base damage from her Max HP above 40,000, up to 65,000.'],
      ['Son déchaînement est souvent sauté.', 'Her Burst is often skipped.'],
    ],
    teams: [
      { n: ['Stellar-Conduct', 'Stellar-Conduct'], m: ['Vodyanitsa', 'Sandrone', 'Odette', 'Alyosha'], t: ['Soins et Hydro pour Sandrone.', 'Healing and Hydro for Sandrone.'] },
      { n: ['Neuvillette', 'Neuvillette'], m: ['Vodyanitsa', 'Neuvillette', 'Furina', 'Escoffier'], t: ['Soutien Hydro et soins.', 'Hydro support and healing.'] },
    ],
    combo: [['E', 'swap'], ['Dans la plupart des équipes : E puis changer.', 'In most teams: E then swap.']],
    cons: 'high mid low mid low high',
    consNotes: { 1: ['Strictement meilleure que son arme signature selon KQM.', 'Strictly better than her signature weapon according to KQM.'] },
    weapons: [['Hymn of the Maelstrom', 'mid', 'sig', ['Meilleure de peu selon KQM.', 'Best by a small margin according to KQM.']], ['Thrilling Tales of Dragon Slayers', 'mid'], ['Prototype Amber', 'mid'], ['Sacrificial Jade', 'mid']],
  },
  Alyosha: {
    version: '7.0',
    role: ['Soutien Électro : soins et bonus Stellar-Conduct', 'Electro support: healing and Stellar-Conduct buffs'],
    dps: [
      ['Pas un DPS : son compagnon Tugarin soigne le perso actif quand il attaque.', 'Not a DPS: his companion Tugarin heals the active character when it attacks.'],
      ['Il donne de l’ATQ % (selon le niveau de compétence) et un bonus fixe aux dégâts Stellar-Conduct.', 'He gives ATK% (from Skill level) and a fixed Stellar-Conduct damage bonus.'],
      ['Compétence et déchaînement gagnent des dégâts avec la Recharge, jusqu’à 70 % à 200 %.', 'Skill and Burst gain damage from Energy Recharge, up to 70% at 200%.'],
    ],
    teams: [
      { n: ['Stellar-Conduct', 'Stellar-Conduct'], m: ['Alyosha', 'Sandrone', 'Odette', 'Yae Miko'], t: ['Exemple d’équipe du guide KQM.', 'Example team from the KQM guide.'] },
      { n: ['Arlecchino', 'Arlecchino'], m: ['Alyosha', 'Arlecchino', 'Chevreuse', 'Bennett'], t: ['Soutien polyvalent.', 'General support.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['E puis Q (ou Q puis E pour recharger un allié).', 'E then Q (or Q then E to battery an ally).']],
    cons: 'mid key low low low high',
    consNotes: { 6: ['Double ses bonus d’ATQ et de Stellar-Conduct, +100 de Maîtrise au perso actif.', 'Doubles his ATK and Stellar-Conduct buffs, +100 EM to the active character.'] },
    weapons: [],
  },
  Odette: {
    version: '7.0',
    role: ['Soutien Cryo hors-terrain, Stellar Glimmer', 'Off-field Cryo support, Stellar Glimmer'],
    dps: [
      ['Sa compétence inflige du Cryo de zone et crée un double dansant pendant 20 s.', 'Her Skill deals AoE Cryo and creates a dancing double for 20 s.'],
      ['Elle convertit Superconduction et Dispersion Cryo en réactions stellaires.', 'She converts Superconduct and Cryo Swirl into Stellar reactions.'],
      ['Priorité CRIT > ATQ % > Maîtrise. Ses attaques normales ne servent presque jamais.', 'Priority CRIT > ATK% > EM. Her normal attacks are almost never used.'],
    ],
    teams: [
      { n: ['Stellar-Conduct', 'Stellar-Conduct'], m: ['Odette', 'Yae Miko', 'Sandrone', 'Qiqi'], t: ['Équipe de référence selon KQM.', 'Reference team according to KQM.'] },
      { n: ['Wriothesley', 'Wriothesley'], m: ['Odette', 'Yae Miko', 'Wriothesley', 'Beidou'], t: ['Avec Beidou C6 selon KQM.', 'With C6 Beidou according to KQM.'] },
    ],
    combo: [['E', 'E', 'swap'], ['E E par défaut ; Q E seulement si ça ne ralentit pas l’équipe.', 'E E by default; Q E only when it doesn’t slow the team.']],
    cons: 'mid high low mid mid key',
    consNotes: {
      2: ['42 % d’ATQ pour l’équipe et 20 % de baisse de RÉS.', '42% team ATK and 20% RES shred.'],
      6: ['Son plus gros palier selon KQM.', 'Her biggest power spike according to KQM.'],
    },
    weapons: [['Whitelake Frostfeather', 'high', 'sig'], ['Finale of the Deep', 'mid'], ['Aquila Favonia', 'mid'], ['Primordial Jade Cutter', 'mid']],
  },
}
