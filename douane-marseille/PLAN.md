# 🗺️ Douane du Vieux-Port — Plan d'attaque

> Comment on construit le jeu, dans quel ordre, et quand une étape est finie.
> Les idées sont dans [FICHE.md](FICHE.md) (codes `PORT-01`, `MAISON-04`…).

---

## 1. Les principes

1. **Chaque phase donne un jeu jouable.** On ne code jamais trois semaines sans pouvoir jouer.
2. **Le cœur d'abord.** Un contrôle de douane doit être fun tout seul avant d'ajouter la famille, la prison ou les missions.
3. **Le contenu est de la donnée.** Noms, objets, règles, dialogues et événements sont dans des fichiers de données :
   ajouter une idée = ajouter des lignes, pas réécrire le moteur.
4. **Tout dépend de la graine.** Même graine = même partie. Toute partie aléatoire passe par le générateur de la graine, jamais par `Math.random()`.
5. **La logique est séparée du dessin.** Les règles du jeu sont des fonctions pures testables ; le dessin (SVG) ne fait que lire l'état.
6. **Téléphone d'abord.** Tout doit marcher sur un écran de 360 px, au doigt.
7. **On respecte les règles de contenu** de la fiche (§1) : personnages inventés, contrebande indépendante de l'origine, drogue sans détails, double vie hors écran.

---

## 2. L'architecture technique

**Technologie :** HTML + CSS + JavaScript (modules ES), **sans outil de compilation**. Le dessin est en SVG généré par le code.
Le jeu s'ouvre directement dans le navigateur et se publie tel quel comme page.

```
douane-marseille/
├── index.html              Point d'entrée, charge main.js
├── css/
│   └── jeu.css             Mise en page, interface, boutons, animations
├── js/
│   ├── main.js             Démarrage, enchaînement des scènes
│   ├── core/               Le moteur (aucun dessin ici)
│   │   ├── rng.js          Générateur aléatoire à graine (PASTIS-4821)
│   │   ├── state.js        L'état de la partie (un seul objet JSON)
│   │   ├── save.js         Sauvegarde dans le navigateur, avec numéro de version
│   │   ├── bus.js          Événements internes (« voyageur arrêté », « jour fini »…)
│   │   └── clock.js        Temps de la journée, chrono
│   ├── systems/            Les règles du jeu (fonctions pures, testées)
│   │   ├── travelers.js    Génère un voyageur : identité, papiers, valise, histoire
│   │   ├── documents.js    Défauts des papiers et vérification
│   │   ├── rules.js        Règle du jour, avis de recherche, légalité d'un objet
│   │   ├── interrogation.js Questions, réponses, contradictions
│   │   ├── verdict.js      Décision du joueur, juste ou fausse, conséquences
│   │   └── economy.js      Salaire, primes, retenues, factures
│   ├── gfx/                Le dessin (style BD marseillaise)
│   │   ├── kit.js          Contours, textes, couleurs, palettes jour/nuit/sépia
│   │   ├── faces.js        Visages assemblés en pièces détachées
│   │   ├── items.js        Dessin de chaque objet de valise
│   │   └── scenes/         Une scène par écran (guerite.js, bilan.js, appart.js…)
│   ├── ui/                 Interface : barre du haut, boutons, bulles, glisser-déposer
│   └── data/               Le contenu (le plus gros du jeu)
│       ├── names.js        Prénoms, noms, âges
│       ├── origins.js      Ports de départ et lignes de ferry
│       ├── items.js        Objets : légal / illégal / louche, plafonds
│       ├── rules.js        Règles du jour possibles
│       ├── dialogues.js    Répliques avec l'accent
│       └── events.js       Événements (mistral, match, croisière…)
├── tests/
│   ├── *.test.js           Tests de la logique (node --test)
│   └── smoke.js            Ouvre le jeu, joue un voyageur, prend une capture
├── FICHE.md  PLAN.md  CLAUDE.md
```

**L'état de la partie** (un seul objet, sauvegardé tel quel) :

```js
{
  version: 1,
  seed: "PASTIS-4821",
  day: 3, phase: "port",            // port | bilan | soir | nuit | mission | fin
  money: 1240,
  gauges: { moral: 68, fatigue: 45, suspicion: 22, reputation: 50 },
  queue: [ /* voyageurs du jour, générés à partir de la graine */ ],
  current: { travelerId, docsChecked, itemsOut, questionsAsked },
  cells: [ /* détenus */ ],
  family: { /* phase 2 */ },
  threads: { /* les 13 fils de la fin, phase 8 */ },
  flags: { /* ce qui s'est passé, pour les conséquences et la fin */ },
  log: [ /* historique de la journée, pour le bilan et les stats */ ]
}
```

**Un voyageur généré :**

```js
{
  id, name, age, origin, ferry,
  face: { skin, head, hair, hairColor, beard, glasses, hat, mood },
  docs: [ { type: "passeport", fields: {...}, defects: ["perime"] }, { type: "billet", ... } ],
  luggage: [ { item: "cartouche", qty: 12, hidden: "double-fond" }, ... ],
  story: { motive: "vacances", answers: {...}, lies: ["rien a declarer"] },
  nervousness: 0.7,
  truth: { illegal: [...], verdict: "arreter" }   // la bonne réponse, pour le score
}
```

**Les tests :**
- `node --test tests/` vérifie la logique : même graine = mêmes voyageurs, un passeport périmé est bien repéré,
  un objet illégal compte comme illégal, le salaire est juste.
- `node tests/smoke.js` ouvre le jeu dans un navigateur, joue un voyageur et prend une capture pour vérifier l'affichage.

---

## 3. La direction artistique (rappel)

Style **BD marseillaise**, dessiné en SVG (voir les maquettes de référence) :
- contours noirs, aplats, ombre franche d'un seul côté, trame de points ;
- **jour** : bleu Méditerranée, blanc calcaire, ocre et orange · **nuit** : bleu nuit et orange · **années 70** : sépia ;
- polices : **Bangers** (titres, interface), **Patrick Hand** (dialogues), **Courier Prime** (documents) ;
- personnages expressifs un peu caricaturés ; dialogues avec l'accent.

---

## 4. Les phases

Chaque phase se termine par une **version jouable publiée**.
La colonne « Codes » renvoie aux idées de la fiche.

| Phase | Nom | Ce qu'on peut faire à la fin | Codes |
|---|---|---|---|
| **0** | Fondations | Le jeu s'ouvre, la guérite s'affiche, un voyageur généré apparaît | FIN-08, FIN-09 |
| **1** | Une journée au port | Jouer 3 jours complets de contrôles avec salaire | PORT-01 à 08, ECO-01 |
| **2** | Le jour et le soir | Partie de 15 jours : port, cellules, appart, famille, factures | PORT-09, PRISON-01/02, MAISON-01 à 05, ECO-02 |
| **3** | Le monde vivant | Personnages récurrents, événements, quartier, collègues, journal | PORT-10 à 13, ENQ-07, QUART-01 à 04/06/09, ECO-03, FIN-10, PERSO |
| **4** | Enquête et corruption | Pots-de-vin, soupçon, perquisition, mur d'enquête, la Bande, ton frère, procès | PORT-14, PRISON-03, MISSION-07 (perquisition), ENQ-01 à 06, QUART-07/08, ECO-04/05, PERSO-06 |
| **5** | Les missions | Fos, Calanques, Noailles, Vélodrome, quai des pêcheurs, drones, garage, French Connection | MISSION-01 à 07, PORT-15, PRISON-06 |
| **6** | La vie perso | Téléphone, double vie, vices, mini-jeux, maison complète, perroquet | MAISON-06 à 11, VIE-01 à 09, QUART-05 |
| **7** | Prison et cavale | Finir aux Baumettes, s'évader du Château d'If, fuir dans les Calanques | PRISON-04/05, MISSION-07 (cavale) |
| **8** | Les fins | 13 fils, une du journal, titres, épilogues, Livre des fins, relève, mode sans fin | FIN-01 à 07, FIN-11 |
| **9** | Finitions et bonus | Son et radio, création de perso, déco, enchères, mode contrebandier, équilibrage | BONUS-01 à 04, ECO-06 |

---

## 5. Le détail des premières phases

### Phase 0 — Fondations
| # | Tâche | Fini quand… |
|---|---|---|
| 0.1 | Créer les dossiers, `index.html`, `jeu.css`, `main.js` | La page s'ouvre sans erreur sur ordinateur et téléphone |
| 0.2 | `rng.js` : générateur à graine + codes de graine lisibles (`PASTIS-4821`) | Test : même graine = même suite de nombres |
| 0.3 | `state.js` + `save.js` : état, sauvegarde versionnée, reprise | Recharger la page reprend la partie |
| 0.4 | `gfx/kit.js` : outils de dessin BD et palettes | La guérite de la maquette s'affiche, à l'échelle de l'écran |
| 0.5 | `gfx/faces.js` + `systems/travelers.js` (identité seulement) | 8 voyageurs différents s'affichent ; même graine = mêmes visages |
| 0.6 | Tests + capture automatique | `node --test` et `smoke.js` passent |

### Phase 1 — Une journée au port (le cœur du jeu)
| # | Tâche | Fini quand… |
|---|---|---|
| 1.1 | La file d'attente : 10 à 14 voyageurs par jour, chrono de journée | Les voyageurs défilent un par un |
| 1.2 | Les papiers : passeport/carte, billet ; défauts générés | On peut ouvrir chaque document et le comparer au voyageur |
| 1.3 | La loupe | Elle grossit la zone survolée et rend lisibles les petits défauts |
| 1.4 | La règle du jour et l'avis de recherche | Ils changent chaque jour et comptent dans le verdict |
| 1.5 | L'interrogatoire : 3 questions, réponses avec l'accent, contradictions | Un menteur peut être pris en contradiction |
| 1.6 | La fouille : la valise s'ouvre, on sort les objets en les faisant glisser, cachettes simples | On trouve un objet caché sous les vêtements ou dans un pot |
| 1.7 | La décision : Accepter / Taxer / Arrêter, tampon animé | Le verdict est comparé à la bonne réponse |
| 1.8 | Le bilan de fin de journée : salaire, primes, erreurs, phrase de Castagne | On voit ce qu'on a gagné et pourquoi |
| 1.9 | Tonton Dédé, premier personnage récurrent (1 passage par jour) | Il revient chaque jour avec une nouvelle cachette |
| 1.10 | Équilibrage et tutoriel du jour 1 | Une personne qui découvre comprend sans aide |

**Version jouable de la phase 1 :** 3 jours de douane, environ 15 minutes de jeu.

### Phase 2 — Le jour et le soir
Garde à vue (3 cellules, tuyaux des détenus), scanner de valise, appart du Panier, famille avec jauges,
factures, journal du soir avec choix, activités du soir, jauges globales, partie de 15 jours avec une fin simple.

*(Les phases 3 à 9 seront détaillées en tâches au moment de les commencer, en tenant compte de ce qu'on aura appris.)*

---

## 6. La méthode de travail (à chaque tâche)

1. **Coder** la tâche, en commençant par la logique et ses tests, puis le dessin.
2. **Tester** : `node --test tests/` puis `node tests/smoke.js` (capture de l'écran).
3. **Regarder la capture** et corriger ce qui cloche.
4. **Enregistrer** : commit avec un message clair en français, puis push.
5. **Publier** la version jouable et donner le lien pour jouer.
6. **Mettre à jour** : cocher la tâche ci-dessous, ranger les nouvelles idées dans la fiche.
7. **Écouter les retours** avant de passer à la suite.

---

## 7. Avancement

**Phase en cours :** 0 — Fondations

- [ ] Phase 0 — Fondations
- [ ] Phase 1 — Une journée au port
- [ ] Phase 2 — Le jour et le soir
- [ ] Phase 3 — Le monde vivant
- [ ] Phase 4 — Enquête et corruption
- [ ] Phase 5 — Les missions
- [ ] Phase 6 — La vie perso
- [ ] Phase 7 — Prison et cavale
- [ ] Phase 8 — Les fins
- [ ] Phase 9 — Finitions et bonus

---

## 8. Les décisions en attente

| Question | Options | Par défaut |
|---|---|---|
| Où vit le code ? | Dossier `douane-marseille/` dans `mes-comptes`, ou dépôt privé dédié `douane-marseille` | Dossier actuel, sur la branche de travail, jusqu'à décision |
| Nom définitif du jeu | « Douane du Vieux-Port » ou autre | Douane du Vieux-Port |
| Personnage joué | Homme, femme ou au choix dès la phase 1 | Au choix à partir de la phase 9 (création de perso), homme par défaut avant |

## 9. Les risques et comment les éviter

| Risque | Parade |
|---|---|
| Le projet est énorme et ne finit jamais | Des phases courtes, chacune jouable ; on ne commence pas une phase avant d'avoir fini la précédente |
| Le contrôle devient répétitif | Règle du jour, personnages récurrents, événements, nouveaux outils chaque jour |
| Trop de texte à écrire | Répliques en modèles avec variables (`« {objet} ? C'est pour ma {parent}, peuchère ! »`) |
| Lent sur téléphone | SVG simple, pas d'animation sur les éléments filtrés, captures de contrôle à 360 px |
| Une sauvegarde casse après une mise à jour | Numéro de version dans la sauvegarde et conversion des anciennes |
