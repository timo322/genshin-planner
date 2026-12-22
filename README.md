# Teyvat · Aujourd'hui

**Que farmer aujourd'hui dans Genshin Impact ?** Entre ton UID : l'app lit les 8 persos de ta vitrine et te dit, pour chacun, ce que tu peux faire progresser aujourd'hui, ce qu'il manque et dans combien de jours ce sera fini.

Chacun des 136 persos du jeu a aussi sa page : une carte de collection et un guide (équipes, combo, constellations, armes), consultables sans UID.

**En ligne : [genshin-planner.genshin-planner.workers.dev](https://genshin-planner.genshin-planner.workers.dev)**

![Écran Aujourd'hui sur ordinateur](docs/aujourdhui-desktop.png)

| Mobile | Objectif par perso | Détail du stock |
|---|---|---|
| ![Mobile](docs/aujourdhui-mobile.png) | ![Objectif](docs/objectif.png) | ![Stock](docs/detail-stock.png) |

![Page profil : carte de rareté et infos du perso](docs/profil-desktop.png)

| Guide : dégâts, combo, équipes | Constellations chiffrées | Carte 4★ sur mobile |
|---|---|---|
| ![Guide](docs/guide-desktop.png) | ![Constellations](docs/constellations-desktop.png) | ![Profil mobile](docs/profil-mobile.png) |

![Tous les persos, par ordre de sortie](docs/persos-desktop.png)

## Ce que fait l'app

- **Import par UID** : la vitrine du joueur via Enka.Network (niveau, phase d'élévation, talents, portraits).
- **Le jour de jeu, pas le jour civil** : reset à 04:00 heure du serveur, serveur déduit de l'UID.
- **Une carte par perso**, triée : farmable aujourd'hui d'abord, puis par jour de réouverture, terminés en dernier.
- **Livres de talent** : ce qui manque, avec la fusion 3 → 1 vers le tier supérieur ; boutons +1 / +3 pendant le farm.
- **Matériaux et mora** : pour l'élévation (gemmes, boss, spécialités locales) et les talents (butin de monstres, boss hebdo, couronnes), réunis sur une seule liste quand un objet sert aux deux, avec la fusion 3 → 1 des gemmes et du butin de monstres ; mora total, fusions comprises.
- **Arme équipée** : ses matériaux d'élévation (donjon d'arme, élites, monstres) jusqu'au niveau visé (celui du perso par défaut, réglable à part), plafonné à 70 pour les armes 1-2★ ; les matériaux de donjon ouverts aujourd'hui sont signalés.
- **Tous les persos** (`/persos`) : les 136 persos du jeu par ordre de sortie (version du jeu, plus récents ou plus anciens d'abord), avec recherche et filtres (élément, arme, rareté), pour lire la fiche de n'importe quel perso, même hors vitrine et sans UID ; ceux de la vitrine sont marqués.
- **Page profil par perso** (`/perso/<id>`) : une carte de collection au format portrait, illustration officielle de vœu (2048 px) en plein cadre, cadre qui change selon la rareté (violet calme pour 4★, or avec reflet animé et ornements doublés pour 5★), reflet qui suit le curseur ; niveau, talents, objectif et arme équipée à côté. L'illustration se charge seulement sur cette page.
- **Guide de jeu** sur la page profil, pour les 136 persos : rôle et source des dégâts, combo animé (touches et timings), équipes aux membres cliquables, impact de chaque constellation et des armes conseillées, chiffré quand une source le donne. Sources en pied de fiche : KQM, feuilles de dégâts de FlipMeAC et calculs communautaires pour les persos les plus récents.
- **Objectif par perso** : niveau et chaque talent séparément (préréglages Jouable / Fort / Max).
- **Résine** : saisie une fois, l'app compte la recharge et affiche l'heure où elle sera pleine. Un bouton ajoute un rappel au calendrier du téléphone (fichier .ics, alarme 15 min avant), qui sonne même app fermée, sans serveur de notifications.
- **Sync entre appareils** (optionnelle) : compte par e-mail sans mot de passe, fonctionne hors ligne.
- **Installable** sur téléphone et ordinateur (PWA) ; s'ouvre hors ligne avec la dernière vitrine et le stock enregistrés.
- **Voyageur** pris en charge (sauf Cryo), avec ses livres qui changent de série d'un niveau à l'autre.
- **Données à jour** : une tâche GitHub Actions relance `npm run data` chaque mercredi et ouvre une issue quand quelque chose a changé.
- **Français et anglais**, sombre, mobile et ordinateur, animations coupées si le système le demande.

## Architecture

```
navigateur (React)                Cloudflare Worker (Hono)         services
──────────────────                ────────────────────────         ────────
/ Aujourd'hui ─────/api/showcase/:uid──► proxy + cache 60 s ────► Enka.Network
/persos, /perso/:id  (routeur maison, servis par le fallback SPA du Worker)
  │
  ├─ game-data.json     ◄── build : genshin-db + Enka (scripts/build-game-data.mjs)
  ├─ profiles/<id>.json ◄── build : constellations, noms de talents (chargé à la demande)
  ├─ guides/<id>.json   ◄── build : fiches écrites à la main (scripts/guides → build-guides.mjs)
  ├─ localStorage       ◄── source de vérité, l'app marche sans réseau
  └─ moteur de sync ─────────────── supabase-js ─────────────────► Supabase (Auth + Postgres, RLS)
```

Un seul Worker sert l'app statique et la route `/api/*`. Le navigateur ne peut pas appeler Enka directement (pas de CORS, User-Agent identifiant demandé) : le proxy valide l'UID, renvoie seulement ce que l'app lit et met la réponse en cache selon le TTL d'Enka.

## Choix techniques

**Local d'abord, sync ensuite.** Tout est dans `localStorage` ; Supabase n'est qu'une copie partagée. Sans configuration Supabase, le bouton de compte disparaît et l'app reste 100 % locale.

**Deux règles de fusion, selon la nature de la donnée** ([src/lib/merge.ts](src/lib/merge.ts)) :
- le **stock** est un journal d'ajouts (« +3 Philosophies »). Les appareils fusionnent par union sur l'identifiant de l'événement : deux +3 faits hors ligne donnent +6, jamais +3 ;
- l'**UID**, la **résine** et chaque **objectif** sont des valeurs « dernière écriture gagne », horodatées clé par clé : changer Klee sur le téléphone et Xiao sur le PC garde les deux.

Un appareil qui **rejoint** un compte voit ses valeurs passer après celles du compte : sinon l'UID saisi pour franchir l'accueil, plus récent, écrasait celui du compte. Les valeurs que le compte n'a pas encore y sont ajoutées.

**Sécurité par ligne.** [supabase/migrations/0001_sync.sql](supabase/migrations/0001_sync.sql) active la RLS : chaque compte ne lit et n'écrit que ses lignes, le journal est en ajout seul, les visiteurs anonymes n'ont aucun droit. La clé dans l'app est la clé publique.

**Connexion par code ou par lien.** Le lien magique connecte le navigateur où l'e-mail est ouvert ; le code à 6 chiffres connecte l'appareil où on le tape (mail sur PC, app sur téléphone).

**Données du jeu vérifiées au build.** `npm run data` lit genshin-db et le magasin public d'Enka, puis écrit `src/data/game-data.json` (136 persos, 24 séries de livres, noms FR/EN) et `src/data/weapons.json` (257 armes et leurs matériaux), chargé après le premier affichage. Le script échoue si un coût ou un jour de donjon contredit ce que l'app suppose. Le Voyageur vient de gi.yatta.moe, talent par talent : ses livres tournent entre les trois séries d'une région, et l'attaque normale du Voyageur Géo utilise ceux de Mondstadt. Les portraits et les armes viennent d'Enka, les icônes d'objets de gi.yatta.moe : le magasin d'Enka n'a pas les matériaux récents.

**Guides écrits à la main, vérifiés au build.** Les fiches sont dans [scripts/guides/](scripts/guides/), une par région, avec les noms anglais des persos et des armes. `npm run guides` les résout en identifiants et refuse un nom inconnu, un perso écrit deux fois ou une équipe qui n'a pas quatre membres : une faute de frappe ne peut pas devenir un lien cassé. Chaque chiffre affiché (« C2 : +28,1 % ») pointe vers sa source (KQM, calculs communautaires, fiche officielle) ; sans chiffre sourcé, l'impact reste une échelle qualitative. Constellations et effets d'armes viennent du texte du jeu.

**Une carte par rareté, pas une copie.** Le cadre est original : métal violet et halo calme pour 4★, or, reflet animé et ornements doublés pour 5★. L'illustration est celle des vœux (2048 px, fond transparent), chargée seulement sur la page profil, avec le portrait en attendant.

**Le cache ne bloque jamais un chargement.** Le service worker répond d'abord et met en cache ensuite, en ignorant les erreurs d'écriture. Avant, une écriture concurrente pendant le chargement des 136 icônes de `/persos` faisait échouer un fichier JS servi en 200, et le guide restait sur « Chargement ». Un test de bout en bout l'a repéré en CI.

**Mouvement utile.** Compteur qui roule au +1, cartes qui glissent vers leur nouvelle place quand l'ordre change (FLIP, une animation par carte même en cliquant vite), jauge de résine. À la souris : projecteur teinté de l'élément sous le curseur, portrait qui s'incline, boutons +1/+3 aimantés. Cartes qui apparaissent au défilement, en-tête collant (masqué en descendant sur mobile). Rien de tout ça au tactile, et `prefers-reduced-motion` coupe tout.

## Stack

React 19 · TypeScript · Vite · Hono sur Cloudflare Workers · Supabase (Auth + Postgres) · Vitest · Playwright

## Lancer en local

Node 22.19 ou plus.

```bash
npm install
npm run dev          # http://localhost:5173, Worker compris
npm test             # calculs du jeu, reset, résine, rappel, fusion, armes, sync, routes et validation des guides
npm run test:e2e     # parcours dans le navigateur (mobile et ordinateur), hors ligne compris
npm run data         # régénère game-data.json après une mise à jour du jeu
npm run guides       # vérifie et écrit les guides (après une modification de scripts/guides/)
npm run thumbs       # vignettes du carrousel Persos (public/thumbs), après un nouveau perso
```

Pour la sync, copier `.env.example` en `.env.local` et y mettre l'URL et la clé **publique** d'un projet Supabase, après avoir exécuté `supabase/migrations/0001_sync.sql`. Ne jamais y mettre la clé `service_role`.

## Déployer

```bash
npx wrangler login
npm run deploy
```

Puis ajouter l'URL du Worker dans Supabase → Authentication → URL Configuration.

## Limites connues

- Voyageur Cryo non pris en charge : le magasin public d'Enka ne le connaît pas encore.
- Le raffinement des armes n'est pas géré (il ne coûte aucun matériau à farmer).
- Le mora des livres d'EXP de personnage n'est pas inclus.
- Enka ne voit que les 8 persos de la vitrine : le suivi de progression se limite à eux (les fiches, elles, couvrent tous les persos).
- Les guides sont des résumés : les plus anciens ont été rédigés sans relecture fiche par fiche, ceux de Nod-Krai et Snezhnaya reprennent les guides KQM, parfois lus en partie (armes manquantes pour quelques persos). Le pied de chaque fiche donne ses sources.

---

Application de fan non officielle, sans lien avec HoYoverse. Genshin Impact, ses personnages et ses images © HoYoverse. Données : [Enka.Network](https://enka.network), [genshin-db](https://github.com/theBowja/genshin-db).
