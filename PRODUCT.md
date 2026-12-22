# Product

<!-- impeccable:product-schema 1 -->

## Platform
web

## Stack
Vite + React (SPA), backend Hono sur Cloudflare Workers (proxy Enka avec cache, User-Agent dédié), Supabase (auth + Postgres pour la sync optionnelle). Front hébergé sur Cloudflare Pages. Stockage local d'abord (IndexedDB).

## Users
Joueurs de Genshin Impact, francophones et anglophones, qui montent régulièrement leurs personnages. Ils ouvrent l'app chaque jour, sur téléphone ou en second écran PC (les deux comptent autant), pour savoir quoi farmer aujourd'hui puis notent ce qu'ils ont obtenu entre deux donjons.

## Product Purpose
Répondre en un coup d'œil à « que dois-je farmer aujourd'hui pour mes persos ? ». Le joueur saisit son UID, l'app importe les persos de sa vitrine, fixe une cible et montre ce qui est farmable aujourd'hui, ce qui manque et combien de jours il reste.

## Positioning
Seelie.me et Paimon.moe sont des planificateurs complets. Celui-ci se limite volontairement à « aujourd'hui » : pas de planification longue, seulement la journée en cours.

Projet portfolio fan-made, non officiel, non affilié à HoYoverse.

## Operating Context
- Usage court et répété : ouvrir, lire, incrémenter un stock, fermer.
- Le jour de jeu change à 4h heure serveur ; serveur déduit du 1er chiffre de l'UID (6 = Amérique, 7 = Europe, 8 = Asie, 9 = TW/HK/MO).
- Doit fonctionner hors-ligne une fois chargée ; la sync est optionnelle.

## Product Facts
- Import via UID (Enka.Network) : uniquement les 8 persos de la vitrine en jeu. Pas d'ajout manuel en V1.
- Cible par défaut : niveau 90/90, talents 9/9/9, modifiable par perso.
- Inventaire : stock de départ 0 (modifiable), incrémenté par le joueur après chaque run (+1 / +3).
- Résine : 200 max, +1 toutes les 8 min. Minuteur dans l'app (saisie de la résine actuelle, heure « pleine à »), pas de notification push. Estimation des jours restants sur 180 résines/jour.
- Périmètre V1 : livres de talents, matériaux d'élévation, matériaux de boss, mora. Pas d'armes.
- Données de jeu : Enka (mapping ID vers perso, icônes) + genshin-db (coûts, jours de donjon).
- Sync : journal d'événements (deltas de stock) fusionné sans perte entre appareils.
- Interface en français et en anglais (i18n).
- Écran principal « Aujourd'hui » : une carte par perso avec progression et ce qui se farme aujourd'hui.

## Brand Commitments
- Ton : compagnon chaleureux. Encourageant, met en valeur la progression, petites satisfactions quotidiennes.
- Direction confirmée : dashboard moderne sombre, couleur de l'élément du perso en accent.
- Mention obligatoire : application non officielle ; images et données de jeu © HoYoverse.
- Pas d'assets graphiques imitant l'interface officielle du jeu.

## Product Principles
1. Aujourd'hui d'abord : tout ce qui n'aide pas la session du jour attend une version ultérieure.
2. Zéro friction quotidienne : noter un gain doit prendre un seul geste.
3. La progression se voit : chaque action rapproche visiblement la cible.
4. Fiable hors-ligne : aucune donnée perdue, même entre deux appareils.

## Accessibility & Inclusion
Pas de standard imposé. La couleur d'élément ne doit jamais être le seul moyen de distinguer une information.
