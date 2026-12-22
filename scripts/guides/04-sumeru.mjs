export default {
  Collei: {
    role: ['Soutien Dendro hors-terrain', 'Off-field Dendro support'],
    dps: [
      ['Son déchaînement lance une poupée qui saute et applique du Dendro en zone.', 'Her Burst throws a doll that bounces and applies Dendro in an area.'],
      ['Sa compétence fait un aller-retour Dendro et prolonge le déchaînement sur les réactions (passif).', 'Her Skill makes a Dendro round trip and extends her Burst on reactions (passive).'],
    ],
    teams: [
      { n: ['Hyperbloom', 'Hyperbloom'], m: ['Collei', 'Raiden Shogun', 'Xingqiu', 'Nahida'], t: ['Dendro hors-terrain pour les graines.', 'Off-field Dendro for seeds.'] },
      { n: ['Aggravate', 'Aggravate'], m: ['Keqing', 'Collei', 'Fischl', 'Kuki Shinobu'], t: ['Dendro pour le Quicken.', 'Dendro for Quicken.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['E et Q puis changer.', 'E and Q then swap.']],
    cons: 'low low low mid low low',
    weapons: [['Favonius Warbow', 'mid'], ['Elegy for the End', 'mid'], ['Sacrificial Bow', 'mid']],
  },
  Dori: {
    role: ['Soigneuse et batterie Électro', 'Electro healer and battery'],
    dps: [
      ['Son déchaînement crée une lampe reliée au perso actif qui soigne et rend de l’énergie.', 'Her Burst creates a lamp tethered to the active character that heals and restores energy.'],
      ['Sa compétence tire des obus Électro.', 'Her Skill fires Electro shells.'],
    ],
    teams: [
      { n: ['Hyperbloom', 'Hyperbloom'], m: ['Nahida', 'Dori', 'Xingqiu', 'Yelan'], t: ['Électro, soins et énergie.', 'Electro, healing and energy.'] },
      { n: ['Raiden', 'Raiden'], m: ['Raiden Shogun', 'Dori', 'Xiangling', 'Bennett'], t: ['Soins et énergie pour l’équipe.', 'Healing and energy for the team.'] },
    ],
    combo: [['Q', 'E', 'swap'], ['Q puis E ; la lampe suit le perso actif.', 'Q then E; the lamp follows the active character.']],
    cons: 'mid low low low low mid',
    weapons: [['Favonius Greatsword', 'mid'], ['Katsuragikiri Nagamasa', 'mid'], ['Akuoumaru', 'mid']],
  },
  Tighnari: {
    role: ['DPS Dendro à l’arc (tirs chargés)', 'Dendro bow DPS (charged shots)'],
    dps: [
      ['Ses tirs chargés complets créent une flèche et des Flèches de fleurs en zone.', 'His fully charged shots fire a Wreath Arrow and Clusterbloom arrows.'],
      ['Sa compétence réduit le temps de charge ; il joue souvent en Spread.', 'His Skill shortens charge time; he often plays Spread.'],
    ],
    teams: [
      { n: ['Spread', 'Spread'], m: ['Tighnari', 'Yae Miko', 'Fischl', 'Zhongli'], t: ['Électro hors-terrain pour le Quicken.', 'Off-field Electro for Quicken.'] },
      { n: ['Hyperbloom', 'Hyperbloom'], m: ['Tighnari', 'Xingqiu', 'Kuki Shinobu', 'Nahida'], t: ['Graines et Hyperbloom.', 'Seeds and Hyperbloom.'] },
    ],
    combo: [['E', 'Q', 'CA', 'CA', 'CA'], ['E puis tirs chargés rapides.', 'E then quick charged shots.']],
    cons: 'mid mid low mid low high',
    weapons: [['Hunter\'s Path', 'high', 'sig'], ['Slingshot', 'mid'], ['Windblume Ode', 'mid']],
  },
  Nilou: {
    role: ['Soutien Hydro du Bloom', 'Hydro Bloom enabler'],
    dps: [
      ['Avec une équipe 100 % Hydro et Dendro, elle change les graines en Noyaux généreux qui explosent vite et fort.', 'In a pure Hydro and Dendro team, she turns seeds into Bountiful Cores that burst fast and hard.'],
      ['Les dégâts des noyaux montent avec ses PV max (passif).', 'The cores’ damage scales with her max HP (passive).'],
    ],
    teams: [
      { n: ['Bloom de Nilou', 'Nilou Bloom'], m: ['Nilou', 'Nahida', 'Sangonomiya Kokomi', 'Baizhu'], t: ['Équipe 100 % Hydro et Dendro.', 'Pure Hydro and Dendro team.'] },
      { n: ['Bloom double Dendro', 'Double Dendro Bloom'], m: ['Nilou', 'Nahida', 'Yaoyao', 'Kirara'], t: ['Plus de Dendro, plus de graines.', 'More Dendro, more seeds.'] },
    ],
    combo: [['E', 'N3', 'Q'], ['E puis trois attaques normales pour la danse, puis Q.', 'E then three normal attacks for the dance, then Q.']],
    cons: 'mid high low mid low mid',
    weapons: [['Key of Khaj-Nisut', 'high', 'sig'], ['Iron Sting', 'mid'], ['Sapwood Blade', 'mid']],
  },
  Cyno: {
    role: ['DPS Électro sur le terrain', 'On-field Electro DPS'],
    dps: [
      ['Son déchaînement le transforme : ses attaques deviennent Électro et sa Maîtrise augmente.', 'His Burst transforms him: his attacks become Electro and his Mastery rises.'],
      ['Il joue en Aggravate et prolonge son déchaînement avec sa compétence.', 'He plays Aggravate and extends his Burst with his Skill.'],
    ],
    teams: [
      { n: ['Aggravate', 'Aggravate'], m: ['Cyno', 'Nahida', 'Fischl', 'Baizhu'], t: ['Quicken continu.', 'Constant Quicken.'] },
      { n: ['Hyperbloom', 'Hyperbloom'], m: ['Cyno', 'Nahida', 'Xingqiu', 'Yelan'], t: ['Il déclenche l’Hyperbloom en frappant.', 'He triggers Hyperbloom as he hits.'] },
    ],
    combo: [['E', 'Q', 'N4', 'E', 'N4', 'E'], ['Attaques normales et E pendant le déchaînement.', 'Normal attacks and E during the Burst.']],
    cons: 'mid mid low mid low mid',
    weapons: [['Staff of the Scarlet Sands', 'high', 'sig'], ['Staff of Homa', 'high'], ['Ballad of the Fjords', 'mid']],
  },
  Candace: {
    role: ['Soutien Hydro pour les attaques normales', 'Hydro normal attack support'],
    dps: [
      ['Son déchaînement imprègne d’Hydro les attaques au corps à corps et augmente les dégâts d’attaques normales.', 'Her Burst infuses melee attacks with Hydro and boosts normal attack damage.'],
      ['Sa compétence bloque les coups.', 'Her Skill blocks hits.'],
    ],
    teams: [
      { n: ['Raiden', 'Raiden'], m: ['Raiden Shogun', 'Candace', 'Nahida', 'Xingqiu'], t: ['Bonus d’attaques normales.', 'Normal attack bonus.'] },
      { n: ['Bloom', 'Bloom'], m: ['Nilou', 'Candace', 'Nahida', 'Baizhu'], t: ['Hydro pour le Bloom.', 'Hydro for Bloom.'] },
    ],
    combo: [['Q', 'E', 'swap'], ['Q avant le DPS d’attaques normales.', 'Q before the normal attack DPS.']],
    cons: 'low mid low low low mid',
    weapons: [['Favonius Lance', 'mid'], ['Kitain Cross Spear', 'mid'], ['Staff of Homa', 'mid']],
  },
  Layla: {
    role: ['Bouclier Cryo', 'Cryo shield'],
    dps: [
      ['Sa compétence crée un bouclier qui tire des étoiles Cryo.', 'Her Skill creates a shield that fires Cryo stars.'],
      ['Le bouclier se renforce avec le temps (passif).', 'The shield gets stronger over time (passive).'],
    ],
    teams: [
      { n: ['Fonte', 'Melt'], m: ['Yoimiya', 'Layla', 'Bennett', 'Kaedehara Kazuha'], t: ['Bouclier et Cryo pour la Fonte.', 'Shield and Cryo for Melt.'] },
      { n: ['Gel', 'Freeze'], m: ['Kamisato Ayaka', 'Layla', 'Mona', 'Kaedehara Kazuha'], t: ['Bouclier et Cryo.', 'Shield and Cryo.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['E pour le bouclier ; Q pour plus de Cryo.', 'E for the shield; Q for more Cryo.']],
    cons: 'low mid low low low mid',
    weapons: [['Key of Khaj-Nisut', 'mid'], ['Favonius Sword', 'mid'], ['Fleuve Cendre Ferryman', 'mid']],
  },
  Wanderer: {
    role: ['DPS Anémo sur le terrain', 'On-field Anemo DPS'],
    dps: [
      ['Sa compétence le fait voler ; ses attaques normales deviennent des frappes Anémo à distance.', 'His Skill makes him fly; his normal attacks become ranged Anemo strikes.'],
      ['Il gagne des bonus selon les éléments touchés pendant le vol (passif).', 'He gains buffs from elements absorbed during flight (passive).'],
    ],
    teams: [
      { n: ['Anémo', 'Anemo'], m: ['Wanderer', 'Faruzan', 'Bennett', 'Furina'], t: ['Faruzan réduit la RÉS Anémo.', 'Faruzan shreds Anemo RES.'] },
      { n: ['Classique', 'Standard'], m: ['Wanderer', 'Faruzan', 'Yelan', 'Zhongli'], t: ['Hydro et bouclier.', 'Hydro and shield.'] },
    ],
    combo: [['E', 'N3', 'N3', 'N3', 'Q'], ['Voler et attaquer, puis Q pour finir le vol.', 'Fly and attack, then Q to end the flight.']],
    cons: 'mid mid low mid low high',
    weapons: [['Tulaytullah\'s Remembrance', 'high', 'sig'], ['Kagura\'s Verity', 'high'], ['The Widsith', 'mid']],
  },
  Faruzan: {
    role: ['Soutien Anémo', 'Anemo support'],
    dps: [
      ['Son déchaînement réduit la RÉS Anémo des ennemis et augmente les dégâts Anémo de l’équipe.', 'Her Burst lowers enemy Anemo RES and boosts the team’s Anemo damage.'],
      ['Ses coups Anémo ajoutent des dégâts selon son ATQ de base (passif).', 'Anemo hits deal extra damage based on her base ATK (passive).'],
    ],
    teams: [
      { n: ['Xiao', 'Xiao'], m: ['Xiao', 'Faruzan', 'Furina', 'Zhongli'], t: ['Bonus Anémo pour Xiao.', 'Anemo buffs for Xiao.'] },
      { n: ['Wanderer', 'Wanderer'], m: ['Wanderer', 'Faruzan', 'Bennett', 'Furina'], t: ['Bonus Anémo pour le Vagabond.', 'Anemo buffs for Wanderer.'] },
    ],
    combo: [['E', 'CA', 'Q', 'swap'], ['E puis tir chargé ; Q pour la réduction de RÉS.', 'E then charged shot; Q for the RES shred.']],
    cons: 'low mid low low low high',
    weapons: [['Favonius Warbow', 'mid'], ['Elegy for the End', 'mid'], ['Sacrificial Bow', 'mid']],
  },
  Alhaitham: {
    role: ['DPS Dendro sur le terrain', 'On-field Dendro DPS'],
    dps: [
      ['Sa compétence crée des miroirs qui imprègnent ses attaques de Dendro et tirent des projections.', 'His Skill creates mirrors that infuse his attacks with Dendro and fire projections.'],
      ['Ses dégâts montent avec sa Maîtrise ; il joue en Spread avec un soutien Électro.', 'His damage scales with his Mastery; he plays Spread with an Electro support.'],
    ],
    teams: [
      { n: ['Spread', 'Spread'], m: ['Alhaitham', 'Nahida', 'Fischl', 'Kuki Shinobu'], t: ['Quicken continu.', 'Constant Quicken.'] },
      { n: ['Hyperbloom', 'Hyperbloom'], m: ['Alhaitham', 'Xingqiu', 'Kuki Shinobu', 'Yelan'], t: ['Graines et Hyperbloom.', 'Seeds and Hyperbloom.'] },
    ],
    combo: [['E', 'N3', 'CA', 'Q', 'E'], ['Garder trois miroirs pendant qu’il frappe.', 'Keep three mirrors while attacking.']],
    cons: 'mid mid low mid low high',
    weapons: [['Light of Foliar Incision', 'high', 'sig'], ['Mistsplitter Reforged', 'high'], ['Iron Sting', 'mid']],
  },
  Dehya: {
    role: ['Sous-DPS Pyro et protection', 'Pyro sub-DPS and protection'],
    dps: [
      ['Sa compétence crée un champ qui frappe en Pyro et encaisse une partie des dégâts de l’équipe.', 'Her Skill creates a field that strikes with Pyro and takes part of the team’s damage.'],
      ['Son déchaînement enchaîne des coups de poing Pyro.', 'Her Burst chains Pyro punches.'],
    ],
    teams: [
      { n: ['Burgeon', 'Burgeon'], m: ['Dehya', 'Nilou', 'Nahida', 'Kirara'], t: ['Pyro pour le Burgeon.', 'Pyro for Burgeon.'] },
      { n: ['Vaporisation', 'Vaporize'], m: ['Dehya', 'Xingqiu', 'Bennett', 'Kaedehara Kazuha'], t: ['Pyro hors-terrain.', 'Off-field Pyro.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['E pour le champ, Q pour les coups de poing.', 'E for the field, Q for the punches.']],
    cons: 'mid mid low mid low mid',
    weapons: [['Beacon of the Reed Sea', 'high', 'sig'], ['Serpent Spine', 'mid'], ['Tidal Shadow', 'mid']],
  },
  Kaveh: {
    role: ['DPS Dendro de Bloom', 'Dendro Bloom DPS'],
    dps: [
      ['Son déchaînement imprègne ses attaques de Dendro et fait exploser les graines à chaque coup.', 'His Burst infuses his attacks with Dendro and bursts seeds on each hit.'],
      ['Ses dégâts de Bloom montent avec sa Maîtrise.', 'His Bloom damage scales with his Mastery.'],
    ],
    teams: [
      { n: ['Bloom', 'Bloom'], m: ['Kaveh', 'Nilou', 'Nahida', 'Sangonomiya Kokomi'], t: ['Graines et Bloom.', 'Seeds and Bloom.'] },
      { n: ['Bloom double Hydro', 'Double Hydro Bloom'], m: ['Kaveh', 'Xingqiu', 'Yelan', 'Nahida'], t: ['Hydro hors-terrain.', 'Off-field Hydro.'] },
    ],
    combo: [['Q', 'E', 'N3', 'E', 'N3'], ['Q puis E pour faire éclater les graines.', 'Q then E to burst the seeds.']],
    cons: 'low mid low mid low mid',
    weapons: [['Mailed Flower', 'mid'], ['Makhaira Aquamarine', 'mid'], ['Sacrificial Greatsword', 'mid']],
  },
  Sethos: {
    role: ['DPS Électro à l’arc (tirs chargés)', 'Electro bow DPS (charged shots)'],
    dps: [
      ['Son déchaînement transforme ses attaques normales en flèches Électro selon sa Maîtrise.', 'His Burst turns his normal attacks into Electro arrows scaling with his Mastery.'],
      ['Ses tirs chargés percent les ennemis en ligne ; il joue en Aggravate.', 'His charged shots pierce enemies in a line; he plays Aggravate.'],
    ],
    teams: [
      { n: ['Aggravate', 'Aggravate'], m: ['Sethos', 'Nahida', 'Fischl', 'Zhongli'], t: ['Quicken continu.', 'Constant Quicken.'] },
      { n: ['Hyperbloom', 'Hyperbloom'], m: ['Sethos', 'Nahida', 'Xingqiu', 'Yelan'], t: ['Ses coups font exploser les graines.', 'His hits pop seeds.'] },
    ],
    combo: [['E', 'Q', 'N3', 'N3'], ['Q puis attaques normales pendant sa durée.', 'Q then normal attacks for its duration.']],
    cons: 'low mid low mid low mid',
    weapons: [['Hunter\'s Path', 'high'], ['Slingshot', 'mid'], ['Windblume Ode', 'mid']],
  },
}
