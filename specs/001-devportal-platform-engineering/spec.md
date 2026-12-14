# Feature Specification — DevPortal Platform Engineering

**Feature Branch**: `001-devportal-platform-engineering`  
**Created**: 2026-12-14  
**Status**: Implemented (prototype)  
**Input**: Création d'un prototype interactif haute-fidélité d'un portail
développeur interne, front-end uniquement, orienté Platform Engineering.

## Scénarios utilisateurs & tests

### User Story 1 — Explorer et provisionner un projet (Priorité : P1)

En tant que tech lead, je veux consulter le catalogue des projets et créer un
nouveau projet via un Golden Path, afin que mon équipe dispose immédiatement de
ses dépôts, namespaces, secrets et dashboards.

**Pourquoi cette priorité** : l'activation d'un projet est le point d'entrée de
tous les autres parcours.

**Test indépendant** : depuis `/projects`, ouvrir le formulaire, saisir un nom,
constater l'aperçu temps réel, lancer le provisionnement et voir le projet
apparaître dans le catalogue puis devenir actif.

**Scénarios d'acceptation** :

1. **Étant donné** le catalogue pré-rempli, **quand** j'ouvre `/projects`,
   **alors** je vois les projets `paiement-core` et `referentiel-clients` avec
   leurs métadonnées, et je peux activer l'un d'eux.
2. **Étant donné** le formulaire de création, **quand** je saisis un nom contenant
   espaces, majuscules ou accents, **alors** le nom est normalisé en kebab-case
   dans le formulaire et dans l'aperçu.
3. **Étant donné** un nom et une squad, **quand** je modifie les champs,
   **alors** l'aperçu Git, Kubernetes, Vault et observabilité se met à jour
   immédiatement.
4. **Quand** je clique sur « Provisionner le projet », **alors** une timeline
   animée déroule quatre étapes, le projet est ajouté au catalogue, sélectionné
   comme projet actif, et un toast confirme la fin du provisionnement.

### User Story 2 — Créer et sélectionner des composants (Priorité : P1)

En tant que développeur, je veux créer un composant depuis un Golden Template et
le sélectionner pour le piloter dans le reste du portail.

**Test indépendant** : depuis `/components`, créer un composant Angular ou Spring
Boot, le voir apparaître avec le statut « Initialisation CI... », puis le
sélectionner et vérifier le déverrouillage du Cockpit.

**Scénarios d'acceptation** :

1. **Étant donné** un projet actif, **quand** j'ouvre `/components`, **alors** je
   vois le résumé du projet et ses composants avec type, version, branche/commit,
   score de santé, CVE critiques et statut K8S.
2. **Quand** j'ouvre « Créer un composant », **alors** je choisis entre les
   templates Angular 19 et Spring Boot 3.4 et je peux activer API Gateway,
   PostgreSQL, Kafka et pipeline CI/CD.
3. **Quand** je valide, **alors** le composant est ajouté immédiatement avec le
   statut « Initialisation CI... », sans rechargement de page.
4. **Quand** je clique sur « Sélectionner ce composant », **alors** le contexte
   global est mis à jour, une confirmation propose d'ouvrir le Cockpit, et
   l'entrée de menu Cockpit se déverrouille.

### User Story 3 — Piloter un composant depuis le Cockpit (Priorité : P1)

En tant que développeur ou SRE, je veux un cockpit contextuel pour diagnostiquer
la conformité d'architecture, traiter les CVE et corriger les écarts via des MR
guidées. Le suivi du déploiement et des environnements vit dans la page dédiée
`/environments` (User Story 5).

**Test indépendant** : sélectionner `api-encaissement`, ouvrir
`/component-cockpit`, filtrer les non-conformités, déclencher une MR de
correction et créer une MR de bump CVE.

**Scénarios d'acceptation** :

1. **Étant donné** aucun composant actif, **quand** j'essaie d'ouvrir le Cockpit,
   **alors** l'entrée de menu est grisée avec un tooltip explicatif et la page
   affiche un état verrouillé avec un CTA vers les composants.
2. **Étant donné** un composant actif, **quand** j'ouvre le Cockpit, **alors** le
   bandeau d'identité affiche le nom, la stack, le propriétaire et cinq liens
   rapides simulés.
3. **Quand** je clique sur un lien externe, **alors** une prévisualisation mockée
   s'ouvre (dépôt, build, logs, métriques ou documentation) sans quitter le
   portail.
4. **Quand** je filtre les non-conformités par sévérité, **alors** la liste se met
   à jour ; une action « Générer MR de correction » passe la ligne à l'état
   « MR ouverte » et notifie l'utilisateur.
5. **Quand** je consulte les CVE, **alors** les compteurs par sévérité et un
   tableau détaillé (ID, package, couche, version corrective) sont visibles ; la
   création d'une MR de bump est simulée avec succès.
6. **Quand** je désélectionne le composant depuis la barre supérieure, **alors**
   le Cockpit se reverrouille immédiatement.

### User Story 4 — Gérer le déploiement unifié GitOps (Priorité : P2)

En tant que platform engineer, je veux inspecter le dépôt de déploiement unifié,
comparer les values par environnement, vérifier la synchronisation et promouvoir
REC vers PROD.

**Test indépendant** : ouvrir `/deployments`, changer de version de chart,
sélectionner un fichier de values, comparer les paramètres, resynchroniser un
composant en dérive, puis ouvrir la modale de promotion et créer la MR simulée.

**Scénarios d'acceptation** :

1. **Étant donné** un projet actif, **quand** j'ouvre `/deployments`, **alors**
   l'en-tête affiche le dépôt unifié, la branche `main` et le dernier sync.
2. **Quand** je sélectionne le Chart `v3.2.0` ou `v3.1.0`, **alors** l'aperçu YAML
   et les paramètres reflètent la version choisie, `v3.2.0` étant recommandée.
3. **Quand** je clique sur un fichier de l'arborescence, **alors** son contenu YAML
   coloré s'affiche et le fichier est visuellement actif.
4. **Quand** je consulte la comparaison, **alors** `replicas`, `image.tag`,
   `ingress.host`, `resources.memory` et `autoscaling.enabled` sont affichés pour
   DEV, REC et PROD, avec les surcharges mises en évidence.
5. **Quand** je clique sur « Synchroniser » sur un composant en dérive, **alors**
   son état passe à `Progressing`, puis `Synced`, et un toast confirme.
6. **Quand** j'ouvre « Promouvoir REC → PROD », **alors** une modale présente le
   diff YAML source/cible et permet de simuler la création d'une MR GitOps.

### User Story 5 — Suivre les environnements du projet (Priorité : P1)

En tant que développeur ou SRE, je veux une vue centralisée des environnements de
tous les composants d'un projet actif — statut de déploiement PFSv2, accès, santé et
secrets — afin de piloter l'exploitation sans quitter le portail. Cette page reçoit la
section « Statut de déploiement PFSv2 » déplacée depuis le Cockpit ; elle est portée par
le projet et non par un composant, donc toujours navigable sans sélection.

**Test indépendant** : ouvrir `/environments` depuis `paiement-core`, constater l'alerte
ImagePullBackOff d'`api-reconciliation` en REC, relancer son rollout, copier une URL
d'accès et vérifier les probes et secrets Vault par cible.

**Scénarios d'acceptation** :

1. **Étant donné** un projet actif sans aucun composant sélectionné, **quand** j'ouvre
   `/environments`, **alors** l'entrée de menu est navigable et la Section A affiche la
   matrice composants × environnements (pods prêts/total, état runtime par cellule).
2. **Étant donné** une cible dégradée (`api-reconciliation` en REC), **quand** je
   consulte la bannière d'alerte, **alors** chaque cible « composant @ environnement »
   est listée avec son dernier événement et l'action « Relancer le rollout » confirme par
   toast ; un état dégradé persistant est signalé sans être masqué.
3. **Quand** je consulte la Section B « Accès & santé », **alors** chaque ligne (composant ×
   environnement) affiche son URL d'accès `https://{composant}.{env}.pfsv2.internal` (copie
   presse-papiers avec toast), son namespace, ses probes liveness/readiness et le chemin de
   son secret Vault.
4. **Quand** je consulte la Section C « Observabilité », **alors** chaque composant propose
   ses liens Loki, Prometheus et runbook TechDocs avec un feedback d'ouverture simulée.
5. **Étant donné** un projet sans composant, **quand** j'ouvre `/environments`, **alors** un
   état vide avec CTA vers les composants s'affiche.

### User Story 6 — Scorer la maturité d'un projet (Priorité : P2)

En tant que tech lead ou platform engineer, je veux une vue de scoring sur six axes de
maturité du projet actif — radar chart noté de 1 à 5 puis preuves concrètes par axe — afin de
situer les forces et dérives sans outil externe. La section est portée par le projet : elle se
dérive à l'affichage du contexte actif, sans mutation de state ni sourcing MCP (les preuves
MCP sont des exemples crédibles en attente de branchement).

**Test indépendant** : ouvrir `/scoring` depuis `paiement-core`, lire le radar et l'indice global,
parcourir les six cartes d'axes et vérifier que chaque preuve est sourcée « Portail » (dérivée du
contexte projet) ou « MCP » (exemple à brancher), puis changer de projet actif.

**Scénarios d'acceptation** :

1. **Étant donné** un projet actif, **quand** j'ouvre `/scoring`, **alors** la Section A affiche le
   radar chart SVG des six axes gradués 1 à 5 (notation française `3,5/5`), l'indice global et son
   verdict (« À consolider », etc.).
2. **Quand** je consulte la Section B, **alors** chaque axe propose sa note, son explication et au
   moins une preuve concrète avec badge de source : « Portail » (cyan) dérivée du contexte projet ou
   « MCP » (violet) en attente de branchement.
3. **Quand** un axe dépend de sources non connectées, **alors** la carte affiche le footer
   « Information à définir via sources MCP » avec des exemples crédibles représentatifs.
4. **Étant donné** aucun projet actif, **quand** j'ouvre `/scoring`, **alors** l'état vide propose
   « Choisir un projet » menant à `/projects`.

### User Story 7 — Suivre le journal des changements (Priorité : P2)

En tant que tech lead ou platform engineer, je veux un journal horodaté des changements du portail —
actions humaines réalisées via l'IHM en tête de liste, suivies des changements automatiques du
cluster — afin de reconstituer l'historique d'exploitation sans quitter le portail. Le buffer
`events[]` est alimenté à chaque mutation du store (rollouts, MR NC/CVE, synchronisations GitOps,
provisionnements) ; la page se filtre par projet puis composant et ne requiert aucune sélection.

**Test indépendant** : ouvrir `/activity`, lire les Sections A et B, puis déclencher « Synchroniser »
sur `/deployments` pour voir l'événement humain apparaître en tête de Section A suivi — à `Synced`
(≈2 s) — de l'événement automatique en tête de Section B ; croiser les filtres projet et composant.

**Scénarios d'acceptation** :

1. **Étant donné** le jeu seedé (6 événements humains + 8 automatiques), **quand** j'ouvre
   `/activity`, **alors** la Section A « Changements humains via l'IHM » et la Section B « Changements
   automatiques » listent les événements triés du plus récent au plus ancien, avec le compteur
   « N / M événements affichés ».
2. **Quand** je déclenche une mutation depuis le portail (rollout, MR NC/CVE, synchronisation GitOps,
   provisionnement), **alors** un événement horodaté est ajouté selon son origine : humaine pour les
   actions cliquées, automatique pour les suites asynchrones (ex. `Synced` après ~2 s).
3. **Quand** je filtre par projet, **alors** le journal se restreint aux événements du projet et la
   liste des composants ne propose que ceux du projet sélectionné ; le changement de projet
   réinitialise le filtre composant.
4. **Étant donné** une ligne, **quand** je la consulte, **alors** elle affiche l'icône colorée par nature
   d'événement, le titre et un détail optionnel, les badges projet/composant (mono) et le temps relatif
   (« il y a X min ») puis l'horodatage absolu ; chaque section affiche son état vide quand aucune
   ligne ne correspond.

### Cas limites

- Un nouveau projet ne possède aucun composant : `/components` affiche un état
  vide avec CTA.
- Un projet non sélectionné ne peut pas fournir de composant actif.
- Un composant nouvellement créé n'a pas d'historique de déploiement complet :
  les environnements sont initialisés en `Progressing` avec des valeurs par
  défaut crédibles.
- Les actions déjà effectuées (MR créée) sont idempotentes visuellement et ne
  dupliquent pas les notifications.
- Le buffer d'événements est plafonné à 200 entrées : au-delà, les plus anciens sont évincés.
- Le rechargement du navigateur réinitialise les données (par conception) et re-seed le journal.

## Exigences fonctionnelles

- **FR-001** : Une barre supérieure persistante affiche le logo/titre, le
  sélecteur de projet actif, l'indicateur de composant actif (avec désélection),
  et le badge cluster `PFSv2 - Toulouse`.
- **FR-002** : Un menu latéral propose les sept sections numérotées ; le Cockpit est
  verrouillé et doté d'un tooltip tant qu'aucun composant n'est actif. Les pages
  Environnements et Scoring Projet, portées par le projet, restent toujours navigables ; de même
  le Journal des Changements, qui ne requiert aucune sélection.
- **FR-003** : `/projects` liste les projets sous forme de cartes activables et
  propose un formulaire de création.
- **FR-004** : Le formulaire projet contient nom, squad, responsable, criticité,
  zone d'hébergement ; le nom est normalisé en kebab-case.
- **FR-005** : L'aperçu projet affiche en temps réel le chemin Git, les namespaces
  `dev/rec/prod`, le coffre Vault et le dashboard d'observabilité.
- **FR-006** : Le provisionnement affiche une timeline animée en quatre étapes
  puis sélectionne le projet créé.
- **FR-007** : `/components` affiche le résumé du projet actif et la liste des
  composants avec toutes les métadonnées demandées.
- **FR-008** : La création de composant propose deux Golden Templates et quatre
  options d'infrastructure ; la validation ajoute le composant avec le statut
  « Initialisation CI... ».
- **FR-009** : La sélection d'un composant met à jour le contexte global et
  propose une navigation directe vers le Cockpit.
- **FR-010** : Le Cockpit affiche cinq liens rapides avec prévisualisation
  simulée.
- **FR-011** : `/environments` dresse la matrice des composants du projet sur les
  environnements DEV, REC, PPRD et PROD (pods prêts/total, état runtime) ; ce statut de
  déploiement PFSv2 a été déplacé depuis le Cockpit à une portée projet.
- **FR-012** : Les non-conformités sont filtrables par sévérité, expliquées, et
  disposent d'actions guidées.
- **FR-013** : Les CVE sont comptées par sévérité et détaillées (ID, package,
  couche, version corrective) avec action de bump.
- **FR-014** : `/deployments` affiche le dépôt GitOps, la branche, le dernier sync
  et un explorateur de charts.
- **FR-015** : L'explorateur compare les paramètres clés par environnement et
  affiche un YAML coloré.
- **FR-016** : La matrice de synchronisation affiche `Synced`, `OutOfSync` et
  `Progressing`, avec action de synchronisation simulée.
- **FR-017** : La promotion REC → PROD ouvre une modale avec diff YAML et
  simulation de MR.
- **FR-018** : Toutes les actions produisent un toast ou un état visuel immédiat.
- **FR-019** : Les données par défaut incluent `paiement-core` (3 composants
  riches) et `referentiel-clients` (2 composants), conformes au jeu de données
  demandé.
- **FR-020** : L'application est utilisable au clavier et respecte les contrastes
  du thème professionnel clair (fonds quasi blancs, cartes blanches).
- **FR-021** : La page Environnements détaille par cible (composant × environnement) l'URL
  d'accès `https://{composant}.{env}.pfsv2.internal`, le namespace, les probes
  liveness/readiness et le chemin du secret Vault ; l'URL est copiable dans le presse-papiers
  avec retour toast.
- **FR-022** : La page Scoring Projet dresse la maturité du projet actif sur six axes notés de
  1 à 5 (radar chart SVG, notation française) ; elle calcule un indice global et son verdict, puis
  détaille chaque axe par des preuves concrètes sourcées « Portail » (dérivées du contexte projet)
  ou « MCP » (exemples en attente de branchement, signalés par le footer
  « Information à définir via sources MCP »). Le scoring est dérivé à l'affichage
  (`computeProjectScoring`) sans mutation de state.
- **FR-023** : `/activity` dresse le journal des changements horodaté en deux sections —
  changements humains via l'IHM puis changements automatiques — alimenté par les mutations du store
  (`events[]`, buffer plafonné à 200) ; chaque ligne affiche une icône par nature d'événement, des
  badges projet/composant et un horodatage relatif puis absolu. Les filtres projet puis composant
  restreignent l'affichage, restitué par le compteur « N / M événements affichés ».

### Entités clés

- **Projet** : identité, squad, responsable, criticité, zone, dépôt, composants,
  configuration GitOps dérivée.
- **Composant** : nom, type/template, stack, propriétaire, version, branche,
  commit, santé, statut K8S, environnements, non-conformités, CVE.
- **Environnement** : clé, version, pods prêts/total, état, CPU/RAM, événement ;
  URL d'accès, probes et secret Vault dérivés à l'affichage.
- **Non-conformité** : règle, sévérité, explication, action.
- **CVE** : identifiant, sévérité, CVSS, package, couche, versions, état MR.
- **Configuration GitOps** : dépôt, chart, values par environnement, statut de
  synchronisation, diff de promotion.
- **Scoring** : six axes de maturité notés de 1 à 5, indice global et verdict ; preuves
  typées `portail` (contexte projet) ou `mcp` (à brancher), dérivées à l'affichage.
- **Événement d'activité** : origine (`humain`/`automate`), nature (`rollout`, `conformite`,
  `securite`, `gitops`, `projet`, `composant`), titre, détail optionnel, projet/composant cible et
  horodatage ; buffer plafonné à 200 entrées.

## Critères de succès

- **SC-001** : Un utilisateur peut provisionner un projet complet en moins de
  60 secondes de manipulation.
- **SC-002** : 100 % des sept pages sont accessibles depuis la navigation et
  tous les CTA principaux produisent un effet observable.
- **SC-003** : Les cinq composants du jeu de données par défaut sont présents et
  le Cockpit d'`api-encaissement` expose 2 non-conformités et 2 CVE.
- **SC-004** : Le build de production passe sans erreur TypeScript.
- **SC-005** : Le verrouillage du Cockpit est démontrable dans les deux sens (sélection /
  désélection) sans rechargement ; la page Environnements reste accessible sans composant
  actif.
- **SC-006** : Aucune action de l'interface ne déclenche d'erreur console.
- **SC-007** : Le scoring se recalcule sans mutation de state : changer de projet actif met à jour
  le radar et les preuves ; sans projet actif, `/scoring` affiche un état vide avec CTA
  « Choisir un projet » vers `/projects`.
- **SC-008** : Le journal capte les actions de l'interface dans ses deux origines : un clic
  « Synchroniser » ajoute l'événement humain en tête de Section A puis, à `Synced` (≈2 s),
  l'événement automatique en tête de Section B ; filtres projet et composant restitués par le
  compteur « N / M événements affichés ».

## Hors périmètre

- Backend, authentification réelle, appels GitLab/Kubernetes/Vault/ArgoCD.
- Persistance entre sessions et collaboration multi-utilisateurs.
- Édition réelle de manifests ou exécution de pipelines.
- Internationalisation et thème alternatif (sombre).
