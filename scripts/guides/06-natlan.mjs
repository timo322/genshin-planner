export default {
  Kachina: {
    role: ['Sous-DPS Géo hors-terrain', 'Off-field Geo sub-DPS'],
    dps: [
      ['Sa compétence la fait monter sur une foreuse qui frappe en Géo, même hors-terrain.', 'Her Skill puts her on a drill that strikes with Geo, even off-field.'],
      ['Elle donne un bonus de dégâts Géo au perso actif (passif).', 'She grants Geo damage bonus to the active character (passive).'],
    ],
    teams: [
      { n: ['Géo', 'Geo'], m: ['Navia', 'Kachina', 'Zhongli', 'Bennett'], t: ['Bonus Géo pour Navia.', 'Geo buffs for Navia.'] },
      { n: ['Géo Itto', 'Itto Geo'], m: ['Arataki Itto', 'Kachina', 'Gorou', 'Zhongli'], t: ['Dégâts Géo hors-terrain.', 'Off-field Geo damage.'] },
    ],
    combo: [['E', 'swap'], ['E puis changer : la foreuse continue seule.', 'E then swap: the drill keeps going.']],
    cons: 'low mid low mid low mid',
    weapons: [['Footprint of the Rainbow', 'mid'], ['Favonius Lance', 'mid'], ['Deathmatch', 'mid']],
  },
  Kinich: {
    role: ['DPS Dendro sur le terrain', 'On-field Dendro DPS'],
    dps: [
      ['Sa compétence le fait tourner au grappin autour d’un ennemi et tirer des Dendro puissants.', 'His Skill makes him swing around an enemy with his grapple and fire strong Dendro shots.'],
      ['Il gagne des cumuls en tournant ; les Brûlures renforcent son tir (passif).', 'He builds stacks while swinging; Burning powers up his shot (passive).'],
    ],
    teams: [
      { n: ['Brûlure', 'Burning'], m: ['Kinich', 'Emilie', 'Bennett', 'Xilonen'], t: ['Brûlure continue pour ses bonus.', 'Constant Burning for his buffs.'] },
      { n: ['Hyperbloom', 'Hyperbloom'], m: ['Kinich', 'Furina', 'Kuki Shinobu', 'Xilonen'], t: ['Graines et soins.', 'Seeds and healing.'] },
    ],
    combo: [['E', 'N1', 'N1', 'N1', 'Q'], ['Tourner avec E et tirer à chaque cumul complet.', 'Swing with E and shoot at every full stack.']],
    cons: 'mid mid low low low high',
    weapons: [['Fang of the Mountain King', 'high', 'sig'], ['Earth Shaker', 'mid'], ['Mailed Flower', 'mid']],
  },
  Mualani: {
    role: ['DPS Hydro (surf et morsures)', 'Hydro DPS (surf and bites)'],
    dps: [
      ['Sa compétence la fait surfer ; toucher les ennemis donne des cumuls de morsure selon ses PV max.', 'Her Skill makes her surf; hitting enemies builds bite stacks scaling with her max HP.'],
      ['Elle brille en Vaporisation avec un soutien Pyro.', 'She shines in Vaporize with a Pyro support.'],
    ],
    teams: [
      { n: ['Vaporisation', 'Vaporize'], m: ['Mualani', 'Xilonen', 'Bennett', 'Kaedehara Kazuha'], t: ['Pyro et réduction de RÉS.', 'Pyro and RES shred.'] },
      { n: ['Vaporisation Xiangling', 'Xiangling Vaporize'], m: ['Mualani', 'Xiangling', 'Bennett', 'Xilonen'], t: ['Pyro hors-terrain.', 'Off-field Pyro.'] },
    ],
    combo: [['E', 'N1', 'N1', 'N1', 'Q'], ['Surfer entre les ennemis puis mordre avec trois cumuls.', 'Surf through enemies then bite with three stacks.']],
    cons: 'mid mid low low low high',
    weapons: [['Surf\'s Up', 'high', 'sig'], ['Ring of Yaxche', 'mid'], ['Prototype Amber', 'mid']],
  },
  Xilonen: {
    role: ['Soutien Géo : réduction de RÉS et soins', 'Geo support: RES shred and healing'],
    dps: [
      ['Sa compétence la met sur patins : elle réduit la RÉS des éléments de l’équipe.', 'Her Skill puts her on skates: she lowers the RES of the team’s elements.'],
      ['Son déchaînement soigne ou augmente les dégâts selon l’équipe.', 'Her Burst heals or boosts damage depending on the team.'],
    ],
    teams: [
      { n: ['Mavuika', 'Mavuika'], m: ['Mavuika', 'Xilonen', 'Bennett', 'Citlali'], t: ['Réduction de RÉS Pyro.', 'Pyro RES shred.'] },
      { n: ['Mualani', 'Mualani'], m: ['Mualani', 'Xilonen', 'Bennett', 'Kaedehara Kazuha'], t: ['Réduction de RÉS Hydro et Pyro.', 'Hydro and Pyro RES shred.'] },
    ],
    combo: [['E', 'N2', 'Q', 'swap'], ['E puis deux attaques pour activer la réduction de RÉS.', 'E then two attacks to activate the RES shred.']],
    cons: 'mid high low mid low high',
    weapons: [['Peak Patrol Song', 'high', 'sig'], ['Favonius Sword', 'mid'], ['Freedom-Sworn', 'mid']],
  },
  Chasca: {
    role: ['DPS Anémo à l’arc (vol)', 'Anemo bow DPS (flight)'],
    dps: [
      ['Sa compétence la fait voler ; son tir chargé lance des balles qui prennent l’élément des alliés.', 'Her Skill makes her fly; her charged shot fires bullets taking her allies’ elements.'],
      ['Ses dégâts montent avec le nombre d’éléments Pyro, Hydro, Électro ou Cryo dans l’équipe.', 'Her damage grows with the Pyro, Hydro, Electro or Cryo elements in her team.'],
    ],
    teams: [
      { n: ['Multi-éléments', 'Multi-element'], m: ['Chasca', 'Bennett', 'Furina', 'Ororon'], t: ['Trois éléments différents pour ses balles.', 'Three different elements for her bullets.'] },
      { n: ['Fonte', 'Melt'], m: ['Chasca', 'Mavuika', 'Citlali', 'Bennett'], t: ['Balles Pyro et Cryo.', 'Pyro and Cryo bullets.'] },
    ],
    combo: [['E', 'CA', 'CA', 'Q'], ['Voler et tirer en chargé dès que les balles sont prêtes.', 'Fly and fire charged shots when bullets are ready.']],
    cons: 'mid mid low low low high',
    weapons: [['Astral Vulture\'s Crimson Plumage', 'high', 'sig'], ['The First Great Magic', 'high'], ['Rust', 'mid']],
  },
  Ororon: {
    role: ['Sous-DPS Électro hors-terrain', 'Off-field Electro sub-DPS'],
    dps: [
      ['Ses tirs Électro se déclenchent quand les alliés frappent avec des attaques nocturnes.', 'His Electro shots fire when allies land Nightsoul attacks.'],
      ['Il gagne de l’énergie et soutient Chasca.', 'He gains energy and supports Chasca.'],
    ],
    teams: [
      { n: ['Chasca', 'Chasca'], m: ['Chasca', 'Ororon', 'Bennett', 'Furina'], t: ['Électro pour ses balles.', 'Electro for her bullets.'] },
      { n: ['Électro-Chargé', 'Electro-Charged'], m: ['Ororon', 'Mualani', 'Fischl', 'Xilonen'], t: ['Électro hors-terrain.', 'Off-field Electro.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['E puis Q ; il frappe hors-terrain.', 'E then Q; he strikes off-field.']],
    cons: 'low mid low low low mid',
    weapons: [['Elegy for the End', 'mid'], ['Favonius Warbow', 'mid'], ['Chain Breaker', 'mid']],
  },
  Mavuika: {
    role: ['DPS Pyro sur le terrain', 'On-field Pyro DPS'],
    dps: [
      ['Son déchaînement se charge avec l’Esprit combatif gagné quand l’équipe consomme des points nocturnes.', 'Her Burst charges from Fighting Spirit gained as the team spends Nightsoul points.'],
      ['Elle chevauche sa moto : ses attaques et son déchaînement frappent fort en Pyro.', 'She rides her bike: her attacks and Burst hit hard with Pyro.'],
    ],
    teams: [
      { n: ['Fonte', 'Melt'], m: ['Mavuika', 'Citlali', 'Xilonen', 'Bennett'], t: ['Cryo de Citlali pour la Fonte.', 'Citlali’s Cryo for Melt.'] },
      { n: ['Vaporisation', 'Vaporize'], m: ['Mavuika', 'Xilonen', 'Bennett', 'Furina'], t: ['Bonus de dégâts et Hydro.', 'Damage bonus and Hydro.'] },
    ],
    combo: [['E', 'Q', 'N5', 'N5', 'CA'], ['Q dès qu’il est plein, puis frapper sur la moto.', 'Q as soon as it is full, then strike on the bike.']],
    cons: 'high high low mid low high',
    weapons: [['A Thousand Blazing Suns', 'high', 'sig'], ['Verdict', 'high'], ['Serpent Spine', 'mid']],
  },
  Citlali: {
    role: ['Soutien Cryo : bouclier et réduction de RÉS', 'Cryo support: shield and RES shred'],
    dps: [
      ['Sa compétence crée un bouclier et un serpent qui frappe en Cryo.', 'Her Skill creates a shield and a serpent that strikes with Cryo.'],
      ['Elle réduit la RÉS Pyro et Hydro des ennemis après Gel ou Fonte (passif).', 'She lowers enemy Pyro and Hydro RES after Freeze or Melt (passive).'],
    ],
    teams: [
      { n: ['Fonte', 'Melt'], m: ['Mavuika', 'Citlali', 'Xilonen', 'Bennett'], t: ['Cryo hors-terrain et réduction de RÉS.', 'Off-field Cryo and RES shred.'] },
      { n: ['Gel', 'Freeze'], m: ['Neuvillette', 'Citlali', 'Furina', 'Escoffier'], t: ['Gel et réduction de RÉS.', 'Freeze and RES shred.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['E puis Q ; elle reste hors-terrain.', 'E then Q; she stays off-field.']],
    cons: 'high mid low low low high',
    weapons: [['Starcaller\'s Watch', 'high', 'sig'], ['Thrilling Tales of Dragon Slayers', 'mid'], ['Sacrificial Fragments', 'mid']],
  },
  Iansan: {
    role: ['Soutien Électro : ATQ et soins', 'Electro support: ATK and healing'],
    dps: [
      ['Son déchaînement donne de l’ATQ au perso actif selon son ATQ.', 'Her Burst gives ATK to the active character based on her ATK.'],
      ['Elle soigne quand le perso actif consomme des points nocturnes (passif).', 'She heals when the active character spends Nightsoul points (passive).'],
    ],
    teams: [
      { n: ['Natlan', 'Natlan'], m: ['Mavuika', 'Iansan', 'Citlali', 'Xilonen'], t: ['ATQ pour Mavuika.', 'ATK for Mavuika.'] },
      { n: ['Varesa', 'Varesa'], m: ['Varesa', 'Iansan', 'Xilonen', 'Furina'], t: ['ATQ pour Varesa.', 'ATK for Varesa.'] },
    ],
    combo: [['Q', 'E', 'swap'], ['Q puis changer vers le DPS.', 'Q then swap to the DPS.']],
    cons: 'low mid low low low mid',
    weapons: [['Favonius Lance', 'mid'], ['Deathmatch', 'mid'], ['Tamayuratei no Ohanashi', 'mid']],
  },
  Varesa: {
    role: ['DPS Électro à plongées', 'Electro plunge DPS'],
    dps: [
      ['Ses attaques plongeantes frappent fort en Électro ; sa compétence la fait bondir.', 'Her plunging attacks hit hard with Electro; her Skill makes her leap.'],
      ['Son déchaînement la fait passer dans un mode plus puissant.', 'Her Burst switches her into a stronger mode.'],
    ],
    teams: [
      { n: ['Plongées', 'Plunge'], m: ['Varesa', 'Iansan', 'Xilonen', 'Xianyun'], t: ['ATQ, réduction de RÉS et plongées.', 'ATK, RES shred and plunges.'] },
      { n: ['Aggravate', 'Aggravate'], m: ['Varesa', 'Nahida', 'Iansan', 'Furina'], t: ['Quicken et bonus.', 'Quicken and buffs.'] },
    ],
    combo: [['E', 'plunge', 'E', 'plunge', 'Q'], ['Bondir et plonger en boucle.', 'Leap and plunge in a loop.']],
    cons: 'mid mid low low low high',
    weapons: [['Vivid Notions', 'high', 'sig'], ['Kagura\'s Verity', 'high'], ['Ring of Yaxche', 'mid']],
  },
  Ifa: {
    role: ['Soigneur Anémo', 'Anemo healer'],
    dps: [
      ['Sa compétence le fait voler et tirer des soins sur l’équipe.', 'His Skill makes him fly and fire healing at the team.'],
      ['Il renforce la Dispersion et l’Électro-Chargé selon sa Maîtrise (passif).', 'He boosts Swirl and Electro-Charged based on his Mastery (passive).'],
    ],
    teams: [
      { n: ['Électro-Chargé', 'Electro-Charged'], m: ['Ifa', 'Ororon', 'Fischl', 'Furina'], t: ['Dispersion et Électro-Chargé.', 'Swirl and Electro-Charged.'] },
      { n: ['Chasca', 'Chasca'], m: ['Chasca', 'Ifa', 'Ororon', 'Furina'], t: ['Soins et Dispersion.', 'Healing and Swirl.'] },
    ],
    combo: [['E', 'N3', 'Q'], ['Voler et tirer pour soigner.', 'Fly and fire to heal.']],
    cons: 'low mid low low low mid',
    weapons: [['Sacrificial Fragments', 'mid'], ['Thrilling Tales of Dragon Slayers', 'mid'], ['Magic Guide', 'low']],
  },
  Skirk: {
    role: ['DPS Cryo sur le terrain', 'On-field Cryo DPS'],
    dps: [
      ['Sa compétence la fait passer en mode lame : ses attaques normales deviennent de fortes frappes Cryo.', 'Her Skill switches her to blade mode: her normal attacks become strong Cryo strikes.'],
      ['Elle absorbe les Failles créées par les alliés Hydro et Cryo pour renforcer son déchaînement.', 'She absorbs Void Rifts created by Hydro and Cryo allies to power up her Burst.'],
    ],
    teams: [
      { n: ['Gel', 'Freeze'], m: ['Skirk', 'Escoffier', 'Furina', 'Shenhe'], t: ['Hydro et Cryo uniquement pour ses passifs.', 'Hydro and Cryo only for her passives.'] },
      { n: ['Cryo', 'Cryo'], m: ['Skirk', 'Escoffier', 'Citlali', 'Shenhe'], t: ['Cryo et réduction de RÉS.', 'Cryo and RES shred.'] },
    ],
    combo: [['E', 'N5', 'N5', 'Q'], ['E puis attaques normales ; Q quand les Failles sont absorbées.', 'E then normal attacks; Q once Void Rifts are absorbed.']],
    cons: 'mid key low mid low high',
    weapons: [['Azurelight', 'high', 'sig'], ['Mistsplitter Reforged', 'high'], ['Calamity of Eshu', 'mid']],
  },
  'Traveler (Anemo)': {
    role: ['Soutien Anémo et regroupement', 'Anemo support and grouping'],
    dps: [
      ['Sa compétence aspire les ennemis ; son déchaînement crée une tornade qui absorbe un élément.', 'Their Skill pulls enemies in; their Burst creates a tornado that absorbs an element.'],
      ['Avec Ombre verte, il réduit la RÉS élémentaire des ennemis.', 'With Viridescent Venerer they shred enemy elemental RES.'],
    ],
    teams: [
      { n: ['Nationale', 'National'], m: ['Xiangling', 'Traveler (Anemo)', 'Bennett', 'Xingqiu'], t: ['Dispersion Pyro et regroupement.', 'Pyro Swirl and grouping.'] },
      { n: ['Gel', 'Freeze'], m: ['Ganyu', 'Traveler (Anemo)', 'Mona', 'Diona'], t: ['Dispersion Cryo.', 'Cryo Swirl.'] },
    ],
    combo: [['Q', 'hold-E', 'swap'], ['Q pour la tornade, E pour regrouper.', 'Q for the tornado, E to group.']],
    cons: 'low mid low low low mid',
    weapons: [['Freedom-Sworn', 'mid'], ['Favonius Sword', 'mid'], ['Iron Sting', 'mid']],
  },
  'Traveler (Geo)': {
    role: ['Sous-DPS Géo', 'Geo sub-DPS'],
    dps: [
      ['Sa compétence lance une météorite ; son déchaînement crée des remparts qui frappent en Géo.', 'Their Skill drops a meteorite; their Burst raises walls that deal Geo damage.'],
      ['Il ajoute du taux CRIT à l’équipe dans les remparts (constellation).', 'They add CRIT Rate inside the walls (constellation).'],
    ],
    teams: [
      { n: ['Géo', 'Geo'], m: ['Noelle', 'Traveler (Geo)', 'Gorou', 'Zhongli'], t: ['Résonance Géo.', 'Geo resonance.'] },
      { n: ['Géo double', 'Double Geo'], m: ['Navia', 'Traveler (Geo)', 'Zhongli', 'Bennett'], t: ['Dégâts Géo et constructions.', 'Geo damage and constructs.'] },
    ],
    combo: [['Q', 'E', 'swap'], ['Q puis E.', 'Q then E.']],
    cons: 'mid low low low low low',
    weapons: [['Primordial Jade Cutter', 'mid'], ['Harbinger of Dawn', 'mid'], ['Lion\'s Roar', 'mid']],
  },
  'Traveler (Electro)': {
    role: ['Batterie Électro', 'Electro battery'],
    dps: [
      ['Sa compétence crée des Amulettes qui rendent de l’énergie à l’équipe.', 'Their Skill creates Abundance Amulets that restore energy to the team.'],
      ['Son déchaînement frappe en Électro et donne de l’énergie à chaque coup du perso actif.', 'Their Burst strikes with Electro and gives energy on each hit of the active character.'],
    ],
    teams: [
      { n: ['Raiden', 'Raiden'], m: ['Raiden Shogun', 'Traveler (Electro)', 'Xiangling', 'Bennett'], t: ['Énergie pour l’équipe.', 'Energy for the team.'] },
      { n: ['Aggravate', 'Aggravate'], m: ['Keqing', 'Traveler (Electro)', 'Nahida', 'Fischl'], t: ['Électro et énergie.', 'Electro and energy.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['E pour les amulettes, Q pour l’énergie en continu.', 'E for the amulets, Q for constant energy.']],
    cons: 'low mid low low low mid',
    weapons: [['Favonius Sword', 'mid'], ['Sacrificial Sword', 'mid'], ['Freedom-Sworn', 'mid']],
  },
  'Traveler (Dendro)': {
    role: ['Soutien Dendro', 'Dendro support'],
    dps: [
      ['Son déchaînement pose un lotus qui frappe en Dendro et change d’élément au contact de l’Hydro, du Pyro ou de l’Électro.', 'Their Burst places a lotus that strikes with Dendro and converts on contact with Hydro, Pyro or Electro.'],
      ['Il donne de la Maîtrise aux alliés proches du lotus (passif).', 'They give Mastery to allies near the lotus (passive).'],
    ],
    teams: [
      { n: ['Hyperbloom', 'Hyperbloom'], m: ['Traveler (Dendro)', 'Raiden Shogun', 'Xingqiu', 'Kuki Shinobu'], t: ['Dendro hors-terrain pour les graines.', 'Off-field Dendro for seeds.'] },
      { n: ['Aggravate', 'Aggravate'], m: ['Keqing', 'Traveler (Dendro)', 'Fischl', 'Kuki Shinobu'], t: ['Dendro pour le Quicken.', 'Dendro for Quicken.'] },
    ],
    combo: [['Q', 'E', 'swap'], ['Q pour le lotus puis E.', 'Q for the lotus then E.']],
    cons: 'low mid low low low mid',
    weapons: [['Favonius Sword', 'mid'], ['Sacrificial Sword', 'mid'], ['Key of Khaj-Nisut', 'mid']],
  },
  'Traveler (Hydro)': {
    role: ['Sous-DPS Hydro', 'Hydro sub-DPS'],
    dps: [
      ['Sa compétence maintenue tire des jets Hydro en consommant des PV.', 'Their held Skill fires Hydro jets at the cost of HP.'],
      ['Son déchaînement crée une bulle qui avance et applique de l’Hydro.', 'Their Burst creates a bubble that moves forward and applies Hydro.'],
    ],
    teams: [
      { n: ['Bloom', 'Bloom'], m: ['Nilou', 'Traveler (Hydro)', 'Nahida', 'Baizhu'], t: ['Hydro pour le Bloom.', 'Hydro for Bloom.'] },
      { n: ['Vaporisation', 'Vaporize'], m: ['Diluc', 'Traveler (Hydro)', 'Bennett', 'Kaedehara Kazuha'], t: ['Hydro pour la Vaporisation.', 'Hydro for Vaporize.'] },
    ],
    combo: [['hold-E', 'Q', 'swap'], ['E maintenue puis Q.', 'Held E then Q.']],
    cons: 'low mid low low low mid',
    weapons: [['Key of Khaj-Nisut', 'mid'], ['Favonius Sword', 'mid'], ['Fleuve Cendre Ferryman', 'mid']],
  },
  'Traveler (Pyro)': {
    role: ['Sous-DPS Pyro de Natlan', 'Natlan Pyro sub-DPS'],
    dps: [
      ['Sa compétence le fait passer en état nocturne et frapper en Pyro.', 'Their Skill puts them in Nightsoul state and strikes with Pyro.'],
      ['Il aide les persos de Natlan qui consomment des points nocturnes.', 'They help Natlan characters who spend Nightsoul points.'],
    ],
    teams: [
      { n: ['Natlan', 'Natlan'], m: ['Mavuika', 'Traveler (Pyro)', 'Citlali', 'Xilonen'], t: ['Pyro et points nocturnes.', 'Pyro and Nightsoul points.'] },
      { n: ['Vaporisation', 'Vaporize'], m: ['Mualani', 'Traveler (Pyro)', 'Bennett', 'Xilonen'], t: ['Pyro pour la Vaporisation.', 'Pyro for Vaporize.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['E puis Q.', 'E then Q.']],
    cons: 'low mid low low low mid',
    weapons: [['Favonius Sword', 'mid'], ['Sacrificial Sword', 'mid'], ['Primordial Jade Cutter', 'mid']],
  },
  'Traveler (Cryo)': {
    sources: [{ label: 'KQM · Cryo Traveler', url: 'https://kqm.gg/cryo-traveler' }, { label: 'FlipMeAC (X)', url: 'https://x.com/FlipMeAC' }],
    role: ['DPS Stellar-Conduct (Cryo)', 'Stellar-Conduct DPS (Cryo)'],
    dps: [
      ['Sa compétence crée une Étoile de givre qui suit l’équipe et tire des cristaux de glace en Cryo.', 'Their Skill creates a Frostpierce Star that follows the party and fires Cryo ice crystals.'],
      ['Avec l’Étoile, ses attaques normales, chargées et plongeantes passent en Cryo et gagnent 80 % de son ATQ en dégâts.', 'With the Star out, their normal, charged and plunging attacks turn Cryo and gain 80% of their ATK as damage.'],
      ['Il faut un perso Électro dans l’équipe pour activer la Stellar-Conduct (KQM). Il l’active aussi pour les autres DPS Stellar-Conduct.', 'An Electro character is required to enable Stellar-Conduct (KQM). They also enable it for other Stellar-Conduct carries.'],
      ['Priorité : déchaînement puis attaque normale. Recharge visée avec C1 et Exaiphanes : 105 à 130 % avec un seul autre Cryo, environ 30 % de moins avec 2 Cryo ou 2 Électro.', 'Priority: Burst then Normal Attack. ER target with C1 and Exaiphanes: 105 to 130% with one other Cryo, about 30% less with 2 Cryo or 2 Electro.'],
    ],
    teams: [
      { n: ['Stellar-Conduct Yae', 'Stellar-Conduct Yae'], m: ['Traveler (Cryo)', 'Yae Miko', 'Odette', 'Qiqi'], t: ['162 637 DPS chez FlipMeAC (C2, Exaiphanes, 4 Disenchantment). Il fait 42 % des dégâts en 10 s de terrain sur 15,5 s. Yae Miko apporte l’Électro, Odette (Finale, Furnace) les buffs, Qiqi (Tenacity) les soins.', '162,637 DPS at FlipMeAC (C2, Exaiphanes, 4pc Disenchantment). They deal 42% of the damage over 10 s of field time per 15.5 s. Yae Miko brings Electro, Odette (Finale, Furnace) buffs, Qiqi (Tenacity) heals.'] },
      { n: ['Stellar-Conduct Alyosha', 'Stellar-Conduct Alyosha'], m: ['Traveler (Cryo)', 'Alyosha', 'Odette', 'Qiqi'], t: ['121 394 DPS chez FlipMeAC, 139k avec Alyosha C6. Il fait 58 % des dégâts. Alyosha porte Furnace, Odette Disenchantment. Q d’Alyosha une rotation sur deux, sa compétence à la fin du terrain du Voyageur les autres fois.', '121,394 DPS at FlipMeAC, 139k with C6 Alyosha. They deal 58% of the damage. Alyosha wears Furnace, Odette Disenchantment. Alyosha bursts every other rotation, using the Skill at the end of the Traveler’s field time otherwise.'] },
    ],
    combo: [['E', 'N2', 'CA', 'N2', 'Q', 'N2', 'CA'], ['Rotation FlipMeAC : Yae EEE, Odette EE, Qiqi E, puis le Voyageur fait E, 2 attaques + chargée, 2 attaques + Q, 2 attaques + chargée.', 'FlipMeAC rotation: Yae EEE, Odette EE, Qiqi E, then the Traveler does E, 2 attacks + charged, 2 attacks + Q, 2 attacks + charged.']],
    cons: 'mid high low mid low key',
    consGains: { 6: ['+10–11 %', 1] },
    consNotes: {
      6: ['Sa meilleure constellation : 179k contre 162,6k DPS avec Yae, 135k contre 121k avec Alyosha (FlipMeAC). Ordre conseillé : C6, C2, C4, puis C1.', 'Their best constellation: 179k vs 162.6k DPS with Yae, 135k vs 121k with Alyosha (FlipMeAC). Suggested order: C6, C2, C4, then C1.'],
    },
    weapons: [
      ['Exaiphanes Blade', 'key', 'sig', ['Gratuite, et loin devant les autres armes selon KQM.', 'Free, and far ahead of other weapons according to KQM.']],
      ['Mistsplitter Reforged', 'mid', ['Une épée 5★ à CRIT.', 'A 5★ CRIT sword.']],
      ['Primordial Jade Cutter', 'mid', ['Une épée 5★ à CRIT.', 'A 5★ CRIT sword.']],
      ['Finale of the Deep', 'mid', ['Arme à forger.', 'Craftable weapon.']],
    ],
  },
}
