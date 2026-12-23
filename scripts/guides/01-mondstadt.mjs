export default {
  Jean: {
    role: ['Soigneuse Anémo et regroupement d’ennemis', 'Anemo healer and crowd control'],
    dps: [
      ['Sa compétence aspire et projette les ennemis ; son déchaînement soigne toute l’équipe et inflige des dégâts Anémo.', 'Her Skill pulls and flings enemies; her Burst heals the whole team and deals Anemo damage.'],
      ['Elle déclenche la Dispersion et peut porter le set Ombre verte pour réduire la RÉS élémentaire des ennemis.', 'She triggers Swirl and can hold Viridescent Venerer to shred enemy elemental RES.'],
    ],
    teams: [
      { n: ['Soutien polyvalent', 'Flexible support'], m: ['Jean', 'Diluc', 'Bennett', 'Xiangling'], t: ['Soins, Dispersion Pyro et réduction de RÉS pour un DPS Pyro.', 'Healing, Pyro Swirl and RES shred for a Pyro carry.'] },
      { n: ['Gel', 'Freeze'], m: ['Kamisato Ayaka', 'Jean', 'Shenhe', 'Sangonomiya Kokomi'], t: ['Regroupe les ennemis gelés et entretient la Dispersion Cryo.', 'Groups frozen enemies and keeps Cryo Swirl going.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['Lancer E pour regrouper, puis Q quand l’équipe a besoin de soins.', 'Use E to group enemies, then Q when the team needs healing.']],
    cons: 'low mid low mid low mid',
    weapons: [['Freedom-Sworn', 'high', ['Bonus d’ATQ pour l’équipe après des réactions.', 'Team ATK buff after reactions.']], ['Aquila Favonia', 'mid'], ['Favonius Sword', 'mid'], ['Skyward Blade', 'mid']],
  },
  Lisa: {
    role: ['Soutien Électro qui baisse la DÉF', 'Electro support that lowers DEF'],
    dps: [
      ['Son déchaînement crée une lampe qui frappe en continu les ennemis proches.', 'Her Burst summons a lamp that keeps zapping nearby enemies.'],
      ['Les ennemis touchés par la lampe perdent 15 % de DÉF (passif), utile pour toute l’équipe.', 'Enemies hit by the lamp lose 15% DEF (passive), useful to the whole team.'],
    ],
    teams: [
      { n: ['Aggravate', 'Aggravate'], m: ['Keqing', 'Lisa', 'Fischl', 'Nahida'], t: ['Applique de l’Électro et baisse la DÉF pour Keqing.', 'Applies Electro and lowers DEF for Keqing.'] },
      { n: ['Électro-Chargé', 'Electro-Charged'], m: ['Tartaglia', 'Lisa', 'Fischl', 'Kaedehara Kazuha'], t: ['La lampe entretient Électro-Chargé pendant que Tartaglia frappe.', 'The lamp keeps Electro-Charged going while Childe attacks.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['Lancer Q en début de rotation : la lampe tourne seule.', 'Cast Q at the start of the rotation: the lamp works on its own.']],
    cons: 'low mid low mid low low',
    weapons: [['Kagura\'s Verity', 'mid'], ['Favonius Codex', 'mid', ['Rend de l’énergie pour lancer Q plus souvent.', 'Generates energy to cast Q more often.']], ['The Widsith', 'mid']],
  },
  Barbara: {
    role: ['Soigneuse Hydro', 'Hydro healer'],
    dps: [
      ['Sa compétence soigne en continu le perso actif et applique de l’Hydro.', 'Her Skill heals the active character over time and applies Hydro.'],
      ['Son déchaînement rend beaucoup de PV d’un coup ; elle sert surtout à garder l’équipe en vie.', 'Her Burst restores a lot of HP at once; she mostly keeps the team alive.'],
    ],
    teams: [
      { n: ['Gel', 'Freeze'], m: ['Ganyu', 'Barbara', 'Mona', 'Venti'], t: ['Soins et Hydro pour geler les ennemis.', 'Healing and Hydro to freeze enemies.'] },
      { n: ['Bloom', 'Bloom'], m: ['Nilou', 'Barbara', 'Nahida', 'Collei'], t: ['Hydro et soins pour une équipe Bloom de Nilou à petit budget.', 'Hydro and healing for a budget Nilou Bloom team.'] },
    ],
    combo: [['E', 'swap'], ['Lancer E avant de changer : le soin suit le perso actif.', 'Cast E before swapping: the healing follows the active character.']],
    cons: 'low mid low mid low mid',
    weapons: [['Prototype Amber', 'mid', ['Soins et énergie.', 'Healing and energy.']], ['Thrilling Tales of Dragon Slayers', 'mid', ['Donne de l’ATQ au perso suivant.', 'Gives ATK to the next character.']], ['Everlasting Moonglow', 'mid']],
  },
  Kaeya: {
    role: ['Sous-DPS Cryo', 'Cryo sub-DPS'],
    dps: [
      ['Son déchaînement fait tourner des glaçons autour du perso actif, qui frappent et appliquent du Cryo.', 'His Burst spins icicles around the active character, hitting and applying Cryo.'],
      ['Sa compétence inflige un gros coup Cryo et le soigne un peu (passif).', 'His Skill deals a strong Cryo hit and heals him a little (passive).'],
    ],
    teams: [
      { n: ['Fonte', 'Melt'], m: ['Hu Tao', 'Kaeya', 'Xingqiu', 'Zhongli'], t: ['Applique le Cryo pour des réactions de Fonte et de Gel.', 'Applies Cryo for Melt and Freeze reactions.'] },
      { n: ['Gel', 'Freeze'], m: ['Kaeya', 'Ganyu', 'Mona', 'Sucrose'], t: ['Les glaçons entretiennent le Gel autour du perso actif.', 'The icicles keep enemies frozen around the active character.'] },
    ],
    combo: [['E', 'Q', 'E', 'swap'], ['Q entre deux E pour profiter de la recharge.', 'Q between two Skills to use the cooldown.']],
    cons: 'low mid low low low mid',
    weapons: [['Mistsplitter Reforged', 'mid'], ['Sacrificial Sword', 'high', ['Relance la compétence pour plus de dégâts et d’énergie.', 'Resets the Skill for more damage and energy.']], ['Favonius Sword', 'mid']],
  },
  Diluc: {
    role: ['DPS Pyro sur le terrain', 'On-field Pyro DPS'],
    dps: [
      ['Il enchaîne sa compétence trois fois avec des attaques normales entre chaque.', 'He chains his Skill three times with normal attacks in between.'],
      ['Son déchaînement imprègne ses attaques de Pyro et augmente ses dégâts Pyro.', 'His Burst infuses his attacks with Pyro and boosts his Pyro damage.'],
      ['Il profite de la Vaporisation avec un soutien Hydro.', 'He benefits from Vaporize with an Hydro support.'],
    ],
    teams: [
      { n: ['Vaporisation', 'Vaporize'], m: ['Diluc', 'Xingqiu', 'Bennett', 'Kaedehara Kazuha'], t: ['Xingqiu apporte l’Hydro, Bennett l’ATQ, Kazuha les bonus de dégâts.', 'Xingqiu brings Hydro, Bennett ATK, Kazuha damage bonuses.'] },
      { n: ['Pyro mono', 'Mono Pyro'], m: ['Diluc', 'Bennett', 'Xiangling', 'Zhongli'], t: ['Résonance Pyro et bouclier pour frapper sans interruption.', 'Pyro resonance and a shield to attack uninterrupted.'] },
    ],
    combo: [['Q', 'E', 'N2', 'E', 'N2', 'E'], ['Intercaler des attaques normales entre les trois E.', 'Weave normal attacks between the three Skills.']],
    cons: 'mid mid low mid low high',
    weapons: [['Wolf\'s Gravestone', 'high'], ['Serpent Spine', 'mid'], ['Redhorn Stonethresher', 'mid'], ['Rainslasher', 'low']],
  },
  Razor: {
    role: ['DPS Électro sur le terrain, accessible', 'Accessible on-field Electro DPS'],
    dps: [
      ['Son déchaînement le transforme en loup : ses attaques deviennent Électro et plus rapides.', 'His Burst turns him into a wolf: his attacks become Electro and faster.'],
      ['Sa compétence génère de l’énergie et augmente sa recharge (passif).', 'His Skill generates energy and boosts his Energy Recharge (passive).'],
    ],
    teams: [
      { n: ['Surcharge', 'Overload'], m: ['Razor', 'Bennett', 'Xiangling', 'Fischl'], t: ['Surcharge et ATQ de Bennett.', 'Overload and Bennett’s ATK.'] },
      { n: ['Hyperbloom', 'Hyperbloom'], m: ['Razor', 'Nahida', 'Xingqiu', 'Sangonomiya Kokomi'], t: ['Ses coups Électro déclenchent l’Hyperbloom en continu.', 'His Electro hits keep triggering Hyperbloom.'] },
    ],
    combo: [['E', 'Q', 'N4', 'E', 'N4'], ['Q puis attaques normales ; relancer E dès qu’elle revient.', 'Q then normal attacks; recast E as soon as it is back.']],
    cons: 'mid mid low mid low mid',
    weapons: [['Wolf\'s Gravestone', 'high'], ['Serpent Spine', 'mid'], ['Prototype Archaic', 'mid']],
  },
  Amber: {
    role: ['Sous-DPS Pyro accessible', 'Accessible Pyro sub-DPS'],
    dps: [
      ['Sa poupée Baron Lapin provoque les ennemis puis explose.', 'Her Baron Bunny doll taunts enemies then explodes.'],
      ['Ses tirs chargés visés sur les points faibles font de bons dégâts de Fonte.', 'Her aimed charged shots on weak spots deal good Melt damage.'],
    ],
    teams: [
      { n: ['Fonte', 'Melt'], m: ['Amber', 'Ganyu', 'Bennett', 'Zhongli'], t: ['Applique du Pyro pour faire fondre les tirs de Ganyu.', 'Applies Pyro so Ganyu’s shots can Melt.'] },
      { n: ['Surcharge', 'Overload'], m: ['Amber', 'Fischl', 'Beidou', 'Bennett'], t: ['Pyro et Électro pour la Surcharge.', 'Pyro and Electro for Overload.'] },
    ],
    combo: [['E', 'Q', 'CA2'], ['Placer Baron Lapin, lancer la pluie de flèches, puis viser.', 'Place Baron Bunny, cast the arrow rain, then aim.']],
    cons: 'mid mid low low low mid',
    weapons: [['Amos\' Bow', 'high'], ['Prototype Crescent', 'mid'], ['The Stringless', 'mid']],
  },
  Venti: {
    role: ['Contrôle de foule Anémo et soutien', 'Anemo crowd control and support'],
    dps: [
      ['Son déchaînement aspire les ennemis légers dans un œil du cyclone et les y garde.', 'His Burst pulls light enemies into a vortex and holds them there.'],
      ['Le cyclone absorbe un élément et le disperse, avec réduction de RÉS via Ombre verte.', 'The vortex absorbs an element and Swirls it, with RES shred through Viridescent Venerer.'],
    ],
    teams: [
      { n: ['Gel', 'Freeze'], m: ['Ganyu', 'Venti', 'Mona', 'Diona'], t: ['Ennemis immobilisés, gelés, et dégâts Cryo amplifiés.', 'Enemies held still, frozen, and Cryo damage amplified.'] },
      { n: ['Fonte', 'Melt'], m: ['Ganyu', 'Venti', 'Xiangling', 'Bennett'], t: ['Regroupe les ennemis pour les tirs de zone.', 'Groups enemies for area shots.'] },
    ],
    combo: [['Q', 'E', 'swap'], ['Q d’abord : le cyclone travaille pendant que le DPS frappe.', 'Q first: the vortex works while the DPS attacks.']],
    cons: 'low high low mid low high',
    weapons: [['The Daybreak Chronicles', 'high', 'sig', ['Sa nouvelle meilleure arme.', 'Their new best weapon.']], ['Elegy for the End', 'high', ['Maîtrise et ATQ pour toute l’équipe.', 'Mastery and ATK for the whole team.']], ['The Stringless', 'mid'], ['Favonius Warbow', 'mid']],
  },
  Klee: {
    role: ['DPS Pyro sur le terrain', 'On-field Pyro DPS'],
    dps: [
      ['Ses attaques normales et chargées lancent des explosions Pyro ; son passif rend une attaque chargée gratuite.', 'Her normal and charged attacks throw Pyro explosions; her passive grants a free charged attack.'],
      ['Son déchaînement tire des salves Pyro autour du perso actif.', 'Her Burst fires Pyro bursts around the active character.'],
    ],
    teams: [
      { n: ['Vaporisation', 'Vaporize'], m: ['Klee', 'Xingqiu', 'Bennett', 'Kaedehara Kazuha'], t: ['L’Hydro de Xingqiu transforme ses attaques en Vaporisation.', 'Xingqiu’s Hydro turns her attacks into Vaporize.'] },
      { n: ['Pyro mono', 'Mono Pyro'], m: ['Klee', 'Bennett', 'Xiangling', 'Zhongli'], t: ['Résonance Pyro et bouclier.', 'Pyro resonance and a shield.'] },
    ],
    combo: [['E', 'N1', 'CA', 'N1', 'CA'], ['Alterner attaque normale et chargée, en annulant par un saut ou un sprint.', 'Alternate normal and charged attacks, cancelling with a jump or dash.']],
    cons: 'mid mid low mid low high',
    weapons: [['Lost Prayer to the Sacred Winds', 'high'], ['Kagura\'s Verity', 'high'], ['The Widsith', 'mid'], ['Dodoco Tales', 'low']],
  },
  Albedo: {
    role: ['Sous-DPS Géo hors-terrain', 'Off-field Geo sub-DPS'],
    dps: [
      ['Sa fleur Géo (compétence) frappe quand le perso actif touche un ennemi, toutes les 2 secondes au plus.', 'His Geo flower (Skill) hits when the active character hits an enemy, at most every 2 seconds.'],
      ['Ces dégâts montent avec sa DÉF : il se joue en DÉF, sans rester sur le terrain.', 'That damage scales with his DEF: he is built on DEF and stays off-field.'],
    ],
    teams: [
      { n: ['Géo', 'Geo'], m: ['Arataki Itto', 'Albedo', 'Gorou', 'Zhongli'], t: ['Résonance Géo et bonus de Gorou.', 'Geo resonance and Gorou’s buffs.'] },
      { n: ['Géo double', 'Double Geo'], m: ['Navia', 'Albedo', 'Zhongli', 'Bennett'], t: ['Dégâts hors-terrain réguliers et résonance Géo.', 'Steady off-field damage and Geo resonance.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['Poser la fleur et partir ; lancer Q si l’énergie est là.', 'Place the flower and leave; cast Q when energy allows.']],
    cons: 'low mid low mid low mid',
    weapons: [['Cinnabar Spindle', 'high', 'sig'], ['Uraku Misugiri', 'high'], ['Harbinger of Dawn', 'mid']],
  },
  Diona: {
    role: ['Bouclier et soins Cryo', 'Cryo shield and healer'],
    dps: [
      ['Sa compétence maintenue crée un gros bouclier Cryo.', 'Her held Skill creates a big Cryo shield.'],
      ['Son déchaînement soigne et applique du Cryo en zone.', 'Her Burst heals and applies Cryo in an area.'],
    ],
    teams: [
      { n: ['Gel', 'Freeze'], m: ['Kamisato Ayaka', 'Diona', 'Mona', 'Kaedehara Kazuha'], t: ['Résonance Cryo, bouclier et soins.', 'Cryo resonance, shield and healing.'] },
      { n: ['Fonte', 'Melt'], m: ['Hu Tao', 'Diona', 'Xingqiu', 'Yelan'], t: ['Bouclier et application Cryo.', 'Shield and Cryo application.'] },
    ],
    combo: [['hold-E', 'Q', 'swap'], ['Maintenir E pour le bouclier ; Q pour soigner.', 'Hold E for the shield; Q to heal.']],
    cons: 'low mid low low low high',
    weapons: [['Favonius Warbow', 'high', ['Énergie pour l’équipe.', 'Energy for the team.']], ['Sacrificial Bow', 'mid'], ['Recurve Bow', 'low']],
  },
  Mona: {
    role: ['Soutien Hydro et amplificatrice de dégâts', 'Hydro support and damage amplifier'],
    dps: [
      ['Son déchaînement pose un Présage qui augmente les dégâts subis par les ennemis.', 'Her Burst applies an Omen that increases damage taken by enemies.'],
      ['Elle applique de l’Hydro pour le Gel et la Vaporisation, et sprinte vite.', 'She applies Hydro for Freeze and Vaporize, and sprints fast.'],
    ],
    teams: [
      { n: ['Gel', 'Freeze'], m: ['Kamisato Ayaka', 'Mona', 'Shenhe', 'Kaedehara Kazuha'], t: ['Gel continu et Présage avant le déchaînement d’Ayaka.', 'Constant Freeze and Omen before Ayaka’s Burst.'] },
      { n: ['Nationale', 'National'], m: ['Mona', 'Xiangling', 'Bennett', 'Sucrose'], t: ['Hydro pour la Vaporisation de Xiangling.', 'Hydro for Xiangling’s Vaporize.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['Lancer Q juste avant la grosse attaque du DPS.', 'Cast Q right before the DPS’s big hit.']],
    cons: 'mid low low mid low low',
    weapons: [['Thrilling Tales of Dragon Slayers', 'mid'], ['Favonius Codex', 'mid'], ['Everlasting Moonglow', 'low']],
  },
  Sucrose: {
    role: ['Soutien Anémo à Maîtrise élémentaire', 'Anemo Elemental Mastery support'],
    dps: [
      ['Elle déclenche la Dispersion et partage sa Maîtrise élémentaire à l’équipe (passifs).', 'She triggers Swirl and shares her Elemental Mastery with the team (passives).'],
      ['Avec Ombre verte, elle réduit la RÉS élémentaire des ennemis.', 'With Viridescent Venerer she shreds enemy elemental RES.'],
    ],
    teams: [
      { n: ['Nationale', 'National'], m: ['Xiangling', 'Sucrose', 'Bennett', 'Xingqiu'], t: ['Maîtrise pour la Vaporisation et regroupement.', 'Mastery for Vaporize and grouping.'] },
      { n: ['Hyperbloom', 'Hyperbloom'], m: ['Nahida', 'Sucrose', 'Kuki Shinobu', 'Xingqiu'], t: ['Beaucoup de Maîtrise partagée pour les réactions.', 'Lots of shared Mastery for reactions.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['Q absorbe un élément ; laisser agir puis changer.', 'Q absorbs an element; let it work then swap.']],
    cons: 'mid mid low mid low high',
    weapons: [['Thrilling Tales of Dragon Slayers', 'mid'], ['Sacrificial Fragments', 'mid'], ['Hakushin Ring', 'mid']],
  },
  Rosaria: {
    role: ['Sous-DPS Cryo et soutien CRIT', 'Cryo sub-DPS and CRIT support'],
    dps: [
      ['Son déchaînement plante une lance qui frappe régulièrement en Cryo.', 'Her Burst plants a lance that hits regularly with Cryo.'],
      ['Elle partage une partie de son taux CRIT à l’équipe après son déchaînement (passif).', 'She shares part of her CRIT Rate with the team after her Burst (passive).'],
    ],
    teams: [
      { n: ['Gel', 'Freeze'], m: ['Ganyu', 'Rosaria', 'Mona', 'Venti'], t: ['Application Cryo et taux CRIT partagé.', 'Cryo application and shared CRIT Rate.'] },
      { n: ['Fonte', 'Melt'], m: ['Hu Tao', 'Rosaria', 'Xingqiu', 'Zhongli'], t: ['Applique du Cryo pour la Fonte.', 'Applies Cryo for Melt.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['Utiliser E derrière l’ennemi pour son bonus CRIT.', 'Use E behind the enemy for her CRIT bonus.']],
    cons: 'low mid low mid low high',
    weapons: [['Favonius Lance', 'mid'], ['Deathmatch', 'mid'], ['Staff of Homa', 'mid']],
  },
  Eula: {
    role: ['DPS physique sur le terrain', 'On-field Physical DPS'],
    dps: [
      ['Son déchaînement crée une Lame de lumière qui accumule des cumuls à chaque coup puis explose en dégâts physiques.', 'Her Burst creates a Lightfall Sword that stacks with each hit then explodes for Physical damage.'],
      ['Sa compétence maintenue baisse la RÉS physique et Cryo des ennemis.', 'Her held Skill lowers enemy Physical and Cryo RES.'],
    ],
    teams: [
      { n: ['Physique', 'Physical'], m: ['Eula', 'Raiden Shogun', 'Rosaria', 'Zhongli'], t: ['Raiden donne de l’énergie, Zhongli baisse la RÉS.', 'Raiden gives energy, Zhongli shreds RES.'] },
      { n: ['Superconduction', 'Superconduct'], m: ['Eula', 'Fischl', 'Mika', 'Diona'], t: ['La Superconduction réduit la RÉS physique.', 'Superconduct lowers Physical RES.'] },
    ],
    combo: [['E', 'hold-E', 'Q', 'N4', 'N4'], ['Frapper au maximum pendant que la lame est active.', 'Hit as much as possible while the sword is active.']],
    cons: 'mid mid low mid low mid',
    weapons: [['Song of Broken Pines', 'high', 'sig'], ['Wolf\'s Gravestone', 'high'], ['Serpent Spine', 'mid']],
  },
  Fischl: {
    role: ['Sous-DPS Électro hors-terrain', 'Off-field Electro sub-DPS'],
    dps: [
      ['Son corbeau Oz frappe seul pendant 12 secondes et applique de l’Électro.', 'Her raven Oz attacks on his own for 12 seconds and applies Electro.'],
      ['Oz ajoute des coups sur les réactions Électro (passif), très bon en Aggravate.', 'Oz adds extra hits on Electro reactions (passive), great in Aggravate.'],
    ],
    teams: [
      { n: ['Aggravate', 'Aggravate'], m: ['Keqing', 'Fischl', 'Nahida', 'Kuki Shinobu'], t: ['Oz entretient l’Électro et profite de l’Aggravate.', 'Oz keeps Electro applied and benefits from Aggravate.'] },
      { n: ['Taser', 'Taser'], m: ['Sucrose', 'Fischl', 'Beidou', 'Xingqiu'], t: ['Électro-Chargé et Dispersion en continu.', 'Constant Electro-Charged and Swirl.'] },
    ],
    combo: [['E', 'swap'], ['Lancer E puis changer ; Q rappelle Oz quand E est en recharge.', 'Cast E then swap; Q re-summons Oz when E is on cooldown.']],
    cons: 'low mid low low low high',
    weapons: [['The Stringless', 'mid'], ['Polar Star', 'high'], ['Skyward Harp', 'mid']],
  },
  Bennett: {
    role: ['Soutien Pyro : soins et bonus d’ATQ', 'Pyro support: healing and ATK buff'],
    dps: [
      ['Son déchaînement crée un cercle qui soigne et donne un gros bonus d’ATQ basé sur son ATQ de base.', 'His Burst creates a field that heals and gives a large ATK buff based on his base ATK.'],
      ['Il recharge vite l’énergie de l’équipe avec sa compétence.', 'He refills the team’s energy quickly with his Skill.'],
    ],
    teams: [
      { n: ['Nationale', 'National'], m: ['Xiangling', 'Bennett', 'Xingqiu', 'Sucrose'], t: ['Bonus d’ATQ, soins et Pyro.', 'ATK buff, healing and Pyro.'] },
      { n: ['Vaporisation', 'Vaporize'], m: ['Hu Tao', 'Bennett', 'Xingqiu', 'Yelan'], t: ['Bonus d’ATQ et soins pour un DPS Pyro.', 'ATK buff and healing for a Pyro carry.'] },
    ],
    combo: [['Q', 'E', 'swap'], ['Q puis E dans le cercle, et garder le DPS dedans.', 'Q then E inside the field, and keep the DPS in it.']],
    cons: 'mid low low low low mid',
    consNotes: { 6: ['Imprègne de Pyro les attaques au corps à corps : à éviter avec un DPS non Pyro.', 'Infuses melee attacks with Pyro: avoid it with a non-Pyro DPS.'] },
    weapons: [['Aquila Favonia', 'high', ['Grosse ATQ de base, donc un plus gros bonus.', 'High base ATK, so a bigger buff.']], ['Mistsplitter Reforged', 'high'], ['Sapwood Blade', 'mid'], ['Favonius Sword', 'mid']],
  },
  Noelle: {
    role: ['DPS Géo et bouclier', 'Geo DPS and shield'],
    dps: [
      ['Son déchaînement imprègne ses attaques de Géo et ajoute de l’ATQ selon sa DÉF.', 'Her Burst infuses her attacks with Geo and adds ATK from her DEF.'],
      ['Sa compétence crée un bouclier et soigne quand elle frappe.', 'Her Skill makes a shield and heals as she hits.'],
    ],
    teams: [
      { n: ['Géo', 'Geo'], m: ['Noelle', 'Gorou', 'Yun Jin', 'Zhongli'], t: ['Bonus de DÉF de Gorou et dégâts d’attaques normales de Yun Jin.', 'DEF buff from Gorou and normal attack damage from Yun Jin.'] },
      { n: ['Furina', 'Furina'], m: ['Noelle', 'Furina', 'Gorou', 'Bennett'], t: ['Furina augmente les dégâts, Gorou la DÉF.', 'Furina boosts damage, Gorou DEF.'] },
    ],
    combo: [['E', 'Q', 'N4', 'N4', 'N4'], ['Q puis enchaîner les attaques normales pendant toute sa durée.', 'Q then chain normal attacks for its whole duration.']],
    cons: 'low mid low mid low high',
    weapons: [['Redhorn Stonethresher', 'high'], ['Serpent Spine', 'mid'], ['Whiteblind', 'mid']],
  },
  Mika: {
    role: ['Soutien Cryo : vitesse d’attaque et soins', 'Cryo support: attack speed and healing'],
    dps: [
      ['Sa compétence donne de la vitesse d’attaque ; son passif ajoute du bonus de dégâts physiques.', 'His Skill gives attack speed; his passive adds Physical damage bonus.'],
      ['Son déchaînement soigne régulièrement le perso actif.', 'His Burst heals the active character regularly.'],
    ],
    teams: [
      { n: ['Physique', 'Physical'], m: ['Eula', 'Mika', 'Raiden Shogun', 'Zhongli'], t: ['Vitesse d’attaque et bonus physique pour Eula.', 'Attack speed and Physical bonus for Eula.'] },
      { n: ['Wriothesley', 'Wriothesley'], m: ['Wriothesley', 'Mika', 'Furina', 'Charlotte'], t: ['Vitesse d’attaque et soins.', 'Attack speed and healing.'] },
    ],
    combo: [['Q', 'E', 'swap'], ['Maintenir E pour toucher plusieurs ennemis et cumuler plus de bonus.', 'Hold E to hit several enemies for more stacks.']],
    cons: 'low mid low low low high',
    weapons: [['Favonius Lance', 'mid'], ['Black Tassel', 'low'], ['Prototype Starglitter', 'low']],
  },
}
