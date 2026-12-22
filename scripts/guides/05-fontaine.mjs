export default {
  Lynette: {
    role: ['Soutien Anémo polyvalent', 'Flexible Anemo support'],
    dps: [
      ['Son déchaînement pose une boîte qui attire les ennemis et absorbe un élément.', 'Her Burst places a box that taunts enemies and absorbs an element.'],
      ['Elle augmente l’ATQ de l’équipe selon le nombre d’éléments présents (passif).', 'She boosts the team’s ATK based on the number of elements (passive).'],
    ],
    teams: [
      { n: ['Soutien', 'Support'], m: ['Lyney', 'Lynette', 'Bennett', 'Kaedehara Kazuha'], t: ['Boîte, Dispersion et ATQ.', 'Box, Swirl and ATK.'] },
      { n: ['Gel', 'Freeze'], m: ['Kamisato Ayaka', 'Lynette', 'Shenhe', 'Sangonomiya Kokomi'], t: ['Dispersion Cryo et regroupement.', 'Cryo Swirl and grouping.'] },
    ],
    combo: [['Q', 'E', 'swap'], ['Q pour la boîte, E pour disperser.', 'Q for the box, E to Swirl.']],
    cons: 'low mid low low low mid',
    weapons: [['Freedom-Sworn', 'mid'], ['Favonius Sword', 'mid'], ['Fleuve Cendre Ferryman', 'mid']],
  },
  Lyney: {
    role: ['DPS Pyro à l’arc (tirs chargés)', 'Pyro bow DPS (charged shots)'],
    dps: [
      ['Ses tirs chargés complets consomment des PV de l’équipe pour lancer Grin-Malkin, qui explose en Pyro.', 'His fully charged shots spend team HP to launch Grin-Malkin, who explodes with Pyro.'],
      ['Ses dégâts augmentent face aux ennemis touchés par du Pyro (passif).', 'His damage rises against enemies affected by Pyro (passive).'],
    ],
    teams: [
      { n: ['Pyro mono', 'Mono Pyro'], m: ['Lyney', 'Bennett', 'Kaedehara Kazuha', 'Zhongli'], t: ['Bonus Pyro et bouclier.', 'Pyro buffs and shield.'] },
      { n: ['Pyro mono 2', 'Mono Pyro 2'], m: ['Lyney', 'Xiangling', 'Bennett', 'Kaedehara Kazuha'], t: ['Résonance Pyro et Dispersion.', 'Pyro resonance and Swirl.'] },
    ],
    combo: [['Q', 'CA', 'CA', 'E', 'CA'], ['Tirs chargés complets ; E consomme les marques de PV.', 'Fully charged shots; E consumes the HP marks.']],
    cons: 'mid high low low low high',
    weapons: [['The First Great Magic', 'high', 'sig'], ['Aqua Simulacra', 'high'], ['Prototype Crescent', 'mid']],
  },
  Freminet: {
    role: ['DPS physique et Cryo', 'Physical and Cryo DPS'],
    dps: [
      ['Sa compétence frappe en Cryo ; la relancer déclenche un coup physique selon son niveau de pression.', 'His Skill strikes with Cryo; recasting it deals a Physical blow based on its pressure level.'],
      ['Son déchaînement augmente sa pression et son ATQ.', 'His Burst raises his pressure and ATK.'],
    ],
    teams: [
      { n: ['Physique', 'Physical'], m: ['Freminet', 'Bennett', 'Mika', 'Zhongli'], t: ['ATQ et soutien physique.', 'ATK and Physical support.'] },
      { n: ['Gel', 'Freeze'], m: ['Freminet', 'Furina', 'Shenhe', 'Kaedehara Kazuha'], t: ['Gel avec Furina.', 'Freeze with Furina.'] },
    ],
    combo: [['Q', 'E', 'N3', 'E'], ['Relancer E pour la grosse frappe.', 'Recast E for the big blow.']],
    cons: 'low mid low mid low mid',
    weapons: [['Wolf\'s Gravestone', 'mid'], ['Serpent Spine', 'mid'], ['Rainslasher', 'mid']],
  },
  Wriothesley: {
    role: ['DPS Cryo sur le terrain', 'On-field Cryo DPS'],
    dps: [
      ['Sa compétence imprègne ses coups de Cryo et les renforce en sacrifiant des PV.', 'His Skill infuses his punches with Cryo and strengthens them at the cost of HP.'],
      ['Une attaque chargée renforcée le soigne et frappe fort (passif).', 'An empowered charged attack heals him and hits hard (passive).'],
    ],
    teams: [
      { n: ['Fonte', 'Melt'], m: ['Wriothesley', 'Bennett', 'Xiangling', 'Shenhe'], t: ['Fonte avec du Pyro hors-terrain.', 'Melt with off-field Pyro.'] },
      { n: ['Gel', 'Freeze'], m: ['Wriothesley', 'Furina', 'Shenhe', 'Charlotte'], t: ['Gel et bonus Cryo.', 'Freeze and Cryo buffs.'] },
    ],
    combo: [['E', 'N5', 'CA', 'N5', 'Q'], ['Attaquer sous E ; utiliser l’attaque chargée renforcée dès qu’elle est prête.', 'Attack during E; use the empowered charged attack as soon as it is ready.']],
    cons: 'high mid low mid low mid',
    weapons: [['Cashflow Supervision', 'high', 'sig'], ['Lost Prayer to the Sacred Winds', 'high'], ['Flowing Purity', 'mid']],
  },
  Neuvillette: {
    role: ['DPS Hydro (attaque chargée)', 'Hydro DPS (charged attack)'],
    dps: [
      ['Son attaque chargée maintenue tire un rayon Hydro selon ses PV max.', 'His held charged attack fires an Hydro beam scaling with his max HP.'],
      ['Les gouttes ramassées et les réactions Hydro renforcent son rayon (passif).', 'Picked up droplets and Hydro reactions strengthen his beam (passive).'],
    ],
    teams: [
      { n: ['Hypercarry', 'Hypercarry'], m: ['Neuvillette', 'Furina', 'Kaedehara Kazuha', 'Baizhu'], t: ['Bonus de dégâts et réduction de RÉS.', 'Damage bonus and RES shred.'] },
      { n: ['Hyperbloom', 'Hyperbloom'], m: ['Neuvillette', 'Nahida', 'Fischl', 'Kuki Shinobu'], t: ['Son rayon crée beaucoup de graines.', 'His beam makes many seeds.'] },
    ],
    combo: [['E', 'Q', 'CA', 'CA'], ['E et Q pour les gouttes, puis attaque chargée maintenue.', 'E and Q for droplets, then held charged attack.']],
    cons: 'mid key low low low high',
    weapons: [['Tome of the Eternal Flow', 'high', 'sig'], ['Sacrificial Jade', 'mid'], ['Prototype Amber', 'mid']],
  },
  Charlotte: {
    role: ['Soigneuse Cryo', 'Cryo healer'],
    dps: [
      ['Son déchaînement soigne l’équipe ; son appareil photo continue de soigner.', 'Her Burst heals the team; her camera keeps healing.'],
      ['Elle applique du Cryo pour le Gel.', 'She applies Cryo for Freeze.'],
    ],
    teams: [
      { n: ['Gel', 'Freeze'], m: ['Wriothesley', 'Charlotte', 'Furina', 'Shenhe'], t: ['Soins et Cryo.', 'Healing and Cryo.'] },
      { n: ['Fontaine', 'Fontaine'], m: ['Neuvillette', 'Charlotte', 'Furina', 'Kaedehara Kazuha'], t: ['Soins pour monter le bonus de Furina.', 'Healing to raise Furina’s bonus.'] },
    ],
    combo: [['Q', 'E', 'swap'], ['Q pour soigner, E pour marquer.', 'Q to heal, E to mark.']],
    cons: 'low mid low low low mid',
    weapons: [['Prototype Amber', 'mid'], ['Favonius Codex', 'mid'], ['Thrilling Tales of Dragon Slayers', 'mid']],
  },
  Furina: {
    role: ['Soutien Hydro : bonus de dégâts', 'Hydro support: damage bonus'],
    dps: [
      ['Ses salons (compétence) frappent en Hydro en prélevant des PV à l’équipe.', 'Her Salon members (Skill) strike with Hydro while draining team HP.'],
      ['Son déchaînement donne un bonus de dégâts qui grandit quand les PV de l’équipe changent.', 'Her Burst grants a damage bonus that grows as the team’s HP changes.'],
    ],
    teams: [
      { n: ['Neuvillette', 'Neuvillette'], m: ['Neuvillette', 'Furina', 'Kaedehara Kazuha', 'Baizhu'], t: ['Bonus de dégâts et soins.', 'Damage bonus and healing.'] },
      { n: ['Gel', 'Freeze'], m: ['Kamisato Ayaka', 'Furina', 'Shenhe', 'Kaedehara Kazuha'], t: ['Hydro et bonus de dégâts.', 'Hydro and damage bonus.'] },
    ],
    combo: [['Q', 'E', 'swap'], ['Q puis E ; un soigneur fait monter son bonus.', 'Q then E; a healer raises her bonus.']],
    cons: 'mid high low low low mid',
    weapons: [['Splendor of Tranquil Waters', 'high', 'sig'], ['Fleuve Cendre Ferryman', 'mid'], ['Festering Desire', 'mid']],
  },
  Chevreuse: {
    role: ['Soutien de Surcharge', 'Overload support'],
    dps: [
      ['Dans une équipe Pyro et Électro, elle augmente l’ATQ de l’équipe et réduit la RÉS Pyro et Électro après une Surcharge (passifs).', 'In a Pyro and Electro team, she boosts team ATK and lowers Pyro and Electro RES after Overload (passives).'],
      ['Elle soigne avec sa compétence.', 'She heals with her Skill.'],
    ],
    teams: [
      { n: ['Surcharge', 'Overload'], m: ['Clorinde', 'Chevreuse', 'Bennett', 'Fischl'], t: ['Équipe Pyro et Électro uniquement.', 'Pyro and Electro only team.'] },
      { n: ['Surcharge Raiden', 'Raiden Overload'], m: ['Raiden Shogun', 'Chevreuse', 'Xiangling', 'Bennett'], t: ['Équipe Pyro et Électro uniquement.', 'Pyro and Electro only team.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['E et Q ; ses PV comptent pour ses soins.', 'E and Q; her HP drives her healing.']],
    cons: 'low mid low low low high',
    weapons: [['Favonius Lance', 'mid'], ['Black Tassel', 'low'], ['Staff of Homa', 'mid']],
  },
  Navia: {
    role: ['DPS Géo hors-terrain par salves', 'Burst Geo DPS'],
    dps: [
      ['Sa compétence tire un coup de canon renforcé par les fragments de cristal ramassés.', 'Her Skill fires a cannon shot powered by collected crystal shards.'],
      ['Après sa compétence, ses attaques sont imprégnées de Géo (passif).', 'After her Skill, her attacks are infused with Geo (passive).'],
    ],
    teams: [
      { n: ['Cristallisation', 'Crystallize'], m: ['Navia', 'Fischl', 'Bennett', 'Xilonen'], t: ['Les Cristallisations donnent les fragments.', 'Crystallize gives the shards.'] },
      { n: ['Géo double', 'Double Geo'], m: ['Navia', 'Zhongli', 'Xingqiu', 'Bennett'], t: ['Résonance et Cristallisation.', 'Resonance and Crystallize.'] },
    ],
    combo: [['Q', 'E', 'N3', 'E'], ['Ramasser les fragments avant chaque E.', 'Collect shards before each E.']],
    cons: 'mid mid low mid low mid',
    weapons: [['Verdict', 'high', 'sig'], ['Serpent Spine', 'mid'], ['Tidal Shadow', 'mid']],
  },
  Chiori: {
    role: ['Sous-DPS Géo hors-terrain', 'Off-field Geo sub-DPS'],
    dps: [
      ['Sa compétence pose des poupées qui frappent selon son ATQ et sa DÉF.', 'Her Skill places dolls that strike based on her ATK and DEF.'],
      ['Elle crée des poupées en plus quand une construction Géo apparaît (passif).', 'She spawns extra dolls when a Geo construct appears (passive).'],
    ],
    teams: [
      { n: ['Géo', 'Geo'], m: ['Arataki Itto', 'Chiori', 'Gorou', 'Zhongli'], t: ['Constructions Géo pour plus de poupées.', 'Geo constructs for more dolls.'] },
      { n: ['Navia', 'Navia'], m: ['Navia', 'Chiori', 'Furina', 'Bennett'], t: ['Dégâts Géo hors-terrain.', 'Off-field Geo damage.'] },
    ],
    combo: [['E', 'swap'], ['E puis changer.', 'E then swap.']],
    cons: 'mid mid low mid low mid',
    weapons: [['Uraku Misugiri', 'high', 'sig'], ['Harbinger of Dawn', 'mid'], ['Cinnabar Spindle', 'mid']],
  },
  Sigewinne: {
    role: ['Soigneuse Hydro', 'Hydro healer'],
    dps: [
      ['Sa compétence lance une bulle qui rebondit et soigne l’équipe.', 'Her Skill fires a bubble that bounces and heals the team.'],
      ['Elle augmente les dégâts de compétence de l’équipe selon ses PV (passif).', 'She boosts the team’s Skill damage based on her HP (passive).'],
    ],
    teams: [
      { n: ['Neuvillette', 'Neuvillette'], m: ['Neuvillette', 'Sigewinne', 'Furina', 'Kaedehara Kazuha'], t: ['Soins pour Furina.', 'Healing for Furina.'] },
      { n: ['Clorinde', 'Clorinde'], m: ['Clorinde', 'Sigewinne', 'Furina', 'Fischl'], t: ['Soins pour une Clorinde qui perd des PV.', 'Healing for a Clorinde who drains HP.'] },
    ],
    combo: [['E', 'swap'], ['E puis changer ; la bulle soigne seule.', 'E then swap; the bubble heals on its own.']],
    cons: 'mid mid low low low mid',
    weapons: [['Silvershower Heartstrings', 'high', 'sig'], ['Favonius Warbow', 'mid'], ['Elegy for the End', 'mid']],
  },
  Arlecchino: {
    role: ['DPS Pyro sur le terrain', 'On-field Pyro DPS'],
    dps: [
      ['Sa compétence marque les ennemis ; récupérer la marque lui donne le Lien de vie.', 'Her Skill marks enemies; collecting the mark gives her a Bond of Life.'],
      ['Avec un Lien de vie, ses attaques normales sont imprégnées de Pyro et beaucoup plus fortes.', 'With a Bond of Life, her normal attacks are infused with Pyro and much stronger.'],
    ],
    teams: [
      { n: ['Vaporisation', 'Vaporize'], m: ['Arlecchino', 'Yelan', 'Bennett', 'Xilonen'], t: ['Hydro hors-terrain et bonus.', 'Off-field Hydro and buffs.'] },
      { n: ['Pyro mono', 'Mono Pyro'], m: ['Arlecchino', 'Bennett', 'Chevreuse', 'Fischl'], t: ['Surcharge et ATQ.', 'Overload and ATK.'] },
    ],
    combo: [['E', 'CA', 'N5', 'N5', 'Q'], ['E, attaque chargée pour récupérer la marque, puis attaques normales.', 'E, charged attack to collect the mark, then normal attacks.']],
    cons: 'mid key low low low high',
    weapons: [['Crimson Moon\'s Semblance', 'high', 'sig'], ['Staff of Homa', 'high'], ['White Tassel', 'low']],
  },
  Clorinde: {
    role: ['DPS Électro sur le terrain', 'On-field Electro DPS'],
    dps: [
      ['Sa compétence imprègne ses tirs d’Électro ; un Lien de vie élevé les renforce.', 'Her Skill infuses her shots with Electro; a high Bond of Life strengthens them.'],
      ['Elle joue en Aggravate ou en Surcharge.', 'She plays Aggravate or Overload.'],
    ],
    teams: [
      { n: ['Aggravate', 'Aggravate'], m: ['Clorinde', 'Nahida', 'Fischl', 'Kujou Sara'], t: ['Quicken et bonus d’ATQ.', 'Quicken and ATK buff.'] },
      { n: ['Surcharge', 'Overload'], m: ['Clorinde', 'Chevreuse', 'Bennett', 'Fischl'], t: ['Surcharge et bonus de Chevreuse.', 'Overload and Chevreuse’s buffs.'] },
    ],
    combo: [['Q', 'E', 'N3', 'N3', 'N3'], ['E puis attaques normales rapides ; Q pour monter le Lien de vie.', 'E then fast normal attacks; Q to raise the Bond of Life.']],
    cons: 'mid key low low low high',
    weapons: [['Absolution', 'high', 'sig'], ['Mistsplitter Reforged', 'high'], ['The Black Sword', 'mid']],
  },
  Emilie: {
    role: ['Sous-DPS Dendro de Brûlure', 'Burning Dendro sub-DPS'],
    dps: [
      ['Sa compétence pose une lanterne qui frappe en Dendro et absorbe les dégâts de Brûlure.', 'Her Skill places a lantern that strikes with Dendro and absorbs Burning damage.'],
      ['Ses dégâts augmentent contre les ennemis en Brûlure (passif).', 'Her damage rises against Burning enemies (passive).'],
    ],
    teams: [
      { n: ['Brûlure', 'Burning'], m: ['Arlecchino', 'Emilie', 'Bennett', 'Xilonen'], t: ['Brûlure pour ses dégâts.', 'Burning for her damage.'] },
      { n: ['Brûlure Kinich', 'Kinich Burning'], m: ['Kinich', 'Emilie', 'Bennett', 'Xilonen'], t: ['Brûlure pour Kinich.', 'Burning for Kinich.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['E puis Q ; la lanterne travaille hors-terrain.', 'E then Q; the lantern works off-field.']],
    cons: 'mid mid low low low mid',
    weapons: [['Lumidouce Elegy', 'high', 'sig'], ['Kitain Cross Spear', 'mid'], ['Deathmatch', 'mid']],
  },
  Escoffier: {
    role: ['Soutien Cryo : soins et réduction de RÉS', 'Cryo support: healing and RES shred'],
    dps: [
      ['Elle soigne et réduit la RÉS Hydro et Cryo des ennemis (passif).', 'She heals and lowers enemy Hydro and Cryo RES (passive).'],
      ['Sa compétence pose une marmite qui frappe en Cryo hors-terrain.', 'Her Skill places a cooking pot that deals off-field Cryo damage.'],
    ],
    teams: [
      { n: ['Gel', 'Freeze'], m: ['Neuvillette', 'Escoffier', 'Furina', 'Shenhe'], t: ['Réduction de RÉS Hydro et Cryo.', 'Hydro and Cryo RES shred.'] },
      { n: ['Gel Skirk', 'Skirk Freeze'], m: ['Skirk', 'Escoffier', 'Furina', 'Shenhe'], t: ['Soins et réduction de RÉS.', 'Healing and RES shred.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['E pour la marmite, Q pour soigner.', 'E for the pot, Q to heal.']],
    cons: 'mid mid low mid low mid',
    weapons: [['Symphonist of Scents', 'high', 'sig'], ['Favonius Lance', 'mid'], ['Deathmatch', 'mid']],
  },
}
