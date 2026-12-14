# UI Contracts — DevPortal Platform Engineering

Contrats observables entre l'interface et le state en mémoire. Ils servent de
référence pour les tests manuels et de futures implémentations backend.

## 1. Contexte global

### `PortalContext`

```ts
interface PortalContextValue {
  projects: Project[]
  activeProject: Project
  activeProjectId: string
  activeComponent: Component | null
  activeComponentId: string | null
  toasts: ToastMessage[]
  events: ActivityEvent[]
  selectProject(projectId: string): void
  selectComponent(projectId: string, componentId: string): void
  clearActiveComponent(): void
  createProject(input: CreateProjectInput): Project
  createComponent(projectId: string, input: CreateComponentInput): Component
  pushToast(input: Omit<ToastMessage, 'id'>): void
  dismissToast(id: number): void
  restartRollout(projectId: string, componentId: string, env: EnvKey): void
  generateNcMr(projectId: string, componentId: string, ncId: string): void
  generateCveMr(projectId: string, componentId: string, cveId: string): void
  updateGitOpsStatus(projectId: string, componentId: string, status: GitOpsState): void
  resetDemo(): void
}
```

Invariants :
- `activeProject` est toujours défini (au moins un projet mocké).
- `activeComponent` est `null` ou appartient à `activeProject`.
- `selectProject` met `activeComponent = null` si le composant n'appartient pas
  au projet cible.
- `clearActiveComponent` rend immédiatement le Cockpit inaccessible ; la page
  Environnements, portée par le projet, reste accessible.
- Toute mutation du store enregistre un événement daté dans `events[]` (fonction interne
  `recordEvent`, origine `'humain' | 'automate'`, buffer plafonné à 200) ; le rechargement repart
  du seed de 14 événements (`createInitialActivityEvents`).

## 2. Navigation

| Route | Accès | Condition |
|---|---|---|
| `/projects` | libre | — |
| `/components` | libre | projet actif requis (sinon redirection) |
| `/component-cockpit` | protégé | `activeComponent !== null` |
| `/environments` | libre | projet actif requis |
| `/deployments` | libre | projet actif requis |
| `/scoring` | libre | projet actif requis (sinon état vide) |
| `/activity` | libre | journal global, filtres projet/composant |
| `/` | redirection | vers `/projects` |
| `*` | libre | page 404 avec retour au catalogue |

Le lien Cockpit de la sidebar est rendu non navigable (`aria-disabled="true"`,
`tabIndex={-1}`) et affiche un tooltip : « Sélectionnez d'abord un composant dans
l'onglet Composants ». Les entrées Environnements, Scoring Projet et Journal des Changements
restent toujours navigables.

## 3. Actions et feedback

| Action | Déclencheur | Effet state | Feedback |
|---|---|---|---|
| Activer un projet | Carte projet | `activeProjectId`, composant réinitialisé | Toast info |
| Créer un projet | Submit formulaire | Ajout en tête, sélection | Modale timeline 4 étapes + toast succès |
| Créer un composant | Submit modal | Ajout avec `initializing` | Toast + badge « Initialisation CI... », passage à `ready` après ~4 s |
| Sélectionner un composant | CTA carte | `activeComponentId` | Modale « Ouvrir le Cockpit ? » |
| Désélectionner | Top bar | `activeComponentId = null` | Toast info |
| Redémarrer rollout | Bannière d'alerte `/environments` (cible composant × env) | `podState = Progressing` puis retour | Spinner + toast succès/avertissement |
| Générer MR NC | Ligne NC | `actionState = mr-created` | Toast succès + badge MR ouverte |
| Créer MR CVE | Ligne CVE | `fixMrCreated = true` | Toast succès + bouton désactivé |
| Copier une URL d'accès | Bouton copie (Section B `/environments`) | Aucune mutation de state | Toast succès / erreur presse-papiers |
| Ouvrir un lien d'observabilité | Cellule Section C `/environments` | — | Toast info « Ouverture simulée » |
| Synchroniser | Matrice GitOps | `OutOfSync/Progressing → Synced` | Toast + spinner |
| Promouvoir | Bouton matrice | Aucune mutation de version | Modale diff → écran succès MR |

Toutes les actions sont idempotentes côté UI : un second clic sur une action
déjà exécutée ne recrée pas d'élément.

Les mutations du store alimentent le journal des changements (`events[]`) : origine humaine pour
les actions cliquées (provisionnement, création de composant, MR NC/CVE, rollout, synchronisation
déclenchée), automatique pour les suites asynchrones (fin d'initialisation CI ~4,8 s, `Synced`
après ~2 s).

## 4. Composants UI

### `Button`
- Variantes : `primary`, `secondary`, `ghost`, `danger`, `success`, `outline`.
- Tailles : `sm`, `md`, `lg`.
- États : `disabled`, `loading` (spinner intégré).
- Tout bouton icône-seul possède un `aria-label`.

### `Badge`
- Variantes : `cyan`, `indigo`, `emerald`, `amber`, `rose`, `slate`, `violet`.
- `mono` optionnel pour les identifiants techniques.
- Ne jamais utiliser la couleur seule : texte toujours présent.

### `Modal`
- Fermeture `Échap`, clic sur overlay, bouton X.
- `role="dialog"`, `aria-modal="true"`, titre lié via `aria-labelledby`.
- Scroll interne si contenu long ; focus initial sur le premier contrôle.

### `Toast`
- Empilement bas-droite, maximum visible 4.
- Auto-dismiss après 4,5 s, fermeture manuelle.
- Types : success (émeraude), info (cyan), warning (ambre), error (rose).

## 5. Page Projets — contrat de preview

Pour un formulaire `{ name, squad, criticality, hostingZone }` :

```text
repo       = gitlab.internal/<squad-slug>/<name>-infra
namespaces = ns-<name>-dev, ns-<name>-rec, ns-<name>-prod
vault      = vault/pfsv2/<name>/dev|rec|prod
grafana    = grafana.internal/d/pfsv2-<name>
```

La normalisation du nom supprime les accents, remplace les caractères non
alphanumériques par `-`, fusionne les tirets et limite à 48 caractères.

## 6. Page Composants — contrat de création

Entrée :

```ts
interface CreateComponentInput {
  name: string
  type: ComponentType
  owner: string
  options: {
    apiGateway: boolean
    postgresql: boolean
    kafka: boolean
    cicd: boolean
  }
}
```

Sortie : composant avec :
- `initStatus: 'initializing'`, `k8sStatus: 'Initializing'` ;
- version `v0.1.0` et environnements DEV/REC/PPRD/PROD en `Progressing` ;
- score de santé 100, aucune CVE, aucune non-conformité ;
- `gitops.syncStatus: 'Progressing'`.

## 7. Page Cockpit — contrat de données

Environnements affichés dans l'ordre `dev`, `rec`, `pprd`, `prod`. Les valeurs
`cpu` sont en millicores et `memory` en Mi. L'UI formate :
- CPU : `280m / 500m` (usage / limit) et `request` rappelé.
- RAM : `412 Mi / 1 Gi`.
- Ratio limit/request > 2 signalé en ambre.

Liens rapides et contenus de prévisualisation :
| Lien | Contenu |
|---|---|
| Dépôt Git | arborescence, dernier commit, branches |
| Pipeline CI/CD | build #412, étapes, logs |
| Logs | flux Loki horodaté |
| Métriques APM | latence p95, taux d'erreur, RPS |
| TechDocs / OpenAPI | endpoints et doc de gouvernance |

## 8. Page Déploiement — contrat GitOps

- Fichiers exposés : `Chart.yaml`, `values-common.yaml`, `values-dev.yaml`,
  `values-rec.yaml`, `values-prod.yaml`.
- Le fichier sélectionné détermine l'aperçu YAML et le titre du panneau.
- La version de chart modifie l'aperçu (`v3.2.0` ajoute les guards de sécurité).
- La comparaison porte sur : `replicas`, `image.tag`, `ingress.host`,
  `resources.memory`, `autoscaling.enabled`.
- Les cellules dont la valeur diffère de la ligne « common » ou des autres
  environnements sont surlignées en ambre.
- Promotion : source REC, cible PROD ; diff généré à partir des versions et des
  ressources ; succès affiche un identifiant de MR mocké `!42x`.

## 9. Page Scoring Projet — contrat radar

- Source de vérité : `computeProjectScoring(activeProject)` — dérivation à l'affichage, aucune
  mutation de state ; changer de projet actif recalcule le radar et les preuves.
- Six axes notés de 1 à 5 (pas de 0,5) ; notation française (`3,5/5`) dans les libellés ; radar
  chart SVG maison gradué 1–5, sans bibliothèque externe.
- Section A : radar + indice global (moyenne pondérée des axes) et verdict qualifié.
- Section B : une carte par axe avec note, explication et preuves sourcées — badge « Portail »
  (cyan, dérivé du contexte projet) ou « MCP » (violet, exemple à brancher).
- Carte dépendant de sources non connectées : footer « Information à définir via sources MCP ».
- La mention du chart unifié et sa pénalité de dérive (`v3.1.0` obsolète face à `v3.2.0`) sont
  lues sur la version projet (`gitops.chartVersion`, portée par le projet) dans l'axe
  Industrialisation & DevSecOps.
- État vide (aucun projet actif) : CTA « Choisir un projet » vers `/projects`.

## 10. Page Activity — contrat du journal des changements

- Source de vérité : buffer `events[]` du store, alimenté par chaque mutation via `recordEvent` ;
  origine `'humain' | 'automate'`, nature `rollout | conformite | securite | gitops | projet |
  composant`.
- Deux sections : A « Changements humains via l'IHM » puis B « Changements automatiques », triées par
  timestamp décroissant ; compteur « N / M événements affichés ».
- Ligne : icône colorée par nature, titre et détail optionnels (révision, cible), badges projet
  (slate) et composant (cyan mono), temps relatif (« il y a X min ») puis horodatage absolu `HH:mm`.
- Filtres : `<select>` projet puis composant ; le changement de projet réinitialise le filtre
  composant ; matching croisé par `componentName`. État vide par section quand aucune ligne ne
  correspond.
- Buffer plafonné à 200 événements (éjection des plus anciens) ; seed de 14 événements
  (`createInitialActivityEvents`), re-seedé par `resetDemo`.

## 11. Critères d'ergonomie

- Chaque page possède un `h1` unique et une description.
- Les actions destructrices ou irréversibles sont absentes (prototype).
- Les textes techniques sont en monospace et sélectionnables.
- Aucun débordement horizontal au-delà de 375 px, hors tableaux scrollables.
- Les états vides expliquent l'action suivante.
