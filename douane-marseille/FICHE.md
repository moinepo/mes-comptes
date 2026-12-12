# ⚓ Douane du Vieux-Port — Fiche du jeu

> **Ce fichier contient TOUTES les idées du jeu, rangées par thème.**
> Chaque idée a un **code** (ex. `PORT-03`) et la **phase** où elle sera construite (voir [PLAN.md](PLAN.md)).
> Une nouvelle idée va d'abord dans la *Boîte à idées* (§14), puis elle est rangée ici avec un code.

**Sommaire** · [1. Identité](#1-identité-du-jeu) · [2. Boucle](#2-la-boucle-de-jeu) · [3. Port](#3-port--le-travail-au-terminal) · [4. Prison](#4-prison--garde-à-vue-et-détention) · [5. Missions](#5-mission--missions-spéciales) · [6. Enquête](#6-enq--enquête-et-justice) · [7. Maison](#7-maison--lappart-et-la-famille) · [8. Vie perso](#8-vie--vie-perso-vices-et-loisirs) · [9. Quartier](#9-quart--le-quartier) · [10. Personnages](#10-perso--les-personnages) · [11. Économie](#11-eco--économie-et-progression) · [12. Fins](#12-fin--fins-et-rejouabilité) · [13. Bonus](#13-bonus--modes-et-finitions) · [14. Boîte à idées](#14-boîte-à-idées)

---

## 1. Identité du jeu

| | |
|---|---|
| **Titre provisoire** | Douane du Vieux-Port |
| **Genre** | Jeu de gestion et d'enquête narratif : contrôles à la douane le jour, vie de famille le soir |
| **Support** | Page web (HTML/CSS/JS), ordinateur et téléphone, sans installation |
| **Style** | BD marseillaise dessinée en code (SVG) : contours noirs, aplats, ombres franches |
| **Ton** | Drôle, coloré, plein d'accent, avec de vrais dilemmes moraux |
| **Durée d'une partie** | ~15 jours de jeu (mode sans fin en plus) |

**Le pitch.** Tu es douanier·ère au port de Marseille. Le jour, tu contrôles les voyageurs des ferries,
fouilles les bagages et traques les trafiquants des Calanques à Noailles. Le soir, tu rentres dans ton
appart du Panier où t'attendent les factures, la famille… et ton frère et ses combines.
Rester honnête et galérer, ou arrondir les fins de mois et risquer les Baumettes ?

**Les règles de contenu (à respecter partout)**
- Vrais lieux et vrais clubs de Marseille. Réseaux, gangs, personnages, journaux et marques : **inventés**. Aucune vraie personne.
- La contrebande d'un voyageur **ne dépend jamais de son origine** : tout le monde peut être honnête ou trafiquant.
- La drogue est un objet saisi ou consommé avec des effets de jeu, **sans aucun détail réaliste**.
- La double vie se passe **hors écran** (écran noir).
- Chaque vice a un **coût visible** (famille, boulot, santé) : rien n'est montré comme une solution.
- Les règles douanières sont **simplifiées et inspirées du réel**, sans prétendre être exactes.

---

## 2. La boucle de jeu

```
   MATIN / JOURNÉE (port)           SOIR (appart, quartier)           NUIT
   contrôles, fouilles,      →      famille, factures,         →      événements, enquête,
   missions spéciales               activités, choix du journal        sauvegarde
          ↓                                   ↓
   argent · fatigue ·                moral · repos · dépenses ·
   soupçon · indices                 confiance de la famille
```

- **Le travail** rapporte de l'argent, mais fatigue et pose des choix moraux.
- **La maison** coûte de l'argent et du temps, et redonne du moral.
- **Le moral** rend plus efficace au travail (plus de temps, moins d'erreurs).
- **Les pots-de-vin** rapportent beaucoup, mais font monter le soupçon, jusqu'à la prison.

---

## 3. PORT — Le travail au terminal

Terminal ferry de la Joliette. Bateaux d'**Ajaccio, Bastia, Porto-Vecchio, Alger, Tunis, Gênes** et **paquebots de croisière**.

### Le contrôle d'un voyageur
- **PORT-01 Les papiers** · *Phase 1* — Carte d'identité ou passeport, billet de ferry, carte grise, déclaration.
  Pièges : document périmé, photo différente, nom mal écrit, mauvais bateau, voiture au nom d'un autre, faux tampon.
- **PORT-02 La loupe** · *Phase 1* — Grossit les détails : date, filigrane, encre qui bave.
- **PORT-03 La fouille de la valise** · *Phase 1* — Ouvrir la valise, le coffre ou le cabas et sortir les objets un par un.
  Doubles fonds, objets à ouvrir (pot de tapenade, ballon, chaussette).
- **PORT-04 Les objets** · *Phase 1* —
  **Illégal :** trop de cartouches de cigarettes, faux maillots, faux sacs, oursins hors saison, mérou, corail rouge,
  plus de 10 000 € non déclarés, animaux protégés, drogue, faux billets, fumigènes.
  **Louche mais légal :** saucisson corse, savon de Marseille, navettes, panisses, pastis raisonnable, poutargue avec facture.
- **PORT-05 L'interrogatoire** · *Phase 1* — « Quelque chose à déclarer ? », « Motif du voyage ? », « C'est à qui ? ».
  Les menteurs se contredisent, transpirent, détournent le regard.
- **PORT-06 La décision** · *Phase 1* — Accepter · Taxer · Arrêter (garde à vue). Tampons qui claquent.
- **PORT-07 La règle du jour** · *Phase 1* — Un post-it change les règles chaque jour (« Oursins interdits », « Les Corses doivent montrer leur billet retour »…).
- **PORT-08 L'avis de recherche** · *Phase 1* — Un suspect recherché (« Chapeau rouge ») avec une prime.
- **PORT-09 Le scanner** · *Phase 2* — Rayons X de la valise : formes suspectes à travers les couches.
- **PORT-10 Fanny la chienne renifleuse** · *Phase 3* — Amélioration : elle aboie près des cachettes.

### La vie du port
- **PORT-11 Les événements du jour** · *Phase 3* — 🌬️ Mistral (les papiers s'envolent), ⚽ soir de match,
  🚢 jour de croisière, 🐦 mouettes voleuses, ☀️ canicule (fatigue plus rapide), ⚡ coupure du scanner.
- **PORT-12 Les collègues** · *Phase 3* — Le ripou (enveloppes, peut te piéger), le bleu à former,
  la cheffe syndicale (grèves et blocages des dockers), pots de départ, promotions.
- **PORT-13 Les VIP intouchables** · *Phase 3* — Neveu du maire, footballeur star, diplomate (immunité), élu.
  On te demande de fermer les yeux : carrière contre réputation.
- **PORT-14 Le faussaire** · *Phase 4* — Méchant récurrent : ses faux papiers s'améliorent chaque semaine,
  tes outils aussi (lampe UV, micro-impression). Le démasquer est un arc de l'histoire.
- **PORT-15 Le garage de fouille** · *Phase 5* — Démonter une voiture suspecte : portières, roue de secours, réservoir,
  tableau de bord, double fond. Chaque pièce prend du temps ; remonter la voiture d'un innocent aussi.

---

## 4. PRISON — Garde à vue et détention

- **PRISON-01 Les cellules du terminal** · *Phase 2* — 3 places. Pleines : relâcher quelqu'un ou transférer aux Baumettes (temps perdu).
- **PRISON-02 Les tuyaux des détenus** · *Phase 2* — Ils supplient, menacent ou balancent des infos (« Relâche-moi et je te dis où Dédé cache ses oursins »).
- **PRISON-03 L'interrogatoire prolongé** · *Phase 4* — Récupérer des indices pour le mur d'enquête.
- **PRISON-04 Le joueur aux Baumettes** · *Phase 7* — Si l'inspection te coince : mini-partie en détention,
  tu croises des gens que tu as arrêtés, tu te fais des alliés, tu prouves le piège ou tu purges ta peine.
- **PRISON-05 Le Château d'If** · *Phase 7* — Prison secrète des gros caïds (les interroger débloque les grandes pistes).
  Si tu y es enfermé·e : **évasion façon Monte-Cristo** (creuser, le détenu voisin, nager jusqu'au Frioul).
- **PRISON-06 Les drones des Baumettes** · *Phase 5* — Mini-jeu d'action : abattre les drones et intercepter
  les colis (téléphones, drogue, armes blanches). Certains colis contiennent des indices.

---

## 5. MISSION — Missions spéciales

- **MISSION-01 Le port de Fos** · *Phase 5* — Scanner géant de conteneurs : choisir où ouvrir.
  Drogue dans les bananes, millions de cigarettes contrefaites, faux parfums. Grosses primes, vengeance du réseau.
- **MISSION-02 Les go-fast des Calanques** · *Phase 5* — De nuit en vedette, projecteur, entre Sormiou et Morgiou : intercepter les zodiacs.
- **MISSION-03 Le marché noir de Noailles et Belsunce** · *Phase 5* — En civil : repérer les vendeurs à la sauvette, les suivre jusqu'à l'entrepôt.
- **MISSION-04 Le jour de match au Vélodrome** · *Phase 5* — Fumigènes, faux billets, revente au noir, supporters adverses.
- **MISSION-05 Le braconnage marin** · *Phase 5* — Au petit matin au quai des pêcheurs : oursins hors saison, mérou, corail rouge.
- **MISSION-06 Le flashback French Connection** · *Phase 5* — Marseille des années 70 en sépia : démanteler un labo d'héroïne
  (inspiré de l'histoire de la ville, personnages inventés). Débloqué par de vieilles archives.
- **MISSION-07 Les moments « 60 secondes chrono »** · *Phase 4 à 7* — Scènes d'urgence en vue de dessus :
  🚨 **Perquisition** (planquer liasses et téléphone secret dans l'appart : frigo, tapenade, cadre de la Bonne Mère…) · *Phase 4*
  📦 **Descente au hangar** (saisir un max avant le retour des trafiquants) · *Phase 5*
  🌬️ **Coup de mistral sur le quai** (rattraper les preuves) · *Phase 5*
  🏃 **La cavale** (faire son sac, choisir qui on emmène, puis survivre dans un cabanon des Calanques) · *Phase 7*

---

## 6. ENQ — Enquête et justice

- **ENQ-01 Le mur d'enquête** · *Phase 4* — Tableau en liège dans l'appart, photos, tickets, fil rouge.
  Relier les indices (fouilles, détenus, drones, indics, missions). Chaque bonne connexion débloque une piste.
- **ENQ-02 La Bande de la Bonne Mère** · *Phase 4* — Le réseau fictif qui tient le port. Son chef, ses membres,
  ses cachettes et ses bateaux **changent à chaque partie**. Le démanteler mène à la fin secrète.
- **ENQ-03 Les indics** · *Phase 4* — Recruter (patron du bar, docker, détenu relâché), payer, protéger. Grillés : ils disparaissent ou se retournent.
- **ENQ-04 Les messages codés** · *Phase 4* — Décoder les SMS des trafiquants (« les oursins sont frais » = la cargaison arrive). Le code change à chaque partie.
- **ENQ-05 Le procès** · *Phase 4* — Témoigner, présenter les preuves. Une preuve mal récoltée = vice de procédure, le trafiquant revient plus fort.
- **ENQ-06 La guerre douane-police** · *Phase 4* — La police judiciaire veut tes affaires et le mérite : alliance ou rivalité.
- **ENQ-07 Les rumeurs du quartier** · *Phase 3* — Au bar, les rumeurs (vraies ou fausses) changent selon tes actes.

---

## 7. MAISON — L'appart et la famille

- **MAISON-01 L'appart du Panier** · *Phase 2* — La fenêtre sur les toits change avec l'heure et la météo.
- **MAISON-02 Les factures** · *Phase 2* — Loyer, électricité, courses. S'il manque de l'argent, la tentation monte.
- **MAISON-03 La famille et ses jauges** · *Phase 2* — Chaque membre : 🍽️ faim, ❤️ santé, 🙂 moral, 🤝 confiance en toi.
- **MAISON-04 Le journal du soir** · *Phase 2* — Une page par soir avec des choix (« Ta fille veut aller à une soirée »,
  « Le frigo est vide », « Une enveloppe sous la porte »). Conséquences immédiates ou quelques jours plus tard.
- **MAISON-05 Les activités du soir** · *Phase 2* — 🍕 Pizza avec les collègues (infos) · 🏖️ Baignade aux Catalans (moral) ·
  ⚽ Match au Vélodrome (cher, moral max) · 🎲 Cartes au bar (gagner/perdre, rencontres louches) · 🛋️ Dormir (énergie).
- **MAISON-06 Le frigo et les courses** · *Phase 6* — Nourrir toute la famille, sinon les jauges baissent.
- **MAISON-07 Les objets qui cassent** · *Phase 6* — Chauffe-eau, clim, télé (indispensable les soirs de match), mobylette.
- **MAISON-08 Les améliorations** · *Phase 6* — Clim, écran géant, aquarium, coffre-fort caché, caméra, terrasse.
- **MAISON-09 Déménager** · *Phase 6* — Du T2 du Panier au T4 vue mer… ou au studio miteux.
- **MAISON-10 Le dimanche bouillabaisse** · *Phase 6* — Mini-jeu de cuisine en famille (poissons, ordre de cuisson, rouille).
- **MAISON-11 Le perroquet bavard** · *Phase 6* — Saisi, ramené à la maison, il répète tes secrets devant ta femme.

---

## 8. VIE — Vie perso, vices et loisirs

- **VIE-01 Le téléphone** · *Phase 6* — SMS de la famille, de ta liaison, de ton frère, de Dédé, de Castagne, du groupe du quartier.
  Risque du mauvais destinataire. Un 2ᵉ téléphone secret, très dangereux en perquisition.
- **VIE-02 La double vie** · *Phase 6* — Liaison secrète (hors écran). **Alibis à tenir** : le jeu retient ce que tu as dit.
  Indices à effacer (messages, ticket de resto, parfum). Jauge de soupçon du couple. Chantage avec des photos.
  Conséquences : réconciliation, séparation, divorce, garde des enfants, nouvelle vie.
- **VIE-03 Le pastis** · *Phase 6* — Moral en hausse, réflexes en baisse le lendemain.
- **VIE-04 La drogue** · *Phase 6* — Consommer une partie des saisies : énergie puis descente, hallucinations
  (les mouettes parlent, la Bonne Mère danse, les valises rappent), jauge de dépendance, contrôles surprises, désintox.
- **VIE-05 Les jeux d'argent** · *Phase 6* — Paris sur les matchs, poker clandestin au bar, PMU.
- **VIE-06 La cigarette** · *Phase 6* — Les cartouches saisies sont si tentantes…
- **VIE-07 Les mini-jeux** · *Phase 6* — Pétanque (avec paris), karaoké au bar (rythme), boxe (plus fort·e aux interpellations), footing sur la Corniche.
- **VIE-08 Les petits boulots** · *Phase 6* — Chauffeur VTC, vente de panisses sur la plage, videur de boîte.
- **VIE-09 Les grandes occasions** · *Phase 6* — Anniversaire, mariage à la Bonne Mère, naissance, communion.

---

## 9. QUART — Le quartier

- **QUART-01 La carte du quartier** · *Phase 3* — Le Panier, le Vieux-Port, Noailles, la Joliette : bar, boulangerie, PMU, salle de boxe, église, kebab, épicerie de nuit.
- **QUART-02 Les groupes et ta réputation** · *Phase 3* — Commerçants, pêcheurs, mamies, jeunes, collègues, le réseau.
- **QUART-03 Les voisins** · *Phase 3* — La voisine du dessus (plats et questions), le patron du bar (connaît Dédé), le jeune qui demande de fermer les yeux sur un colis.
- **QUART-04 Les services rendus** · *Phase 3* — Réparer la mobylette du boulanger, aider une mamie, « oublier » un PV : infos, réductions, alibis.
- **QUART-05 Investir** · *Phase 6* — Racheter le bar, ouvrir une baraque à panisses, financer le club de foot des jeunes. Rapporte… et peut servir à blanchir.
- **QUART-06 Les événements de quartier** · *Phase 3* — Fête du Panier, match sur la place, barbecue sur les toits, pétanque, Chandeleur et navettes, coupure d'eau, grève des éboueurs.
- **QUART-07 Les tensions** · *Phase 4* — Si le réseau grandit, les commerces ferment et la rue se vide. Ton travail change l'ambiance.
- **QUART-08 Les menaces du réseau** · *Phase 4* — Voiture brûlée, lettres anonymes, ta fille suivie : protéger, déménager, demander une protection… ou céder.
- **QUART-09 Le journal et les réseaux** · *Phase 3* — La une quotidienne du *Canard du Vieux-Port* (journal inventé) et les vidéos virales de Kévin.

---

## 10. PERSO — Les personnages

Tous inventés. Les voyageurs ordinaires sont **générés** (voir FIN-08).

| Code | Personnage | Rôle |
|---|---|---|
| PERSO-01 | **Tonton Dédé** (André Roux) | Pêcheur-contrebandier, cachettes de plus en plus absurdes (oursins dans un ballon, cigarettes dans la tapenade). Pots-de-vin « plateau de fruits de mer ». |
| PERSO-02 | **Mamie Josette** | Rentre de Corse avec un cabas toujours plein : charcuterie ou contrebande ? |
| PERSO-03 | **Kévin l'influenceur** | Filme tout, faux sacs « offerts par des marques », vidéos virales. |
| PERSO-04 | **Commandant Castagne** | Ton chef, à la radio : « Oh fada, tu l'as laissé passer ?! Ça m'escagasse ! » |
| PERSO-05 | **Fanny** | Chienne malinoise renifleuse, aboie sur les oursins. |
| PERSO-06 | **Ton frère** | Pizzeria de façade, liasses dans des cartons de savon de Marseille. Le couvrir ou le dénoncer ? |
| PERSO-07 | **Ta femme ou ton mari** | Au choix. Son travail, ses envies, sa confiance. |
| PERSO-08 | **Ta fille** | École, baskets, fréquentations, rêves. Héroïne de la relève. |
| PERSO-09 | **Ton fils ado** | Traîne avec des gens louches : recadrer, boxe, ou fermer les yeux. |
| PERSO-10 | **Ta mère** | Malade, médicaments chers, toujours le bon conseil. |
| PERSO-11 | **Minou le chat** | Vole la nourriture, dort sur les preuves. |
| PERSO-12 | **Le ripou** | Collègue corrompu qui peut te piéger. |
| PERSO-13 | **Le bleu** | Jeune collègue à former. |
| PERSO-14 | **La cheffe syndicale** | Grèves, blocages, négociations. |
| PERSO-15 | **Le faussaire** | Méchant récurrent des faux papiers. |
| PERSO-16 | **La voisine du dessus** | Cuisine trop, pose trop de questions. |
| PERSO-17 | **Le patron du bar** | Connaît tout le monde. Indic potentiel. |
| PERSO-18 | **Le chef de la Bande** | Tiré au hasard à chaque partie. |

---

## 11. ECO — Économie et progression

- **ECO-01 Le salaire** · *Phase 1* — Prime par bonne décision, retenue par erreur, bilan en fin de journée.
- **ECO-02 Les jauges** · *Phase 2* — 💶 argent · 😴 fatigue · 🙂 moral · 👁️ soupçon · ⭐ réputation.
- **ECO-03 Les améliorations du poste** · *Phase 3* — Scanner de coffre, chienne renifleuse, ventilateur, machine à café (ralentit le temps), tampon automatique, lampe UV.
- **ECO-04 Les pots-de-vin** · *Phase 4* — Accepter ou refuser. Font monter le soupçon.
- **ECO-05 L'inspection** · *Phase 4* — Fouille surprise de ta guérite, puis de ton appart (perquisition 60 s).
- **ECO-06 Les enchères des saisies** · *Phase 9* — Racheter voitures, bateaux, montres… mais racheter ses propres saisies attire l'attention.

---

## 12. FIN — Fins et rejouabilité

### Les fins assemblées
- **FIN-01 Les 13 fils de l'histoire** · *Phase 8* — La fin est assemblée à partir de tes choix. Chaque fil a son dénouement :

| Fil | Dénouements |
|---|---|
| 💼 Carrière | Chef du port · Douanier·ère de base · Muté·e en Lozère · Viré·e · Démission · Reconverti·e en flic |
| ⛓️ Liberté | Libre · En cavale en Espagne · Aux Baumettes · Évadé·e du Château d'If |
| 💶 Argent | Ruiné·e · Endetté·e · Juste ce qu'il faut · À l'aise · Villa secrète à Cassis |
| 👨‍👩‍👧 Famille | Unie · Fâchée · Partie · Réconciliée |
| 🍕 Ton frère | Aux Baumettes · Rangé · Devenu caïd · En cavale · Témoin protégé |
| 🕸️ La Bande | Démantelée · Affaiblie · Intacte · Tu en es le chef · Remplacée |
| 🎣 Tonton Dédé | Arrêté · Pêcheur honnête · Roi de la contrebande · Ton associé · Retraité en Corse |
| 🏘️ Le quartier | Héros du Panier · « La balance » · Inconnu·e · Légende |
| ❤️ L'amour | En couple avec la voisine · Seul·e et heureux·se · Cœur brisé · Mariage à la Bonne Mère |
| 🐕 Fanny | Médaillée · Adoptée chez toi · Partie avec Dédé |
| 💔 Le couple | Plus amoureux · Réconciliés · Séparés · Divorce · Nouvelle vie |
| 🍾 Santé et vices | En forme · Accro au pastis · Sorti·e de désintox · Joueur·se ruiné·e · Champion·ne de pétanque |
| 🏪 Le commerce | Patron·ne du bar · Roi ou reine des panisses · Rien · Commerce de façade saisi |

  Plus de 100 millions de combinaisons (dont des centaines de milliers cohérentes).
- **FIN-02 La une du journal** · *Phase 8* — Gros titre généré du *Canard du Vieux-Port*.
- **FIN-03 Le titre unique** · *Phase 8* — « Le Fada Incorruptible du Vieux-Port », « Le Roi de l'Oursin Clandestin »…
- **FIN-04 Les statistiques de la partie** · *Phase 8* — Plus grosse saisie, oursins confisqués, pots-de-vin refusés, phrase culte.
- **FIN-05 « Que sont-ils devenus ? »** · *Phase 8* — Épilogue de chaque personnage, et « 10 ans plus tard ».

### Rejouer à l'infini
- **FIN-06 Le Livre des fins et les succès** · *Phase 8* — Collection des dénouements, titres, unes ; succès (« Zéro pot-de-vin », « 100 oursins saisis »…).
- **FIN-07 La relève** · *Phase 8* — Rejouer 20 ans plus tard avec ta fille ; le monde se souvient de ta partie.
- **FIN-08 La génération procédurale** · *Phase 1 →* — Voyageurs (visage, nom, âge, provenance, papiers, valise, histoire, mensonges) tirés au hasard.
- **FIN-09 La graine de partie** · *Phase 1* — Un code (`PASTIS-4821`) pour rejouer la même partie ou défier un pote.
- **FIN-10 Les événements aléatoires** · *Phase 3* — Mistral, canicule, grève, coupure, inspection, mère malade, voisin qui déménage…
- **FIN-11 Le mode Carrière sans fin** · *Phase 8* — Pas de limite de jours.

---

## 13. BONUS — Modes et finitions

- **BONUS-01 La création de personnage** · *Phase 9* — Homme ou femme, apparence, uniforme.
- **BONUS-02 La déco de la guérite** · *Phase 9* — Photos de famille, plantes, écharpe de foot, porte-bonheur.
- **BONUS-03 L'ambiance sonore** · *Phase 9* — *Radio Vieux-Port* (inventée : infos trafic, météo du mistral, dédicaces), voix avec l'accent, mouettes, cornes de ferry, tampons.
- **BONUS-04 Le mode contrebandier** · *Phase 9* — Jouer le trafiquant : préparer la valise, choisir les cachettes, répéter son mensonge, passer devant un douanier géré par le jeu.

---

## 14. Boîte à idées

*(Nouvelles idées en attente de rangement.)*

-
