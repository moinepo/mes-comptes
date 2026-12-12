# Douane du Vieux-Port — Consignes pour Claude

Jeu web de douane au port de Marseille, en français. Ce dossier est indépendant de l'appli `mes-comptes` qui l'entoure : ne pas toucher au reste du dépôt.

## À lire avant de travailler
1. `PLAN.md` : architecture, phases, tâches, méthode, et **la section « Avancement » (phase en cours)**.
2. `FICHE.md` : toutes les idées, avec leur code (`PORT-01`…) et leur phase.

## Règles
- Suivre le plan dans l'ordre. Une tâche = logique + tests, puis dessin, puis capture, puis commit.
- Tout l'aléatoire passe par `js/core/rng.js` (graine), jamais `Math.random()`.
- Logique dans `js/systems/` (fonctions pures, testées), dessin dans `js/gfx/`, contenu dans `js/data/`.
- Pas d'outil de compilation : modules ES chargés directement par `index.html`.
- Style BD marseillaise (SVG, contours noirs, polices Bangers / Patrick Hand / Courier Prime). Voir `PLAN.md` §3.
- Textes du jeu en français, avec l'accent marseillais dans les dialogues.
- Règles de contenu de `FICHE.md` §1 : personnages, réseaux, journaux et marques inventés ; aucune vraie personne ;
  la contrebande ne dépend jamais de l'origine du voyageur ; drogue sans détails réalistes ; double vie hors écran.
- Nouvelle idée de l'utilisateur : la noter dans la Boîte à idées de `FICHE.md`, puis lui donner un code et une phase.
- Après chaque tâche : cocher l'avancement dans `PLAN.md`.

## Commandes
- Tests de logique : `node --test tests/`
- Capture de contrôle : `node tests/smoke.js` (Playwright, déjà installé)
