export default {
  Xiangling: {
    role: ['Sous-DPS Pyro hors-terrain', 'Off-field Pyro sub-DPS'],
    dps: [
      ['Son déchaînement fait tourner une lance de feu autour du perso actif pendant longtemps.', 'Her Burst spins a fire wheel around the active character for a long time.'],
      ['Elle a besoin de beaucoup de recharge d’énergie ; Guoba (compétence) lui rend des particules.', 'She needs a lot of Energy Recharge; Guoba (Skill) gives her particles.'],
      ['Elle brille en Vaporisation avec un soutien Hydro hors-terrain.', 'She shines in Vaporize with an off-field Hydro support.'],
    ],
    teams: [
      { n: ['Nationale', 'National'], m: ['Xiangling', 'Bennett', 'Xingqiu', 'Sucrose'], t: ['La plus classique : Pyro, Hydro, ATQ de Bennett et Dispersion.', 'The classic: Pyro, Hydro, Bennett’s ATK and Swirl.'] },
      { n: ['Raiden nationale', 'Raiden National'], m: ['Raiden Shogun', 'Xiangling', 'Xingqiu', 'Bennett'], t: ['Raiden recharge l’énergie de Xiangling.', 'Raiden refills Xiangling’s energy.'] },
    ],
    combo: [['Q', 'E', 'swap'], ['Lancer Q après le bonus de Bennett pour qu’il soit pris en compte.', 'Cast Q after Bennett’s buff so it counts.']],
    cons: 'mid mid low high low high',
    consNotes: { 4: ['Le déchaînement dure 40 % plus longtemps.', 'Her Burst lasts 40% longer.'], 6: ['Bonus de dégâts Pyro pour toute l’équipe pendant le déchaînement.', 'Pyro damage bonus for the whole team during her Burst.'] },
    weapons: [['"The Catch"', 'high', ['Arme de pêche gratuite, idéale pour elle.', 'Free fishing weapon, ideal for her.']], ['Engulfing Lightning', 'high'], ['Staff of Homa', 'high'], ['Dragon\'s Bane', 'mid']],
  },
  Beidou: {
    role: ['Sous-DPS Électro et contre', 'Electro sub-DPS and counter'],
    dps: [
      ['Son déchaînement fait rebondir des éclairs entre ennemis à chaque coup du perso actif.', 'Her Burst bounces lightning between enemies on each hit of the active character.'],
      ['Sa compétence bloque un coup puis contre-attaque plus fort.', 'Her Skill blocks a hit then counters harder.'],
    ],
    teams: [
      { n: ['Taser', 'Taser'], m: ['Beidou', 'Fischl', 'Xingqiu', 'Sucrose'], t: ['Électro-Chargé et rebonds sur plusieurs ennemis.', 'Electro-Charged and bounces on several enemies.'] },
      { n: ['Surcharge', 'Overload'], m: ['Klee', 'Beidou', 'Fischl', 'Bennett'], t: ['Les rebonds déclenchent la Surcharge.', 'The bounces trigger Overload.'] },
    ],
    combo: [['Q', 'E', 'swap'], ['Q au début ; utiliser E pour contrer si possible.', 'Q at the start; use E to counter when possible.']],
    cons: 'low mid low mid low mid',
    weapons: [['Serpent Spine', 'mid'], ['Wolf\'s Gravestone', 'mid'], ['Akuoumaru', 'mid']],
  },
  Xingqiu: {
    role: ['Sous-DPS Hydro hors-terrain', 'Off-field Hydro sub-DPS'],
    dps: [
      ['Son déchaînement tire des épées Hydro à chaque attaque normale du perso actif.', 'His Burst fires Hydro swords on each normal attack of the active character.'],
      ['Il réduit les dégâts subis et soigne un peu ; il applique beaucoup d’Hydro.', 'He reduces damage taken and heals a little; he applies a lot of Hydro.'],
    ],
    teams: [
      { n: ['Nationale', 'National'], m: ['Xiangling', 'Xingqiu', 'Bennett', 'Sucrose'], t: ['Hydro continu pour la Vaporisation.', 'Constant Hydro for Vaporize.'] },
      { n: ['Hyperbloom', 'Hyperbloom'], m: ['Nahida', 'Xingqiu', 'Kuki Shinobu', 'Yelan'], t: ['Ses épées créent beaucoup de graines.', 'His swords make many seeds.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['Q puis passer au DPS qui frappe en attaques normales.', 'Q then swap to a DPS who uses normal attacks.']],
    cons: 'low high low mid low high',
    consNotes: { 2: ['Le déchaînement dure plus longtemps et baisse la RÉS Hydro.', 'His Burst lasts longer and lowers Hydro RES.'] },
    weapons: [['Sacrificial Sword', 'high'], ['Favonius Sword', 'mid'], ['Primordial Jade Cutter', 'mid'], ['Harbinger of Dawn', 'mid']],
  },
  Xiao: {
    role: ['DPS Anémo sur le terrain (plongées)', 'On-field Anemo DPS (plunges)'],
    dps: [
      ['Son déchaînement imprègne ses attaques d’Anémo et augmente sa portée de saut ; il perd des PV en continu.', 'His Burst infuses his attacks with Anemo and boosts his jump; he drains HP over time.'],
      ['Il enchaîne saut et attaque plongeante, ses plus gros dégâts.', 'He chains jumps and plunging attacks, his biggest damage.'],
    ],
    teams: [
      { n: ['Xiao classique', 'Classic Xiao'], m: ['Xiao', 'Faruzan', 'Furina', 'Zhongli'], t: ['Faruzan réduit la RÉS Anémo, Furina augmente les dégâts.', 'Faruzan shreds Anemo RES, Furina boosts damage.'] },
      { n: ['Xianyun', 'Xianyun'], m: ['Xiao', 'Xianyun', 'Faruzan', 'Furina'], t: ['Xianyun renforce les plongées.', 'Xianyun boosts plunges.'] },
    ],
    combo: [['E', 'E', 'Q', 'jump', 'plunge9'], ['Saut puis plongée en boucle pendant toute la durée du déchaînement.', 'Jump then plunge in a loop for the whole Burst.']],
    cons: 'mid mid low mid low high',
    weapons: [['Primordial Jade Winged-Spear', 'high'], ['Calamity Queller', 'high'], ['Staff of Homa', 'high'], ['Deathmatch', 'mid']],
  },
  Ningguang: {
    role: ['DPS Géo à distance', 'Ranged Geo DPS'],
    dps: [
      ['Ses attaques normales créent des gemmes qui partent avec ses attaques chargées.', 'Her normal attacks create gems fired with her charged attacks.'],
      ['Son mur de jade (compétence) bloque les projectiles et renforce son déchaînement.', 'Her Jade Screen (Skill) blocks projectiles and strengthens her Burst.'],
    ],
    teams: [
      { n: ['Géo', 'Geo'], m: ['Ningguang', 'Zhongli', 'Albedo', 'Bennett'], t: ['Résonance Géo et ATQ de Bennett.', 'Geo resonance and Bennett’s ATK.'] },
      { n: ['Géo double', 'Double Geo'], m: ['Ningguang', 'Gorou', 'Zhongli', 'Bennett'], t: ['Bonus Géo de Gorou.', 'Gorou’s Geo buffs.'] },
    ],
    combo: [['E', 'Q', 'N1', 'CA', 'N1', 'CA'], ['Q à côté du mur pour des projectiles en plus.', 'Q next to the screen for extra projectiles.']],
    cons: 'low mid low mid low mid',
    weapons: [['Memory of Dust', 'high'], ['Lost Prayer to the Sacred Winds', 'high'], ['Solar Pearl', 'mid']],
  },
  Zhongli: {
    role: ['Bouclier Géo et réduction de RÉS', 'Geo shield and RES shred'],
    dps: [
      ['Sa compétence maintenue crée un bouclier très solide.', 'His held Skill creates a very strong shield.'],
      ['Le bouclier réduit de 20 % toutes les RÉS des ennemis proches.', 'The shield lowers every RES of nearby enemies by 20%.'],
    ],
    teams: [
      { n: ['Vaporisation de Hu Tao', 'Hu Tao Vaporize'], m: ['Hu Tao', 'Zhongli', 'Xingqiu', 'Yelan'], t: ['Bouclier pour une Hu Tao à PV bas.', 'Shield for a low-HP Hu Tao.'] },
      { n: ['Xiao', 'Xiao'], m: ['Xiao', 'Zhongli', 'Faruzan', 'Furina'], t: ['Bouclier contre la perte de PV et le recul.', 'Shield against HP drain and knockback.'] },
    ],
    combo: [['hold-E', 'swap'], ['Maintenir E et changer : rien d’autre à faire.', 'Hold E and swap: nothing else needed.']],
    cons: 'low mid low mid low mid',
    weapons: [['Black Tassel', 'mid', ['Arme PV, idéale pour le bouclier.', 'HP weapon, ideal for the shield.']], ['Favonius Lance', 'mid'], ['Staff of Homa', 'mid']],
  },
  Tartaglia: {
    role: ['DPS Hydro sur le terrain', 'On-field Hydro DPS'],
    dps: [
      ['Sa compétence le fait passer en corps à corps avec des attaques Hydro rapides.', 'His Skill switches him to melee with fast Hydro attacks.'],
      ['La Déchirure Hydro qu’il pose ajoute des coups en plus sur les ennemis marqués.', 'His Riptide mark adds extra hits on marked enemies.'],
    ],
    teams: [
      { n: ['Internationale', 'International'], m: ['Tartaglia', 'Xiangling', 'Bennett', 'Kaedehara Kazuha'], t: ['Vaporisation de masse avec Xiangling.', 'Mass Vaporize with Xiangling.'] },
      { n: ['Taser', 'Taser'], m: ['Tartaglia', 'Fischl', 'Beidou', 'Kaedehara Kazuha'], t: ['Électro-Chargé sur plusieurs ennemis.', 'Electro-Charged on several enemies.'] },
    ],
    combo: [['E', 'N4', 'N4', 'Q', 'E'], ['Rester en mode corps à corps, puis Q pour quitter et réduire la recharge.', 'Stay in melee mode, then Q to exit and shorten the cooldown.']],
    cons: 'mid mid low mid low high',
    weapons: [['Polar Star', 'high', 'sig'], ['Thundering Pulse', 'high'], ['Rust', 'mid']],
  },
  Qiqi: {
    role: ['Soigneuse Cryo', 'Cryo healer'],
    dps: [
      ['Sa compétence soigne quand elle et le perso actif frappent.', 'Her Skill heals when she and the active character hit.'],
      ['Son déchaînement marque les ennemis : les frapper soigne l’équipe.', 'Her Burst marks enemies: hitting them heals the team.'],
    ],
    teams: [
      { n: ['Gel', 'Freeze'], m: ['Kamisato Ayaka', 'Qiqi', 'Mona', 'Venti'], t: ['Soins et Cryo pour le Gel.', 'Healing and Cryo for Freeze.'] },
      { n: ['Physique', 'Physical'], m: ['Eula', 'Qiqi', 'Raiden Shogun', 'Zhongli'], t: ['Soins et Superconduction.', 'Healing and Superconduct.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['Lancer Q quand l’équipe a besoin de soins.', 'Cast Q when the team needs healing.']],
    cons: 'low mid low low low mid',
    weapons: [['Sacrificial Sword', 'mid'], ['Favonius Sword', 'mid'], ['Aquila Favonia', 'mid']],
  },
  Chongyun: {
    role: ['Soutien Cryo et imprégnation', 'Cryo support and infusion'],
    dps: [
      ['Sa compétence crée un champ qui imprègne de Cryo les attaques au corps à corps.', 'His Skill creates a field that infuses melee attacks with Cryo.'],
      ['Les ennemis touchés par le champ perdent 10 % de RÉS Cryo (passif).', 'Enemies hit by the field lose 10% Cryo RES (passive).'],
    ],
    teams: [
      { n: ['Fonte', 'Melt'], m: ['Chongyun', 'Xiangling', 'Bennett', 'Zhongli'], t: ['Cryo pour faire fondre le Pyro de Xiangling.', 'Cryo to melt Xiangling’s Pyro.'] },
      { n: ['Gel', 'Freeze'], m: ['Chongyun', 'Xingqiu', 'Sucrose', 'Diona'], t: ['Imprégnation Cryo et Gel.', 'Cryo infusion and Freeze.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['E puis Q ; garder le DPS dans le champ.', 'E then Q; keep the DPS inside the field.']],
    cons: 'low mid low mid low mid',
    weapons: [['Wolf\'s Gravestone', 'mid'], ['Serpent Spine', 'mid'], ['Rainslasher', 'mid']],
  },
  Ganyu: {
    role: ['DPS Cryo à l’arc (tirs chargés)', 'Cryo bow DPS (charged shots)'],
    dps: [
      ['Ses tirs chargés complets (Flèche de givre) éclatent en zone.', 'Her fully charged shots (Frostflake Arrow) burst in an area.'],
      ['Son déchaînement fait pleuvoir des glaçons longtemps.', 'Her Burst rains icicles for a long time.'],
    ],
    teams: [
      { n: ['Fonte', 'Melt'], m: ['Ganyu', 'Xiangling', 'Bennett', 'Zhongli'], t: ['Tirs en Fonte sur le Pyro de Xiangling.', 'Shots Melt on Xiangling’s Pyro.'] },
      { n: ['Gel', 'Freeze'], m: ['Ganyu', 'Mona', 'Venti', 'Diona'], t: ['Ennemis gelés et regroupés, le tir passe plus de critiques.', 'Frozen, grouped enemies make her shots crit more.'] },
    ],
    combo: [['E', 'Q', 'CA', 'CA', 'CA'], ['Tirs chargés complets en boucle.', 'Fully charged shots in a loop.']],
    cons: 'mid mid low mid low mid',
    weapons: [['Amos\' Bow', 'high', 'sig'], ['Aqua Simulacra', 'high'], ['Prototype Crescent', 'mid']],
  },
  Keqing: {
    role: ['DPS Électro sur le terrain', 'On-field Electro DPS'],
    dps: [
      ['Sa compétence lance un stigmate ; la relancer la téléporte et imprègne ses attaques d’Électro.', 'Her Skill throws a stiletto; recasting teleports her and infuses her attacks with Electro.'],
      ['Elle joue surtout en Aggravate avec un soutien Dendro.', 'She mostly plays Aggravate with a Dendro support.'],
    ],
    teams: [
      { n: ['Aggravate', 'Aggravate'], m: ['Keqing', 'Fischl', 'Nahida', 'Kuki Shinobu'], t: ['Spread et Aggravate en continu.', 'Constant Aggravate and Spread.'] },
      { n: ['Hyperbloom', 'Hyperbloom'], m: ['Keqing', 'Nahida', 'Xingqiu', 'Kuki Shinobu'], t: ['Ses coups Électro font exploser les graines.', 'Her Electro hits pop the seeds.'] },
    ],
    combo: [['E', 'E', 'Q', 'N2', 'CA', 'N2', 'CA'], ['Double E pour l’imprégnation, puis attaques normales et chargées.', 'Double E for the infusion, then normal and charged attacks.']],
    cons: 'mid mid low mid low mid',
    weapons: [['Mistsplitter Reforged', 'high'], ['Lion\'s Roar', 'mid'], ['The Black Sword', 'mid']],
  },
  Xinyan: {
    role: ['Bouclier Pyro et soutien physique', 'Pyro shield and Physical support'],
    dps: [
      ['Sa compétence crée un bouclier qui grandit avec le nombre d’ennemis touchés.', 'Her Skill makes a shield that grows with the number of enemies hit.'],
      ['Son bouclier augmente les dégâts physiques de l’équipe (passif).', 'Her shield boosts the team’s Physical damage (passive).'],
    ],
    teams: [
      { n: ['Physique', 'Physical'], m: ['Eula', 'Xinyan', 'Raiden Shogun', 'Rosaria'], t: ['Bonus physique et bouclier.', 'Physical bonus and shield.'] },
      { n: ['Pyro', 'Pyro'], m: ['Xinyan', 'Bennett', 'Xiangling', 'Kaedehara Kazuha'], t: ['Résonance Pyro.', 'Pyro resonance.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['E près de plusieurs ennemis pour un bouclier plus fort.', 'E near several enemies for a stronger shield.']],
    cons: 'low mid low mid low low',
    weapons: [['Wolf\'s Gravestone', 'mid'], ['Serpent Spine', 'mid'], ['Whiteblind', 'mid']],
  },
  'Hu Tao': {
    role: ['DPS Pyro sur le terrain', 'On-field Pyro DPS'],
    dps: [
      ['Sa compétence sacrifie des PV et lui donne une forte ATQ selon ses PV max, avec imprégnation Pyro.', 'Her Skill costs HP and gives her a big ATK boost from her max HP, with Pyro infusion.'],
      ['Ses attaques chargées font l’essentiel de ses dégâts, surtout en Vaporisation et sous 50 % de PV.', 'Her charged attacks deal most of her damage, especially with Vaporize and below 50% HP.'],
    ],
    teams: [
      { n: ['Vaporisation double Hydro', 'Double Hydro Vaporize'], m: ['Hu Tao', 'Xingqiu', 'Yelan', 'Zhongli'], t: ['Hydro continu et bouclier.', 'Constant Hydro and shield.'] },
      { n: ['Furina', 'Furina'], m: ['Hu Tao', 'Furina', 'Yelan', 'Xilonen'], t: ['Bonus de dégâts de Furina et soins de Xilonen.', 'Furina’s damage bonus and Xilonen’s healing.'] },
    ],
    combo: [['E', 'N1', 'CA', 'jump', 'N1', 'CA', 'jump', 'Q'], ['Attaque normale, chargée, puis saut pour annuler. Finir par Q.', 'Normal, charged, then jump cancel. Finish with Q.']],
    cons: 'mid mid low low low mid',
    weapons: [['Staff of Homa', 'high', 'sig'], ['Dragon\'s Bane', 'mid'], ['Deathmatch', 'mid'], ['White Tassel', 'low']],
  },
  Yanfei: {
    role: ['DPS Pyro à attaques chargées', 'Pyro charged attack DPS'],
    dps: [
      ['Ses attaques normales donnent des sceaux qui renforcent ses attaques chargées.', 'Her normal attacks grant seals that empower her charged attacks.'],
      ['Son déchaînement donne tous les sceaux d’un coup et augmente ses dégâts chargés.', 'Her Burst grants all seals at once and boosts charged attack damage.'],
    ],
    teams: [
      { n: ['Vaporisation', 'Vaporize'], m: ['Yanfei', 'Xingqiu', 'Bennett', 'Kaedehara Kazuha'], t: ['Hydro de Xingqiu pour la Vaporisation.', 'Xingqiu’s Hydro for Vaporize.'] },
      { n: ['Fonte', 'Melt'], m: ['Yanfei', 'Rosaria', 'Bennett', 'Zhongli'], t: ['Cryo hors-terrain pour la Fonte.', 'Off-field Cryo for Melt.'] },
    ],
    combo: [['Q', 'E', 'CA', 'N1', 'CA'], ['Q donne 3 sceaux : utiliser tout de suite l’attaque chargée.', 'Q gives 3 seals: use the charged attack right away.']],
    cons: 'mid mid low low low mid',
    weapons: [['Lost Prayer to the Sacred Winds', 'high'], ['The Widsith', 'mid'], ['Solar Pearl', 'mid']],
  },
  Shenhe: {
    role: ['Soutien Cryo', 'Cryo support'],
    dps: [
      ['Sa compétence ajoute des dégâts Cryo aux coups de l’équipe, selon son ATQ.', 'Her Skill adds Cryo damage to the team’s hits, based on her ATK.'],
      ['Son déchaînement réduit la RÉS Cryo et physique des ennemis.', 'Her Burst lowers enemy Cryo and Physical RES.'],
    ],
    teams: [
      { n: ['Gel', 'Freeze'], m: ['Kamisato Ayaka', 'Shenhe', 'Kaedehara Kazuha', 'Sangonomiya Kokomi'], t: ['Bonus Cryo et réduction de RÉS pour Ayaka.', 'Cryo buffs and RES shred for Ayaka.'] },
      { n: ['Fonte', 'Melt'], m: ['Wriothesley', 'Shenhe', 'Bennett', 'Furina'], t: ['Bonus Cryo pour Wriothesley.', 'Cryo buffs for Wriothesley.'] },
    ],
    combo: [['Q', 'hold-E', 'swap'], ['E maintenue donne plus de cumuls que E simple.', 'Held E gives more stacks than a tap.']],
    cons: 'mid high low mid low mid',
    weapons: [['Calamity Queller', 'high', 'sig'], ['Favonius Lance', 'mid'], ['Skyward Spine', 'mid']],
  },
  'Yun Jin': {
    role: ['Soutien Géo pour les attaques normales', 'Geo support for normal attacks'],
    dps: [
      ['Son déchaînement ajoute des dégâts aux attaques normales de l’équipe selon sa DÉF.', 'Her Burst adds damage to the team’s normal attacks based on her DEF.'],
      ['Le bonus grandit avec le nombre d’éléments dans l’équipe (passif).', 'The bonus grows with the number of elements in the team (passive).'],
    ],
    teams: [
      { n: ['Géo', 'Geo'], m: ['Noelle', 'Yun Jin', 'Gorou', 'Zhongli'], t: ['Bonus aux attaques normales de Noelle.', 'Normal attack bonus for Noelle.'] },
      { n: ['Attaques normales', 'Normal attacks'], m: ['Navia', 'Yun Jin', 'Furina', 'Xilonen'], t: ['Bonus aux attaques normales.', 'Normal attack bonus.'] },
    ],
    combo: [['Q', 'E', 'swap'], ['Q avant le DPS d’attaques normales.', 'Q before the normal attack DPS.']],
    cons: 'low mid low low low mid',
    weapons: [['Favonius Lance', 'mid'], ['Lithic Spear', 'mid'], ['Kitain Cross Spear', 'mid']],
  },
  Yelan: {
    role: ['Sous-DPS Hydro hors-terrain', 'Off-field Hydro sub-DPS'],
    dps: [
      ['Son déchaînement tire des dés Hydro à chaque attaque normale du perso actif, selon ses PV.', 'Her Burst fires Hydro dice on each normal attack of the active character, based on her HP.'],
      ['Elle augmente les dégâts du perso actif pendant son déchaînement (passif).', 'She boosts the active character’s damage during her Burst (passive).'],
    ],
    teams: [
      { n: ['Vaporisation de Hu Tao', 'Hu Tao Vaporize'], m: ['Hu Tao', 'Yelan', 'Xingqiu', 'Zhongli'], t: ['Hydro continu et bonus de dégâts.', 'Constant Hydro and damage bonus.'] },
      { n: ['Hyperbloom', 'Hyperbloom'], m: ['Nahida', 'Yelan', 'Xingqiu', 'Kuki Shinobu'], t: ['Hydro hors-terrain pour les graines.', 'Off-field Hydro for seeds.'] },
    ],
    combo: [['Q', 'E', 'swap'], ['Q puis E ; le DPS frappe pendant le déchaînement.', 'Q then E; the DPS attacks during the Burst.']],
    cons: 'mid mid low mid low high',
    weapons: [['Aqua Simulacra', 'high', 'sig'], ['Favonius Warbow', 'mid'], ['Elegy for the End', 'mid']],
  },
  Yaoyao: {
    role: ['Soigneuse Dendro', 'Dendro healer'],
    dps: [
      ['Sa compétence pose un lapin qui lance des radis soignants et applique du Dendro.', 'Her Skill places a rabbit that throws healing radishes and applies Dendro.'],
      ['Son déchaînement soigne et augmente la vitesse de déplacement.', 'Her Burst heals and boosts movement speed.'],
    ],
    teams: [
      { n: ['Bloom', 'Bloom'], m: ['Nilou', 'Yaoyao', 'Nahida', 'Sangonomiya Kokomi'], t: ['Dendro et soins pour le Bloom de Nilou.', 'Dendro and healing for Nilou Bloom.'] },
      { n: ['Hyperbloom', 'Hyperbloom'], m: ['Yaoyao', 'Raiden Shogun', 'Xingqiu', 'Nahida'], t: ['Dendro et soins.', 'Dendro and healing.'] },
    ],
    combo: [['E', 'swap'], ['E puis changer : le lapin suit le perso actif.', 'E then swap: the rabbit follows the active character.']],
    cons: 'mid low low low low mid',
    weapons: [['Favonius Lance', 'mid'], ['Moonpiercer', 'mid'], ['Black Tassel', 'low']],
  },
  Baizhu: {
    role: ['Soigneur Dendro et bouclier', 'Dendro healer and shield'],
    dps: [
      ['Il soigne, protège et augmente les dégâts des réactions Dendro selon ses PV (passif).', 'He heals, shields and boosts Dendro reaction damage based on his HP (passive).'],
      ['Son déchaînement crée des boucliers qui soignent et frappent en Dendro.', 'His Burst creates shields that heal and deal Dendro damage.'],
    ],
    teams: [
      { n: ['Bloom', 'Bloom'], m: ['Nilou', 'Baizhu', 'Nahida', 'Sangonomiya Kokomi'], t: ['Soins et bonus de réaction.', 'Healing and reaction bonus.'] },
      { n: ['Neuvillette', 'Neuvillette'], m: ['Neuvillette', 'Baizhu', 'Furina', 'Kaedehara Kazuha'], t: ['Soins pour faire monter le bonus de Furina.', 'Healing to raise Furina’s bonus.'] },
    ],
    combo: [['Q', 'E', 'swap'], ['Q au début ; E quand il faut soigner.', 'Q at the start; E when healing is needed.']],
    cons: 'mid mid low mid low mid',
    weapons: [['Jadefall\'s Splendor', 'high', 'sig'], ['Prototype Amber', 'mid'], ['Everlasting Moonglow', 'mid']],
  },
  Gaming: {
    role: ['DPS Pyro à plongées', 'Pyro plunge DPS'],
    dps: [
      ['Sa compétence le fait bondir puis retomber en plongée Pyro, qui consomme des PV.', 'His Skill makes him leap then plunge with Pyro, costing HP.'],
      ['Son déchaînement soigne et invoque Mandégaine qui relance sa compétence.', 'His Burst heals and summons Manchai who refreshes his Skill.'],
    ],
    teams: [
      { n: ['Vaporisation', 'Vaporize'], m: ['Gaming', 'Xingqiu', 'Bennett', 'Xianyun'], t: ['Xianyun renforce les plongées.', 'Xianyun boosts his plunges.'] },
      { n: ['Fonte', 'Melt'], m: ['Gaming', 'Charlotte', 'Bennett', 'Furina'], t: ['Cryo hors-terrain pour la Fonte.', 'Off-field Cryo for Melt.'] },
    ],
    combo: [['E', 'plunge', 'E', 'plunge', 'Q'], ['Enchaîner bond et plongée, Q pour récupérer des PV.', 'Chain leap and plunge, Q to recover HP.']],
    cons: 'low mid low mid low mid',
    weapons: [['Wolf\'s Gravestone', 'high'], ['Serpent Spine', 'mid'], ['Earth Shaker', 'mid']],
  },
  Xianyun: {
    role: ['Soutien Anémo pour les plongées', 'Anemo plunge support'],
    dps: [
      ['Son déchaînement rend les sauts plus hauts et ajoute des dégâts aux attaques plongeantes selon son ATQ.', 'Her Burst makes jumps higher and adds damage to plunging attacks based on her ATK.'],
      ['Elle soigne l’équipe pendant son déchaînement.', 'She heals the team during her Burst.'],
    ],
    teams: [
      { n: ['Plongées', 'Plunge'], m: ['Gaming', 'Xianyun', 'Xingqiu', 'Bennett'], t: ['Plongées renforcées et soins.', 'Stronger plunges and healing.'] },
      { n: ['Xiao', 'Xiao'], m: ['Xiao', 'Xianyun', 'Faruzan', 'Furina'], t: ['Bonus de plongée pour Xiao.', 'Plunge bonus for Xiao.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['Q avant que le DPS commence à plonger.', 'Q before the DPS starts plunging.']],
    cons: 'mid high low low low high',
    weapons: [['Crane\'s Echoing Call', 'high', 'sig'], ['Oathsworn Eye', 'mid'], ['Favonius Codex', 'mid']],
  },
  'Lan Yan': {
    role: ['Bouclier Anémo et soutien', 'Anemo shield and support'],
    dps: [
      ['Sa compétence crée un bouclier qui absorbe un élément.', 'Her Skill creates a shield that absorbs an element.'],
      ['Elle déclenche la Dispersion pour le set Ombre verte.', 'She triggers Swirl for Viridescent Venerer.'],
    ],
    teams: [
      { n: ['Soutien', 'Support'], m: ['Neuvillette', 'Lan Yan', 'Furina', 'Baizhu'], t: ['Bouclier et réduction de RÉS.', 'Shield and RES shred.'] },
      { n: ['Gel', 'Freeze'], m: ['Kamisato Ayaka', 'Lan Yan', 'Shenhe', 'Mona'], t: ['Dispersion Cryo et bouclier.', 'Cryo Swirl and shield.'] },
    ],
    combo: [['E', 'Q', 'swap'], ['E pour le bouclier puis changer.', 'E for the shield then swap.']],
    cons: 'low mid low mid low mid',
    weapons: [['Favonius Codex', 'mid'], ['Hakushin Ring', 'mid'], ['Thrilling Tales of Dragon Slayers', 'mid']],
  },
}
