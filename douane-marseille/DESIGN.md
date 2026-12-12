# ⚓ Douane du Vieux-Port — Document de conception

> Jeu web (HTML / CSS / JavaScript), jouable sur ordinateur et téléphone.
> Ce document regroupe toutes les idées du jeu. On le met à jour à chaque nouvelle idée.

---

## 1. Le pitch

Tu es douanier·ère au port de Marseille. Le jour, tu contrôles les voyageurs des ferries,
fouilles les bagages, scannes les conteneurs et traques les trafiquants des Calanques
à Noailles. Le soir, tu rentres dans ton petit appart du Panier où t'attendent les
factures, la famille… et ton frère et ses combines.

Rester honnête et galérer pour payer le loyer, ou arrondir les fins de mois et risquer
les Baumettes ? À toi de choisir.

**Ton :** coloré, plein d'humour et d'accent marseillais, mais avec de vrais dilemmes.

**Règle pour les références :** vrais lieux et vrais clubs de Marseille, mais réseaux,
gangs et personnages **inventés** : aucun vrai criminel ni vraie personne.
La drogue reste ce que tu saisis dans le jeu, sans détails réalistes.
Les règles douanières (plafonds de cigarettes, saisons des oursins…) sont simplifiées
et inspirées du réel, sans être exactes.

---

## 2. La boucle de jeu

```
JOUR (au travail)            SOIR (à la maison)             NUIT
Contrôles, fouilles,   →     Factures, famille,       →     Événements, enquête,
missions spéciales           activités, voisins             sauvegarde
      ↓                            ↓
  argent, fatigue,             moral, repos,
  soupçon, indices             dépenses, dilemmes
```

- **Le travail** apporte de l'argent, mais aussi de la fatigue et des choix moraux.
- **La maison** coûte de l'argent et du repos, et apporte du moral.
- **Le moral** rend plus efficace au travail.
- **Les pots-de-vin** rapportent beaucoup, mais font monter le soupçon, avec la prison comme risque.

Une partie dure environ **15 jours**.

---

## 3. Le travail : le terminal ferry

Les bateaux arrivent d'**Ajaccio, Bastia, Alger, Tunis, Gênes**, plus des **paquebots de croisière**.
Vue depuis la guérite : le port, les ferries, les grues et la Bonne Mère au loin.

### 3.1 Les papiers
- Carte d'identité ou passeport, billet de ferry, carte grise, déclaration de douane.
- Pièges : document expiré, photo différente, nom mal orthographié, billet pour le mauvais bateau,
  voiture qui n'est pas au nom du conducteur, tampon faux.
- Une loupe révèle les détails (filigrane, encre qui bave).

### 3.2 La fouille (le cœur du jeu)
- Ouvrir la valise, le coffre ou le cabas, puis sortir les objets un par un.
- Un scanner à rayons X, des doubles fonds, des objets à ouvrir ou à couper.
- **Illégal :** trop de cartouches de cigarettes, faux maillots de l'OM, faux sacs de luxe,
  oursins hors saison, mérou, corail rouge, plus de 10 000 € en liquide non déclarés,
  animaux protégés (tortues, perroquets), drogue, faux billets, fumigènes.
- **Louche mais légal :** saucisson corse, savon de Marseille, navettes, panisses, pastis
  en quantité raisonnable, œufs de poutargue avec facture.

### 3.3 L'interrogatoire
- « Vous avez quelque chose à déclarer ? », « C'est à qui, ça ? », « Motif du voyage ? »
- Les menteurs se trahissent : contradictions, nervosité, mauvaise foi.

### 3.4 La décision
✅ Laisser passer · 📝 Faire payer une taxe · 🚨 Saisir et placer en garde à vue

### 3.5 Les événements du jour
- **🌬️ Mistral** : les papiers s'envolent, il faut les rattraper.
- **⚽ Soir de match** : supporters, faux maillots, fumigènes, chants (voir §6.6).
- **🚢 Jour de croisière** : touristes perdus, papiers dans tous les sens.
- **🐦 Les mouettes** volent des objets sur le bureau.
- **☀️ Canicule** : la fatigue monte plus vite.

---

## 4. La garde à vue et la prison

### 4.1 La cellule du terminal
- **3 places** seulement. Quand c'est plein : relâcher quelqu'un ou transférer aux Baumettes (ça prend du temps).
- Les détenus parlent pendant que tu travailles : supplications, menaces, **tuyaux**
  (« Relâche-moi et je te dis où Dédé cache ses oursins demain »).
- Les interrogatoires prolongés permettent de récupérer des indices pour le mur d'enquête.

### 4.2 Le joueur peut finir en prison
- Une jauge de **soupçon** monte avec les pots-de-vin et les erreurs suspectes.
- L'**inspection** peut fouiller ta guérite par surprise.
- Si tu es pris : mini-partie en détention aux **Baumettes**. Tu y croises des gens que tu as arrêtés,
  tu te fais des alliés, tu prouves qu'on t'a piégé ou tu purges ta peine.

### 4.3 🏰 Le Château d'If, prison secrète
- Les plus gros trafiquants y sont enfermés et transférés en bateau.
- Interroger les caïds au Château d'If débloque les grandes pistes de l'enquête.
- Si le joueur y est enfermé : **évasion façon Monte-Cristo** (creuser, échanger avec le
  détenu voisin, s'échapper à la nage jusqu'au Frioul).

### 4.4 🚁 Les drones au-dessus des Baumettes
- Mini-jeu d'action : abattre les drones et intercepter les colis lancés par-dessus les murs
  (téléphones, drogue, armes blanches) avant qu'ils n'atteignent la cour.
- Les colis récupérés contiennent parfois des indices (un numéro, un nom de bateau).

---

## 5. La vie hors du boulot

### 5.1 L'appart du Panier
- Une vue depuis la fenêtre qui change selon l'heure et la météo.
- **💸 Factures** : loyer, électricité, courses.
- **😴 Fatigue** et **🙂 moral** : ils influencent l'efficacité au travail le lendemain.

### 5.2 La famille
- **Ta fille** veut des baskets pour la rentrée.
- **Ta mère** est malade et ses médicaments coûtent cher.
- **Ton frère** a des « plans » (voir §6.10).

### 5.3 Les activités du soir
| Activité | Effet |
|---|---|
| 🍕 Pizza au feu de bois avec les collègues | Amitié, infos sur le boulot |
| 🏖️ Baignade aux Catalans | Moral en hausse |
| ⚽ Match au Vélodrome | Cher, moral au maximum |
| 🎲 Cartes au bar du coin | Gagner ou perdre de l'argent, croiser des gens louches |
| 🛋️ Dormir | Récupérer de l'énergie |

### 5.4 Les voisins
- **La voisine du dessus** cuisine trop, t'apporte des plats et pose trop de questions.
- **Le patron du bar** connaît tout le monde, y compris Tonton Dédé.
- **Un jeune du quartier** te demande de fermer les yeux sur un colis de son cousin.

### 5.5 🕵️ Le mur d'enquête
- Un tableau en liège dans l'appart, avec photos, tickets, numéros et un **fil rouge**.
- Tu relies les indices récoltés (fouilles, détenus, drones, missions) pour remonter un
  **réseau fictif** qui contrôle le port : *la Bande de la Bonne Mère*.
- Chaque connexion juste débloque une mission ou un suspect. Le démantèlement complet mène à la fin secrète.

---

## 6. Les missions et lieux spéciaux

### 6.1 🚢 Le port de Fos et les conteneurs
- Un **scanner géant** : tu analyses l'image radio d'un conteneur et tu choisis où ouvrir.
- Cocaïne dans des cargaisons de bananes, millions de cigarettes contrefaites, palettes de faux parfums.
- Ce sont les **gros coups** : grosses primes, mais une erreur coûte cher (et le réseau se venge).

### 6.2 🌊 Les go-fast dans les Calanques
- Des missions de nuit en vedette, projecteur allumé, entre Sormiou et Morgiou.
- Intercepter les zodiacs avant qu'ils ne déchargent leurs colis dans les criques.

### 6.3 🛍️ Le marché noir de Noailles et de Belsunce
- Des missions **en civil** : repérer les vendeurs à la sauvette (cigarettes, faux maillots de l'OM, faux sacs).
- Suivre le vendeur jusqu'à l'entrepôt et remonter jusqu'au fournisseur.

### 6.4 🏰 Le Château d'If
Voir §4.3.

### 6.5 🚁 Les drones des Baumettes
Voir §4.4.

### 6.6 ⚽ Le jour de match au Vélodrome
- Contrôles autour du stade et au terminal pour les supporters qui rentrent de déplacement.
- Fumigènes cachés dans les sacs, faux billets, revente au noir, supporters adverses à séparer.

### 6.7 🐟 Le braconnage marin
- Oursins hors saison, **mérou** (espèce protégée), **corail rouge** arraché, poissons des Calanques
  vendus sous le manteau au quai des pêcheurs du Vieux-Port.
- Inspections du quai des pêcheurs au petit matin.

### 6.8 🎞️ Le flashback French Connection
- Une mission spéciale dans le **Marseille des années 70**, avec une image sépia et une ambiance rétro.
- Démanteler un labo d'héroïne, inspiré de la vraie histoire de la ville (personnages inventés).
- Débloquée en trouvant de vieilles archives au fond du port.

### 6.9 Les personnages récurrents
- **Tonton Dédé**, pêcheur-contrebandier, revient avec des cachettes de plus en plus absurdes
  (oursins dans un ballon de foot, cigarettes dans des pots de tapenade).
- **Mamie Josette** rentre de Corse avec un cabas toujours plein : charcuterie ou contrebande ?
- **Kévin l'influenceur** filme tout en direct et transporte des faux sacs « offerts par des marques ».
- **Le Commandant Castagne**, ton chef à la radio : « Oh fada, tu l'as laissé passer ?! Ça m'escagasse ! »
- **Fanny**, la chienne renifleuse (une malinoise), aboie sur les oursins.

### 6.10 💰 Le blanchiment et ton frère
- Ton frère cache des liasses dans des cartons de **savon de Marseille** et gère une **pizzeria de façade**.
- Il te demande de l'aide : fermer les yeux, transporter un carton, mentir à l'inspection.
- **Le dilemme :** le couvrir (argent, famille, soupçon) ou le dénoncer (carrière, mais famille brisée).

---

## 7. La progression

- **Salaire** : une prime par bonne décision et une retenue par erreur.
- **Améliorations** : scanner de coffre, chien renifleur, ventilateur, machine à café (ralentit le temps),
  tampon automatique, lampe UV pour les faux billets.
- **Jauges** : 💶 argent · 😴 fatigue · 🙂 moral · 👁️ soupçon · ⭐ réputation.
- **Pots-de-vin** : « un petit plateau de fruits de mer » de Dédé pour fermer les yeux. Accepter ou refuser.

---

## 8. Les fins : un nombre quasi infini

Il n'y a pas « 6 fins » écrites à l'avance. **La fin est assemblée** à partir de ce que tu as fait
pendant toute la partie, comme un puzzle. Chaque partie raconte une histoire différente.

### 8.1 Les 13 fils de l'histoire
À la fin, chaque fil tombe sur un dénouement selon tes choix :

| Fil | Dénouements possibles |
|---|---|
| 💼 **Carrière** | Chef du port · Douanier·ère de base · Muté·e en Lozère · Viré·e · Démission · Reconverti·e en flic |
| ⛓️ **Liberté** | Libre · En cavale en Espagne · Aux Baumettes · Évadé·e du Château d'If |
| 💶 **Argent** | Ruiné·e · Endetté·e · Juste ce qu'il faut · À l'aise · Villa secrète à Cassis |
| 👨‍👩‍👧 **Famille** | Unie · Fâchée · Partie · Réconciliée |
| 🍕 **Ton frère** | Aux Baumettes · Rangé (vraie pizzeria) · Devenu caïd · En cavale · Témoin protégé |
| 🕸️ **La Bande de la Bonne Mère** | Démantelée · Affaiblie · Intacte · Tu en es le chef · Remplacée par un autre réseau |
| 🎣 **Tonton Dédé** | Arrêté · Pêcheur honnête · Roi de la contrebande · Ton associé · Retraité en Corse |
| 🏘️ **Le quartier** | Héros du Panier · « La balance » · Inconnu·e · Légende |
| ❤️ **L'amour** | En couple avec la voisine · Seul·e et heureux·se · Cœur brisé · Mariage à la Bonne Mère |
| 🐕 **Fanny la chienne** | Médaillée · Adoptée chez toi · Partie avec Dédé |
| 💔 **Le couple** | Plus amoureux qu'avant · Réconciliés · Séparés · Divorce et garde partagée · Nouvelle vie avec ton amant·e |
| 🍾 **La santé et les vices** | En pleine forme · Accro au pastis · Sorti·e de désintox · Joueur·se ruiné·e · Champion·ne de pétanque |
| 🏘️ **Le commerce** | Patron·ne du bar · Roi ou reine des panisses · Rien du tout · Commerce de façade saisi |

Cela fait **plus de 100 millions de combinaisons**. Certaines sont impossibles (on ne peut pas être
chef du port et aux Baumettes), mais il en reste des centaines de milliers.

### 8.2 Une fin qui raconte TA partie
- **La une du journal** : un faux quotidien inventé, *Le Canard du Vieux-Port*, avec un gros titre
  généré (« UN DOUANIER DU PANIER DÉMANTÈLE LA BANDE DE LA BONNE MÈRE » ou
  « SCANDALE AU PORT : LE DOUANIER AVAIT UNE VILLA À CASSIS »).
- **Les détails de ta partie** : ta plus grosse saisie, le nombre d'oursins confisqués, le pot-de-vin
  que tu as refusé, la phrase culte que tu as dite au Commandant Castagne.
- **« Que sont-ils devenus ? »** : un épilogue pour chaque personnage croisé (Mamie Josette, Kévin,
  les détenus, les voisins…).
- **Un titre unique** assemblé à partir de tes choix : *« Le Fada Incorruptible du Vieux-Port »*,
  *« La Reine des Calanques »*, *« Le Roi de l'Oursin Clandestin »*…
- **Un épilogue « 10 ans plus tard »**.

### 8.3 Le Livre des fins
- Un carnet qui collectionne les dénouements découverts pour chaque fil, ainsi que les titres et les unes de journal.
- Des **succès** : « Zéro pot-de-vin », « 100 oursins saisis », « Évadé·e sans se mouiller »…
- Il donne envie de rejouer pour compléter la collection.

### 8.4 La relève (rejouer à l'infini)
- Une fois la partie finie, tu peux continuer **20 ans plus tard en jouant ta fille** (ou un neveu)
  qui entre à son tour à la douane.
- Le monde garde la mémoire de ta partie : si tu étais corrompu·e, ta fille porte ta réputation ;
  si ton frère est devenu caïd, il est maintenant le grand méchant.
- Chaque génération ajoute une page à l'histoire de la famille. On peut jouer sans fin.

### 8.5 Le mode Carrière sans fin
- Pas de limite de 15 jours : les jours s'enchaînent avec des voyageurs, des réseaux et des
  événements toujours nouveaux, jusqu'à la retraite… ou aux Baumettes.

---

## 8 bis. Des parties qui ne se ressemblent jamais

- **Voyageurs générés** : visages assemblés (cheveux, yeux, lunettes, moustache, casquette de l'OM…),
  noms, provenances, papiers et cachettes tirés au hasard. Des milliers de voyageurs différents.
- **Les mensonges générés** : chaque voyageur a une histoire et un niveau de nervosité, avec des contradictions à repérer.
- **La Bande de la Bonne Mère change à chaque partie** : son chef, ses membres, ses cachettes
  et ses bateaux sont tirés au hasard. On ne peut pas apprendre la réponse par cœur.
- **Des événements aléatoires** : mistral, canicule, grève des dockers, coupure de courant au scanner,
  inspection surprise, la mère qui tombe malade, un voisin qui déménage…
- **Une graine de partie** : un code (par exemple `PASTIS-4821`) pour rejouer exactement la même partie
  ou défier un pote sur la même.
- **Les rumeurs du quartier** : au bar, les rumeurs changent selon ce que tu as fait (vraies ou fausses).

---

## 8 ter. Inspiré du genre « survie familiale » : la vie à gérer

Inspiration : les jeux de survie où l'on rafle ses affaires en temps limité, puis où l'on gère
sa famille jour après jour à travers un journal et des choix. Ici, à la sauce marseillaise.

### 8 ter.1 ⏱️ Les moments « 60 secondes chrono »
Des scènes d'urgence en vue de dessus, où tu cours dans un lieu en attrapant tout ce que tu peux :
- **🚨 Perquisition !** L'inspection monte l'escalier. Tu as 60 secondes pour planquer liasses,
  saisies détournées et téléphone secret dans l'appart (sous le lit, dans le frigo, dans le pot de tapenade,
  derrière le cadre de la Bonne Mère…). Chaque planque a ses chances d'être trouvée.
- **🏃 La cavale.** Le réseau ou la police arrive : 60 secondes pour faire ton sac (argent, papiers,
  photos de famille, le chat, la boîte à oursins…) et choisir qui tu emmènes. Ensuite, tu survis
  en planque dans un **cabanon des Calanques** : rations, eau, moral, sorties risquées pour le ravitaillement.
- **🌬️ Coup de mistral au port.** 60 secondes pour rattraper les preuves et les papiers qui s'envolent sur le quai.
- **📦 Descente au hangar.** 60 secondes pour saisir le maximum de marchandises avant que les trafiquants reviennent.

### 8 ter.2 📔 Le journal du soir
- Chaque soir, une page du journal raconte la journée avec des événements et des **choix** :
  « Ta fille veut aller à une soirée sur la plage », « Le frigo est vide », « La voisine a entendu des bruits »,
  « Quelqu'un a glissé une enveloppe sous la porte ».
- Les choix ont des effets immédiats et des conséquences qui reviennent plusieurs jours plus tard.

### 8 ter.3 🏠 La maison à gérer
- **Le frigo et les courses** : de quoi manger pour toute la famille. Sinon, les jauges baissent.
- **Les objets** qui cassent et se réparent : chauffe-eau, clim, télé (indispensable les soirs de match), mobylette.
- **Les améliorations** : clim, écran géant, aquarium, coffre-fort caché, caméra devant la porte, terrasse avec vue.
- **Déménager** : du petit appart du Panier au T4 avec vue sur la mer… ou au studio miteux si ça tourne mal.

### 8 ter.4 👨‍👩‍👧‍👦 La famille et ses jauges
Chaque membre a ses jauges (🍽️ faim, ❤️ santé, 🙂 moral, 🤝 confiance en toi) et son histoire :
- **Ta femme ou ton mari** (au choix au début de la partie) : son propre travail, ses envies, sa confiance.
- **Ta fille** : l'école, les baskets, ses fréquentations, ses rêves.
- **Ton fils ado** : traîne avec des gens louches au quartier. Tu le recadres, tu l'inscris à la boxe, ou tu fermes les yeux.
- **Ta mère** : malade, médicaments chers, mais elle a toujours le bon conseil.
- **Ton frère** : voir §6.10.
- **Minou, le chat** : vole la nourriture et dort sur les preuves.

### 8 ter.5 💔 La double vie (tromper sa femme ou son mari)
- Une **liaison secrète** possible avec un personnage croisé au port, au bar ou au quartier. Rien de montré : écran noir.
- **Les alibis à tenir** : le jeu retient ce que tu as raconté. Si tu dis que tu étais « de garde au port »
  et que ton collègue dit le contraire au barbecue, c'est la catastrophe.
- **Les indices à effacer** : messages sur le téléphone, ticket de resto à deux, parfum, rouge à lèvres.
- **La jauge de soupçon du couple** : disputes, sms suspects, interrogatoire à la maison (tu passes de l'autre côté du bureau).
- **Le piège** : un trafiquant a des photos et te fait chanter pour que tu laisses passer un conteneur.
- **Les conséquences** : réconciliation, séparation, divorce, garde des enfants, ou nouvelle vie avec ton amant·e.

### 8 ter.6 🍾 Les vices
- **🍸 Le pastis** : moral en hausse, mais réflexes en baisse le lendemain matin.
- **💊 La drogue** : consommer une partie des saisies. Effets du moment (énergie, moral), puis la
  descente. L'écran déraille pendant les hallucinations (les mouettes parlent, la Bonne Mère danse, les
  valises rappent en marseillais). Une jauge de **dépendance** monte.
  Contrôles surprises au boulot, argent qui file, famille qui s'inquiète. Désintox possible.
- **🎰 Les jeux** : paris sur les matchs de l'OM, poker clandestin au bar, PMU. Tu peux tout gagner ou tout perdre.
- **🚬 La cigarette** : les cartouches saisies sont si tentantes…
- **Rien n'est montré comme une solution** : chaque vice a un coût qui finit par se voir sur la famille, le boulot ou la santé.

### 8 ter.7 🏘️ Gérer le quartier
- **Une carte du quartier** : le Panier, le Vieux-Port, Noailles, la Joliette, avec le bar, la boulangerie,
  le PMU, la salle de boxe, l'église, le kebab, l'épicerie de nuit.
- **Les groupes du quartier** et ta réputation auprès de chacun : commerçants, pêcheurs, mamies,
  jeunes, collègues douaniers, et le réseau.
- **Les services rendus** : réparer la mobylette du boulanger, aider la mamie à monter ses courses,
  « oublier » un PV. Chaque service ouvre une porte (infos, réductions, alibis).
- **Investir** : racheter le bar, ouvrir une baraque à panisses, financer le club de foot des jeunes.
  Les commerces rapportent de l'argent… et parfois servent à blanchir.
- **Les événements de quartier** : fête du Panier, match diffusé sur la place, barbecue sur les toits,
  pétanque, procession de la Chandeleur avec les navettes, coupure d'eau, grève des éboueurs.
- **Les tensions** : quand le réseau prend trop de place, les commerçants ferment et le quartier se vide.
  Ton action au port change l'ambiance de la rue.

### 8 ter.8 📱 Le téléphone
- SMS de ta femme, de ta liaison, de ton frère, de Dédé, du Commandant Castagne et du groupe de quartier.
- **Le risque du mauvais destinataire** : envoyer « J'arrive mon cœur » au Commandant Castagne.
- Un deuxième téléphone secret, pratique mais très dangereux en cas de perquisition.

### 8 ter.9 🎉 Autres trucs fun
- **Petits boulots du soir** : chauffeur VTC, vente de panisses sur la plage, videur de boîte.
- **Le sport** : boxe (plus fort·e aux interpellations), footing sur la Corniche (moins de fatigue).
- **Les grandes occasions** : anniversaire, mariage à la Bonne Mère, naissance d'un bébé, communion.
- **Le karaoké au bar** : un mini-jeu de rythme.
- **La pétanque** : un mini-jeu d'adresse, où tu peux parier.

---

## 8 quater. Encore plus de contenu

### Au boulot
- **🔧 Le garage de fouille** : une voiture suspecte part au garage. Tu la démontes pièce par pièce
  (portières, roue de secours, réservoir, tableau de bord, double fond sous les sièges). Chaque pièce
  démontée prend du temps, et remonter la voiture d'un innocent aussi.
- **🖋️ Le faussaire** : un méchant récurrent qui fabrique les faux papiers. Chaque semaine, ses faux
  s'améliorent (bon filigrane, encre UV imitée), et toi tu débloques de nouveaux outils pour les repérer.
  Le démasquer est un arc de l'histoire.
- **👮 Les collègues** :
  - **le ripou**, qui touche des enveloppes et peut te piéger pour se couvrir ;
  - **le bleu**, à former : ses erreurs retombent sur toi, mais il peut devenir ton meilleur allié ;
  - **la cheffe syndicale**, avec les grèves et les blocages du port par les dockers ;
  - le pot de départ, les rivalités, les promotions.
- **🎩 Les VIP intouchables** : le neveu du maire, un footballeur star, un diplomate (immunité),
  un élu local. On te demande de « fermer les yeux ». Les contrôler peut coûter ta carrière, les laisser
  passer peut coûter ta réputation.

### Enquête et justice
- **🤫 Les indics** : recruter des informateurs (le patron du bar, un docker, un détenu relâché),
  les payer, les protéger. S'ils sont grillés, ils disparaissent ou se retournent contre toi.
- **📟 Les messages codés** : décoder les SMS des trafiquants (« les oursins sont frais » = la cargaison
  arrive, « la mamie est malade » = la police est là). Le code change d'une partie à l'autre.
- **⚖️ Le procès** : tes grosses affaires passent au tribunal. Tu témoignes et tu présentes les preuves.
  Une preuve mal récoltée (fouille sans motif, saisie mal notée) et le trafiquant est relâché pour vice
  de procédure. Il revient alors plus fort.
- **🚓 La guerre douane-police** : la police judiciaire veut récupérer tes affaires et le mérite.
  Partager tes infos (alliance, enquêtes communes) ou tout garder pour toi (rivalité, coups bas).

### Vie perso
- **🦜 Le perroquet bavard** : un perroquet saisi que tu ramènes chez toi. Il répète ce qu'il entend…
  y compris tes coups de téléphone secrets, devant ta femme, au pire moment.
- **🍲 Le dimanche bouillabaisse** : un mini-jeu de cuisine en famille (choisir les poissons au marché,
  l'ordre de cuisson, la rouille). Réussie, elle fait remonter le moral et la confiance de tout le monde.
- **🔥 Les menaces du réseau** : quand tu deviens gênant, ta voiture brûle, des lettres anonymes
  arrivent, quelqu'un suit ta fille. Tu protèges ta famille, tu déménages, tu demandes une protection…
  ou tu cèdes.
- **📰 Le journal et les réseaux** : chaque matin, la une du *Canard du Vieux-Port* réagit à tes actions.
  Les vidéos de Kévin l'influenceur deviennent virales et font monter ou plonger ta réputation.

### Bonus
- **🔨 Les enchères des saisies** : racheter pas cher les objets saisis (voiture de luxe, bateau,
  montres, scooters). Mais si tu achètes ce que tu as saisi toi-même, l'inspection se pose des questions.
- **🦹 Le mode contrebandier** : un mode inversé où tu joues le trafiquant. Tu prépares ta valise,
  tu choisis tes cachettes, tu répètes ton mensonge et tu passes devant un douanier contrôlé par le jeu.
- **🧑‍✈️ La création de personnage** : homme ou femme, apparence, uniforme ; décorer sa guérite
  (photos de famille, plantes, écharpe de foot, radio, porte-bonheur).
- **🎧 L'ambiance sonore** : une radio locale inventée (*Radio Vieux-Port*) avec infos trafic, météo du
  mistral et dédicaces ; des voix avec l'accent ; les mouettes, les cornes de ferry et les tampons qui claquent.

---

## 9. Le style : BD marseillaise

**Choix validé :** une bande dessinée soignée, dessinée en code (SVG) et non en images générées.
Ce style permet de générer des milliers de voyageurs différents, d'animer chaque élément et de garder le jeu léger.

- **Trait** : contours noirs nets, aplats de couleur, ombres franches d'un seul côté, trame de points dans le ciel.
- **Personnages** : expressifs et un peu caricaturés. Visages assemblés en pièces détachées
  (tête, peau, cheveux, barbe, lunettes, chapeau, humeur) à partir de la graine de partie.
- **Couleurs du jour** : bleu Méditerranée, blanc calcaire, ocre et orange soleil.
- **Ambiance de nuit (polar)** : bleu nuit, fenêtres et lampadaires orange, reflets sur l'eau.
- **Flashback années 70** : sépia.
- **Typographies** : Bangers (titres, interface, boutons), Patrick Hand (dialogues), Courier Prime (documents).
- **Décor** : le port, les ferries, les grues, la Bonne Mère rayée et sa statue dorée, le Château d'If, les pointus.
- **Dialogues** avec l'accent : *peuchère, fada, ça m'escagasse, tranquille, oh gari*.
- Tout se joue à la souris ou au doigt.

Les maquettes de référence (guérite le jour, la nuit, et voyageurs générés) servent de modèle.

---

## 10. Feuille de route

- [ ] **Étape 1** : une journée au terminal avec papiers, interrogatoire et décision
- [ ] **Étape 2** : la fouille des bagages et le scanner
- [ ] **Étape 3** : la garde à vue (3 cellules) et les tuyaux des détenus
- [ ] **Étape 4** : l'appart du Panier, les factures, la famille et les activités du soir
- [ ] **Étape 5** : les jauges (argent, fatigue, moral, soupçon) et la sauvegarde
- [ ] **Étape 6** : les personnages récurrents et les événements (mistral, match, croisière, mouettes)
- [ ] **Étape 7** : le mur d'enquête et la Bande de la Bonne Mère
- [ ] **Étape 8** : le port de Fos et le scanner de conteneurs
- [ ] **Étape 9** : le marché noir de Noailles et le braconnage marin
- [ ] **Étape 10** : les go-fast dans les Calanques et les drones des Baumettes
- [ ] **Étape 11** : la prison du joueur, le Château d'If et l'évasion
- [ ] **Étape 12** : ton frère et le blanchiment
- [ ] **Étape 13** : le flashback French Connection
- [ ] **Étape 14** : les fins assemblées (10 fils, une du journal, titres, épilogues)
- [ ] **Étape 15** : le Livre des fins et les succès
- [ ] **Étape 16** : la relève (jouer la génération suivante) et le mode Carrière sans fin
- [ ] **Étape 17** : le journal du soir et les jauges de chaque membre de la famille
- [ ] **Étape 18** : les moments « 60 secondes chrono » (perquisition, cavale, mistral, hangar)
- [ ] **Étape 19** : la carte du quartier, les groupes, les services et les investissements
- [ ] **Étape 20** : le téléphone, la double vie et les alibis
- [ ] **Étape 21** : les vices, les hallucinations et la désintox
- [ ] **Étape 22** : les mini-jeux (pétanque, karaoké, boxe, bouillabaisse) et les petits boulots
- [ ] **Étape 23** : le garage de fouille et le faussaire
- [ ] **Étape 24** : les collègues, les VIP et les grèves
- [ ] **Étape 25** : les indics, les messages codés et la guerre douane-police
- [ ] **Étape 26** : le procès et le vice de procédure
- [ ] **Étape 27** : les menaces du réseau, le perroquet, le journal et les réseaux
- [ ] **Étape 28** : les enchères des saisies
- [ ] **Étape 29** : la création de personnage et la déco de la guérite
- [ ] **Étape 30** : l'ambiance sonore et Radio Vieux-Port
- [ ] **Étape 31** : le mode contrebandier

---

## 11. Boîte à idées

*(Les nouvelles idées arrivent ici avant d'être rangées dans le document.)*
