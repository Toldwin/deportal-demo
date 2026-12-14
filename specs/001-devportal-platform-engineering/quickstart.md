# Quickstart — DevPortal Platform Engineering

## Prérequis

- Node.js 20+ (testé avec Node 24)
- npm 10+

## Lancement

```bash
npm install
npm run dev
```

Ouvrir l'URL affichée (par défaut `http://localhost:5173`).

## Build de production

```bash
npm run build
npm run preview
```

## Parcours de démonstration conseillé

### 1. Catalogue & provisionnement

1. Ouvrir `/projects`.
2. Cliquer sur **+ Nouveau Projet**.
3. Saisir `Facturation Cloud` → observer `facturation-cloud` et l'aperçu Git,
   namespaces, Vault et Grafana mis à jour en direct.
4. Choisir la squad, la criticité et la zone.
5. Cliquer sur **Provisionner le projet**, observer les quatre étapes, puis
   **Voir les composants**.

### 2. Création et sélection d'un composant

1. Sur `/components`, cliquer sur **+ Créer un composant**.
2. Choisir **Backend Spring Boot**, activer PostgreSQL et Kafka, valider.
3. Observer le statut **Initialisation CI...** puis son passage à `Running`.
4. Cliquer sur **Sélectionner ce composant** → choisir **Ouvrir le cockpit**.
5. Vérifier que l'entrée « Cockpit Composant » de la sidebar est déverrouillée.

### 3. Cockpit opérationnel

1. Sélectionner `api-encaissement` depuis `/components`.
2. Dans `/component-cockpit`, ouvrir `Dépôt Git`, `Pipeline CI/CD`, `Logs`,
   `Métriques APM` et `TechDocs / OpenAPI` (prévisualisations).
3. Filtrer les non-conformités sur **Bloquant**, générer une MR de correction.
4. Créer une MR de bump sur `CVE-2026-30911` : le bouton passe à l'état créé.

### 4. Statut de déploiement & environnements

1. Ouvrir « Environnements » (entrée n° 5) sans sélectionner de composant : la page
   est portée par le projet. La Section A affiche la matrice composants ×
   environnements avec l'alerte ImagePullBackOff d'`api-reconciliation` en REC.
2. Cliquer sur **Relancer le rollout** de cette cible : état de progression puis toast ;
   un état dégradé persistant est signalé sans être masqué.
3. Dans la Section B, copier une URL d'accès (toast), vérifier namespace, probes et
   chemin du secret Vault par composant × environnement.
4. Ouvrir les cellules Loki / Prometheus / runbook de la Section C (par composant).

### 5. GitOps

1. Ouvrir `/deployments` avec `paiement-core`.
2. Sélectionner `values-prod.yaml` dans l'arborescence, puis comparer les
   paramètres DEV/REC/PROD.
3. Basculer le chart de `v3.2.0` à `v3.1.0` et observer l'aperçu YAML.
4. Cliquer sur **Synchroniser** sur `api-encaissement` (OutOfSync) : l'état passe
   à `Progressing` puis `Synced`.
5. Cliquer sur **Promouvoir REC → PROD**, inspecter le diff YAML et créer la MR.

### 6. Scoring Projet

1. Ouvrir « Scoring Projet » (entrée n° 6) sans sélectionner de composant : la page est portée
   par le projet et affiche le radar chart des six axes notés de 1 à 5 avec l'indice global.
2. Parcourir les cartes d'axes : chaque preuve porte un badge « Portail » (cyan, dérivée du
   contexte) ou « MCP » (violet, exemple en attente de branchement).
3. Repérer les badges « MCP » : ce sont des exemples crédibles en attente de branchement, signalés
   par le footer « Information à définir via sources MCP » sous la carte concernée.
4. Changer de projet actif depuis la barre supérieure : radar, indice global et preuves se
   recalculent sans rechargement.

### 7. Journal des Changements

1. Ouvrir « Journal des Changements » (entrée n° 7) sans sélectionner de composant : la Section A
   liste les changements humains via l'IHM, la Section B les changements automatiques, triés du plus
   récent au plus ancien avec horodatage relatif puis absolu.
2. Cliquer sur **Synchroniser** un composant en `/deployments` : l'événement humain « Synchronisation
   ArgoCD déclenchée » apparaît en tête de Section A puis — à `Synced` (~2 s) — l'événement
   automatique « Synchronisation terminée » en tête de Section B.
3. Filtrer par projet : le compteur passe à « N / M événements affichés » et la liste des composants
   se restreint au projet ; le filtre composant affinerait croisé sur l'événement cible.

### 8. Verrouillage

1. Désélectionner le composant via le bouton X de la barre supérieure.
2. Observer le cadenas et le tooltip de la sidebar (Cockpit uniquement), puis l'état
   verrouillé de `/component-cockpit` ; `/environments`, `/scoring` et le journal des changements
   restent accessibles.
3. Revenir sur `/components` pour sélectionner un autre composant.

## Scénarios de vérification

| # | Vérification | Résultat attendu |
|---|---|---|
| 1 | Normalisation du nom | `Été 2026 !` → `ete-2026` |
| 2 | Aperçu live | Le chemin Git et le namespace changent à chaque frappe |
| 3 | Provisionnement | Timeline 4 étapes, nouveau projet actif, toast |
| 4 | Création composant | Carte ajoutée avec « Initialisation CI... » |
| 5 | Sélection | TopBar affiche le composant, Cockpit accessible |
| 6 | Désélection | Cockpit reverrouillé, tooltip visible |
| 7 | Rollout | Feedback puis toast ; alerte ImagePullBackOff conservée |
| 8 | CVE | Compteurs et tableau cohérents ; MR simulée idempotente |
| 9 | Chart | `v3.2.0` recommandé, YAML enrichi |
| 10 | Promotion | Modale diff, succès MR GitOps |
| 11 | Environnements | Matrice projet sans composant actif, alerte REC conservée, copie d'URL avec toast, probes/Vault dérivés |
| 12 | Scoring | Radar six axes 1–5 recalculé au changement de projet ; badges Portail/MCP et footers MCP présents |
| 13 | Journal | Événements humains/automates instrumentés (clic Synchroniser → Section A puis Section B) ; filtres projet/composant restitués par le compteur |

## Réinitialisation

Le state est en mémoire : un rechargement de page restaure les données mockées.
Le bouton **Réinitialiser la démo** dans le pied de la sidebar fait la même
chose sans recharger.

## Dépannage

- **Polices non chargées** : des piles de secours système sont utilisées ;
  l'interface reste lisible hors ligne.
- **Accès direct à `/component-cockpit`** : sans composant actif, un état verrouillé
  s'affiche avec un CTA vers `/components`. `/environments`, `/scoring` et `/activity` sont
  accessibles quelle que soit la sélection (portée projet ou journal global).
- **Port occupé** : lancer `npm run dev -- --port 5174`.
