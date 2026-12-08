# Mes Comptes

Appli personnelle de budget, installable sur le téléphone (PWA). **Tout reste sur le téléphone** : aucun serveur, aucun compte, aucune donnée envoyée.

![Maquette](docs/maquette.png)

## Ce que fait la V1

- **Import de relevés** : PDF La Banque Postale, CSV (toutes banques : séparateur, colonnes et format de date détectés, correspondance mémorisée), OFX.
- **Anti-doublons** : réimporter un relevé, ou des relevés qui se chevauchent, n'ajoute que les nouvelles opérations (même entre PDF et CSV).
- **Libellés nettoyés** : `ACHAT CB UBER *EATS HEL 13.10.26` → `Uber Eats`.
- **Catégorisation automatique** (règles par mot-clé) + **apprentissage** quand tu corriges + écran **À classer**.
- **Saisie rapide** (bouton +), carte ou espèces, **rapprochement automatique** quand l'opération arrive dans un relevé.
- **Accueil** : solde actuel, dépensé / reçu du mois, catégories, dernières opérations.
- **Sauvegarde / restauration** en fichier JSON. Mode clair / sombre. Fonctionne hors ligne.
- Ajout par lien : `…/#/add?montant=12.5&libelle=Boulangerie` (options : `categorie=courses`, `type=revenu`, `especes=1`).

## Développement

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # tests de l'import et de la catégorisation
npm run build      # version de production dans dist/
```

Organisation du code :

| Dossier | Rôle |
|---|---|
| `src/core/` | Logique pure, testée : lecture CSV/OFX/PDF, nettoyage des libellés, empreintes anti-doublons, règles, statistiques. Montants en **centimes**. |
| `src/db/` | Base locale (IndexedDB via Dexie) : import, actions, sauvegarde. |
| `src/ui/` | Écrans et composants React. |
| `tests/` | Tests Vitest. |
| `public/exemple/releve-exemple.csv` | Relevé d'exemple (fausses données), régénérable avec `npm run sample`. |

## Déploiement (GitHub Pages)

Le fichier `.github/workflows/deploy.yml` construit et publie l'appli à chaque `push` sur `main`, après avoir lancé les tests.
Dans le dépôt GitHub : **Settings → Pages → Source : GitHub Actions** (une seule fois).
