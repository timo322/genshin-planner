export default {
  'Kamisato Ayaka': {
    role: ['DPS Cryo sur le terrain', 'On-field Cryo DPS'],
    dps: [
      ['Son sprint imprègne ses attaques de Cryo ; son déchaînement crée une tempête qui frappe longtemps.', 'Her dash infuses her attacks with Cryo; her Burst creates a storm that hits for a long time.'],
      ['Elle joue en Gel : les ennemis gelés ne bougent plus et le set Briseur de glace lui donne du taux CRIT.', 'She plays Freeze: frozen enemies stop moving and Blizzard Strayer gives her CRIT Rate.'],
    ],
    teams: [
      { n: ['Gel', 'Freeze'], m: ['Kamisato Ayaka', 'Shenhe', 'Kaedehara Kazuha', 'Sangonomiya Kokomi'], t: ['Bonus Cryo, réduction de RÉS et Hydro pour geler.', 'Cryo buffs, RES shred and Hydro to freeze.'] },
      { n: ['Gel Furina', 'Furina Freeze'], m: ['Kamisato Ayaka', 'Furina', 'Shenhe', 'Kaedehara Kazuha'], t: ['Furina applique l’Hydro et augmente les dégâts.', 'Furina applies Hydro and boosts damage.'] },
    ],
    combo: [['dash', 'E', 'Q', 'N3', 'CA'], ['Sprint pour l’imprégnation, puis E et Q au milieu des ennemis.', 'Dash for the infusion, then E and Q in the middle of enemies.']],
    cons: 'mid mid low mid low high',
    weapons: [['Mistsplitter Reforged', 'high', 'sig'], ['Amenoma Kageuchi', 'mid'], ['Finale of the Deep', 'mid']],
  },
  'Kaedehara Kazuha': {
    role: ['Soutien Anémo : regroupement et bonus élémentaires', 'Anemo support: grouping and elemental buffs'],
    dps: [
      ['Il regroupe les ennemis et déclenche la Dispersion.', 'He groups enemies and triggers Swirl.'],
      ['Après une Dispersion, il donne un bonus de dégâts élémentaires selon sa Maîtrise (passif) et réduit la RÉS via Ombre verte.', 'After a Swirl, he grants an elemental damage bonus from his Mastery (passive) and shreds RES through Viridescent Venerer.'],
    ],
    teams: [
      { n: ['Vaporisation', 'Vaporize'], m: ['Hu Tao', 'Kaedehara Kazuha', 'Xingqiu', 'Bennett'], t: ['Bonus Pyro et regroupement.', 'Pyro bonus and grouping.'] },
      { n: ['Gel', 'Freeze'], m: ['Kamisato Ayaka', 'Kaedehara Kazuha', 'Shenhe', 'Sangonomiya Kokomi'], t: ['Bonus Cryo et regroupement.', 'Cryo bonus and grouping.'] },
    ],
    combo: [['hold-E', 'plunge', 'Q', 'swap'], ['E maintenue puis plongée pour disperser, Q pour regrouper.', 'Held E then plunge to Swirl, Q to group.']],
    cons: 'low mid low low low mid',
    weapons: [['Freedom-Sworn', 'high', 'sig'], ['Xiphos\' Moonlight', 'mid'], ['Iron Sting', 'mid']],
  },
  Yoimiya: {
    role: ['DPS Pyro à l’arc (attaques normales)', 'Pyro bow DPS (normal attacks)'],
    dps: [
      ['Sa compétence transforme ses attaques normales en flèches Pyro renforcées.', 'Her Skill turns her normal attacks into empowered Pyro arrows.'],
      ['Son déchaînement marque un ennemi et augmente l’ATQ de l’équipe (passif).', 'Her Burst marks an enemy and boosts the team’s ATK (passive).'],
    ],
    teams: [
      { n: ['Vaporisation', 'Vaporize'], m: ['Yoimiya', 'Yelan', 'Yun Jin', 'Zhongli'], t: ['Hydro de Yelan et bonus d’attaques normales.', 'Yelan’s Hydro and normal attack bonus.'] },
      { n: ['Fonte', 'Melt'], m: ['Yoimiya', 'Layla', 'Bennett', 'Kaedehara Kazuha'], t: ['Cryo et bouclier de Layla.', 'Cryo and Layla’s shield.'] },
    ],
    combo: [['Q', 'E', 'N5', 'N5'], ['Q d’abord, puis E et attaques normales jusqu’à la fin.', 'Q first, then E and normal attacks until it ends.']],
    cons: 'mid mid low low low high',
    weapons: [['Thundering Pulse', 'high', 'sig'], ['Rust', 'mid'], ['Slingshot', 'mid']],
  },
  Sayu: {
    role: ['Soigneuse Anémo', 'Anemo healer'],
    dps: [
      ['Son déchaînement crée un tanuki qui soigne ou frappe selon les PV du perso actif.', 'Her Burst creates a tanuki that heals or attacks depending on the active character’s HP.'],
      ['Elle déclenche la Dispersion et roule vite sur la carte.', 'She triggers Swirl and rolls fast across the map.'],
    ],
    teams: [
      { n: ['Nationale', 'National'], m: ['Xiangling', 'Sayu', 'Bennett', 'Xingqiu'], t: ['Soins et Dispersion Pyro.', 'Healing and Pyro Swirl.'] },
      { n: ['Gel', 'Freeze'], m: ['Ganyu', 'Sayu', 'Mona', 'Diona'], t: ['Soins et Dispersion Cryo.', 'Healing and Cryo Swirl.'] },
    ],
    combo: [['Q', 'E', 'swap'], ['Q pour le tanuki, E pour disperser.', 'Q for the tanuki, E to Swirl.']],
    cons: 'low mid low low low mid',
    weapons: [['Favonius Greatsword', 'mid'], ['Katsuragikiri Nagamasa', 'mid'], ['Wolf\'s Gravestone', 'mid']],
  },
  'Raiden Shogun': {
    role: ['DPS ou soutien Électro, batterie d’énergie', 'Electro DPS or support, energy battery'],
    dps: [
      ['Sa compétence ajoute des coups Électro à ceux de l’équipe et augmente les dégâts de déchaînement.', 'Her Skill adds Electro hits to the team’s attacks and boosts Burst damage.'],
      ['Son déchaînement la fait frapper à la lame et rend de l’énergie à toute l’équipe.', 'Her Burst makes her attack with her blade and restores energy to the whole team.'],
      ['Ses dégâts montent avec sa recharge d’énergie (passif).', 'Her damage scales with her Energy Recharge (passive).'],
    ],
    teams: [
      { n: ['Raiden nationale', 'Raiden National'], m: ['Raiden Shogun', 'Xiangling', 'Xingqiu', 'Bennett'], t: ['Elle recharge l’énergie de toute l’équipe.', 'She refills the whole team’s energy.'] },
      { n: ['Hyperbloom', 'Hyperbloom'], m: ['Raiden Shogun', 'Nahida', 'Xingqiu', 'Yelan'], t: ['Ses coups Électro font exploser les graines.', 'Her Electro hits pop the seeds.'] },
    ],
    combo: [['E', 'Q', 'N3', 'CA', 'N3', 'CA'], ['E puis Q ; enchaîner N3 et attaque chargée pendant le déchaînement.', 'E then Q; chain N3 and charged attacks during the Burst.']],
    cons: 'low key low mid low high',
    weapons: [['Engulfing Lightning', 'high', 'sig'], ['"The Catch"', 'high'], ['Staff of Homa', 'mid']],
  },
  'Sangonomiya Kokomi': {
    role: ['Soigneuse Hydro', 'Hydro healer'],
    dps: [
      ['Sa méduse (compétence) soigne et applique de l’Hydro régulièrement.', 'Her jellyfish (Skill) heals and applies Hydro regularly.'],
      ['Son déchaînement renforce ses attaques normales selon ses PV et soigne à chaque coup.', 'Her Burst strengthens her normal attacks based on her HP and heals on each hit.'],
    ],
    teams: [
      { n: ['Bloom', 'Bloom'], m: ['Nilou', 'Sangonomiya Kokomi', 'Nahida', 'Baizhu'], t: ['Hydro et soins pour le Bloom de Nilou.', 'Hydro and healing for Nilou Bloom.'] },
      { n: ['Gel', 'Freeze'], m: ['Kamisato Ayaka', 'Sangonomiya Kokomi', 'Shenhe', 'Kaedehara Kazuha'], t: ['Hydro continu pour le Gel.', 'Constant Hydro for Freeze.'] },
    ],
    combo: [['E', 'Q', 'N3', 'N3', 'swap'], ['E pour la méduse ; Q quand il faut frapper et soigner.', 'E for the jellyfish; Q when you need damage and healing.']],
    cons: 'mid mid low mid low mid',
    weapons: [['Everlasting Moonglow', 'high', 'sig'], ['Prototype Amber', 'mid'], ['Thrilling Tales of Dragon Slayers', 'mid']],
  },
  Thoma: {
    role: ['Bouclier Pyro', 'Pyro shield'],
    dps: [
      ['Son déchaînement crée un bouclier qui se renouvelle à chaque attaque normale du perso actif.', 'His Burst creates a shield that refreshes on each normal attack of the active character.'],
      ['Il applique du Pyro, utile pour la Brûlure et la Surcharge.', 'He applies Pyro, useful for Burning and Overload.'],
    ],
    teams: [
      { n: ['Brûlure', 'Burning'], m: ['Thoma', 'Nahida', 'Bennett', 'Kaedehara Kazuha'], t: ['Pyro et bouclier.', 'Pyro and shield.'] },
      { n: ['Burgeon', 'Burgeon'], m: ['Thoma', 'Nilou', 'Nahida', 'Xingqiu'], t: ['Il déclenche le Burgeon des graines.', 'He triggers Burgeon on seeds.'] },
    ],
    combo: [['Q', 'E', 'swap'], ['Q puis E ; le bouclier se recharge en attaquant.', 'Q then E; the shield refreshes by attacking.']],
    cons: 'low mid low mid low mid',
    weapons: [['Favonius Lance', 'mid'], ['"The Catch"', 'mid'], ['Black Tassel', 'low']],
  },
  Gorou: {
    role: ['Soutien Géo (DÉF et dégâts Géo)', 'Geo support (DEF and Geo damage)'],
    dps: [
      ['Sa compétence donne de la DÉF et du bonus de dégâts Géo selon le nombre de persos Géo.', 'His Skill grants DEF and Geo damage bonus based on the number of Geo characters.'],
      ['Son déchaînement augmente encore la DÉF et les dégâts Géo de l’équipe (passifs).', 'His Burst further boosts the team’s DEF and Geo damage (passives).'],
    ],
    teams: [
      { n: ['Géo', 'Geo'], m: ['Arataki Itto', 'Gorou', 'Albedo', 'Zhongli'], t: ['Trois Géo pour le bonus maximal.', 'Three Geo units for the full bonus.'] },
      { n: ['Noelle', 'Noelle'], m: ['Noelle', 'Gorou', 'Yun Jin', 'Zhongli'], t: ['Bonus de DÉF pour Noelle.', 'DEF bonus for Noelle.'] },
    ],
    combo: [['Q', 'E', 'swap'], ['Q au début, E quand elle revient.', 'Q first, E when it is back.']],
    cons: 'low mid low low low high',
    weapons: [['Favonius Warbow', 'mid'], ['Sacrificial Bow', 'mid'], ['Elegy for the End', 'mid']],
  },
  'Kujou Sara': {
    role: ['Soutien Électro : bonus d’ATQ', 'Electro support: ATK buff'],
    dps: [
      ['Sa compétence laisse un corbeau qui frappe et donne un bonus d’ATQ selon son ATQ de base.', 'Her Skill leaves a crow that strikes and gives an ATK buff based on her base ATK.'],
      ['Son déchaînement fait tomber des éclairs en zone.', 'Her Burst calls down lightning in an area.'],
    ],
    teams: [
      { n: ['Raiden', 'Raiden'], m: ['Raiden Shogun', 'Kujou Sara', 'Bennett', 'Kaedehara Kazuha'], t: ['Bonus d’ATQ et de déchaînement.', 'ATK and Burst buffs.'] },
      { n: ['Aggravate', 'Aggravate'], m: ['Clorinde', 'Kujou Sara', 'Fischl', 'Nahida'], t: ['Bonus d’ATQ et application Électro.', 'ATK buff and Electro application.'] },
    ],
    combo: [['Q', 'E', 'swap'], ['E juste avant le DPS ; le bonus dure peu.', 'E right before the DPS; the buff is short.']],
    cons: 'low key low low low high',
    weapons: [['Elegy for the End', 'high'], ['Skyward Harp', 'mid'], ['Favonius Warbow', 'mid']],
  },
  'Arataki Itto': {
    role: ['DPS Géo à attaques chargées', 'Geo charged attack DPS'],
    dps: [
      ['Ses attaques normales donnent des cumuls de Superbe pour de longues séquences d’attaques chargées.', 'His normal attacks build Superlative Superstrength stacks for long chains of charged attacks.'],
      ['Son déchaînement imprègne ses attaques de Géo et ajoute de l’ATQ selon sa DÉF.', 'His Burst infuses his attacks with Geo and adds ATK from his DEF.'],
    ],
    teams: [
      { n: ['Géo', 'Geo'], m: ['Arataki Itto', 'Gorou', 'Albedo', 'Zhongli'], t: ['L’équipe Géo de référence.', 'The reference Geo team.'] },
      { n: ['Géo double', 'Double Geo'], m: ['Arataki Itto', 'Gorou', 'Furina', 'Xilonen'], t: ['Furina et Xilonen pour les dégâts et soins.', 'Furina and Xilonen for damage and healing.'] },
    ],
    combo: [['E', 'Q', 'N4', 'CA5'], ['Monter les cumuls avec des attaques normales puis enchaîner les attaques chargées.', 'Build stacks with normal attacks then chain charged attacks.']],
    cons: 'mid mid low mid low mid',
    weapons: [['Redhorn Stonethresher', 'high', 'sig'], ['Serpent Spine', 'mid'], ['Whiteblind', 'mid']],
  },
  'Yae Miko': {
    role: ['Sous-DPS Électro hors-terrain', 'Off-field Electro sub-DPS'],
    dps: [
      ['Elle pose trois tourelles qui frappent seules en Électro.', 'She places three turrets that strike with Electro on their own.'],
      ['Son déchaînement détruit les tourelles pour des éclairs puissants, puis on les replace.', 'Her Burst destroys the turrets for powerful lightning, then you place them again.'],
    ],
    teams: [
      { n: ['Aggravate', 'Aggravate'], m: ['Yae Miko', 'Fischl', 'Nahida', 'Kaedehara Kazuha'], t: ['Ses tourelles profitent de l’Aggravate.', 'Her turrets benefit from Aggravate.'] },
      { n: ['Raiden', 'Raiden'], m: ['Raiden Shogun', 'Yae Miko', 'Bennett', 'Kaedehara Kazuha'], t: ['Dégâts Électro hors-terrain.', 'Off-field Electro damage.'] },
    ],
    combo: [['E3', 'Q', 'E3', 'swap'], ['Trois E, Q, puis trois E de nouveau.', 'Three Skills, Q, then three Skills again.']],
    cons: 'mid mid low mid low mid',
    weapons: [['Kagura\'s Verity', 'high', 'sig'], ['The Widsith', 'mid'], ['Oathsworn Eye', 'mid']],
  },
  'Kamisato Ayato': {
    role: ['DPS Hydro sur le terrain', 'On-field Hydro DPS'],
    dps: [
      ['Sa compétence le fait frapper vite avec des lames d’eau qui montent avec ses PV.', 'His Skill makes him strike fast with water blades scaling with his HP.'],
      ['Son déchaînement fait pleuvoir de l’Hydro et augmente les dégâts d’attaques normales de l’équipe.', 'His Burst rains Hydro and boosts the team’s normal attack damage.'],
    ],
    teams: [
      { n: ['Nationale', 'National'], m: ['Kamisato Ayato', 'Xiangling', 'Bennett', 'Kaedehara Kazuha'], t: ['Vaporisation avec Xiangling.', 'Vaporize with Xiangling.'] },
      { n: ['Hyperbloom', 'Hyperbloom'], m: ['Kamisato Ayato', 'Nahida', 'Fischl', 'Kuki Shinobu'], t: ['Hydro rapide pour les graines.', 'Fast Hydro for seeds.'] },
    ],
    combo: [['E', 'N4', 'N4', 'Q'], ['Frapper pendant la compétence ; Q après.', 'Attack during the Skill; Q afterwards.']],
    cons: 'mid mid low low low high',
    weapons: [['Haran Geppaku Futsu', 'high', 'sig'], ['Mistsplitter Reforged', 'high'], ['Amenoma Kageuchi', 'mid']],
  },
  'Kuki Shinobu': {
    role: ['Soigneuse Électro et Hyperbloom', 'Electro healer and Hyperbloom'],
    dps: [
      ['Son anneau (compétence) frappe en Électro et soigne le perso actif.', 'Her ring (Skill) strikes with Electro and heals the active character.'],
      ['Avec beaucoup de Maîtrise, elle déclenche de fortes Hyperbloom.', 'With lots of Mastery, she triggers strong Hyperblooms.'],
    ],
    teams: [
      { n: ['Hyperbloom', 'Hyperbloom'], m: ['Nahida', 'Kuki Shinobu', 'Xingqiu', 'Yelan'], t: ['Déclencheuse principale de l’Hyperbloom.', 'Main Hyperbloom trigger.'] },
      { n: ['Aggravate', 'Aggravate'], m: ['Keqing', 'Kuki Shinobu', 'Fischl', 'Nahida'], t: ['Électro et soins.', 'Electro and healing.'] },
    ],
    combo: [['E', 'swap'], ['E puis changer ; l’anneau suit le perso actif.', 'E then swap; the ring follows the active character.']],
    cons: 'low low low mid low low',
    weapons: [['Freedom-Sworn', 'mid'], ['Xiphos\' Moonlight', 'mid'], ['Iron Sting', 'mid']],
  },
  'Shikanoin Heizou': {
    role: ['DPS Anémo sur le terrain', 'On-field Anemo DPS'],
    dps: [
      ['Ses attaques normales chargent sa compétence, qui frappe fort une fois pleine.', 'His normal attacks charge his Skill, which hits hard when full.'],
      ['Il déclenche la Dispersion et donne de la Maîtrise à l’équipe (passif).', 'He triggers Swirl and gives Mastery to the team (passive).'],
    ],
    teams: [
      { n: ['Taser', 'Taser'], m: ['Shikanoin Heizou', 'Fischl', 'Beidou', 'Xingqiu'], t: ['Dispersion Électro sur plusieurs ennemis.', 'Electro Swirl on several enemies.'] },
      { n: ['Anémo', 'Anemo'], m: ['Shikanoin Heizou', 'Faruzan', 'Yelan', 'Zhongli'], t: ['Faruzan réduit la RÉS Anémo.', 'Faruzan shreds Anemo RES.'] },
    ],
    combo: [['N4', 'N4', 'hold-E', 'Q'], ['Charger E avec des attaques normales avant de la relâcher.', 'Charge E with normal attacks before releasing it.']],
    cons: 'low mid low mid low mid',
    weapons: [['Lost Prayer to the Sacred Winds', 'high'], ['The Widsith', 'mid'], ['Hakushin Ring', 'mid']],
  },
  Kirara: {
    role: ['Bouclier Dendro', 'Dendro shield'],
    dps: [
      ['Sa compétence crée un bouclier selon ses PV, et la maintenir la transforme en boîte rapide.', 'Her Skill creates a shield from her HP, and holding it turns her into a fast box.'],
      ['Elle applique du Dendro pour les réactions.', 'She applies Dendro for reactions.'],
    ],
    teams: [
      { n: ['Bloom', 'Bloom'], m: ['Nilou', 'Kirara', 'Nahida', 'Sangonomiya Kokomi'], t: ['Dendro et bouclier.', 'Dendro and shield.'] },
      { n: ['Neuvillette', 'Neuvillette'], m: ['Neuvillette', 'Kirara', 'Furina', 'Kaedehara Kazuha'], t: ['Bouclier contre les interruptions.', 'Shield against interruptions.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['E pour le bouclier puis changer.', 'E for the shield then swap.']],
    cons: 'low mid low low low mid',
    weapons: [['Favonius Sword', 'mid'], ['Key of Khaj-Nisut', 'mid'], ['Sapwood Blade', 'mid']],
  },
  'Yumemizuki Mizuki': {
    role: ['DPS Anémo de Dispersion et soins', 'Anemo Swirl DPS and healer'],
    dps: [
      ['Sa compétence la fait flotter et déclencher la Dispersion en continu.', 'Her Skill makes her float and Swirl constantly.'],
      ['Ses dégâts de Dispersion montent avec sa Maîtrise élémentaire.', 'Her Swirl damage scales with her Elemental Mastery.'],
    ],
    teams: [
      { n: ['Dispersion', 'Swirl'], m: ['Yumemizuki Mizuki', 'Furina', 'Xingqiu', 'Sucrose'], t: ['Hydro en continu à disperser.', 'Constant Hydro to Swirl.'] },
      { n: ['Taser', 'Taser'], m: ['Yumemizuki Mizuki', 'Fischl', 'Beidou', 'Xingqiu'], t: ['Électro et Hydro à disperser.', 'Electro and Hydro to Swirl.'] },
    ],
    combo: [['E', 'Q', 'wait'], ['E puis rester sur le terrain pendant qu’elle flotte.', 'E then stay on-field while she floats.']],
    cons: 'mid mid low mid low mid',
    weapons: [['Sunny Morning Sleep-In', 'high', 'sig'], ['Sacrificial Fragments', 'mid'], ['Magic Guide', 'low']],
  },
  Aloy: {
    role: ['DPS Cryo à l’arc', 'Cryo bow DPS'],
    dps: [
      ['Sa compétence lance une bombe Cryo qui laisse des mines et renforce ses attaques normales.', 'Her Skill throws a Cryo bomb that leaves mines and powers up her normal attacks.'],
      ['Après 4 cumuls, ses attaques normales deviennent Cryo.', 'After 4 stacks, her normal attacks become Cryo.'],
    ],
    teams: [
      { n: ['Fonte', 'Melt'], m: ['Aloy', 'Bennett', 'Xiangling', 'Zhongli'], t: ['Fonte avec du Pyro hors-terrain.', 'Melt with off-field Pyro.'] },
      { n: ['Gel', 'Freeze'], m: ['Aloy', 'Mona', 'Sucrose', 'Diona'], t: ['Gel et soutien Anémo.', 'Freeze and Anemo support.'] },
    ],
    combo: [['E', 'Q', 'N4', 'N4'], ['E pour les cumuls, puis attaques normales.', 'E for stacks, then normal attacks.']],
    cons: 'low low low low low low',
    weapons: [['Thundering Pulse', 'high'], ['Rust', 'mid'], ['Predator', 'mid']],
  },
}
