# Tasks — DevPortal Platform Engineering

**Input** : `spec.md`, `plan.md`, `data-model.md`, `contracts/ui-contracts.md`

## Phase 1 — Setup

- [x] T001 Initialiser le projet Vite React + TypeScript (`package.json`, `vite.config.ts`, `tsconfig*.json`, `index.html`)
- [x] T002 Configurer Tailwind CSS, PostCSS et les polices (`tailwind.config.js`, `postcss.config.js`, `src/index.css`)
- [x] T003 Installer les dépendances runtime (`react`, `react-dom`, `react-router-dom`, `lucide-react`) et vérifier le build

## Phase 2 — Fondations

- [x] T004 Définir tous les types métier dans `src/types.ts`
- [x] T005 Créer le jeu de données mocké complet dans `src/data/mockData.ts` (2 projets, 5 composants, environnements, NC, CVE, GitOps)
- [x] T006 Implémenter `PortalProvider` et les helpers de dérivation dans `src/lib/` (formatage, deploy, YAML)
- [x] T007 Construire le shell applicatif : `AppShell`, `TopBar`, `Sidebar`, `PageHeader`
- [x] T008 Construire le kit UI : Button, Badge, Card, Modal, Progress, Tooltip, Toast, EmptyState

## Phase 3 — User Story 1 : Projets (P1)

- [x] T009 [US1] Créer `ProjectsPage` avec catalogue de cartes activables
- [x] T010 [US1] Créer `ProjectCard` (métadonnées, compteurs, CTA activer)
- [x] T011 [US1] Créer `ProjectForm` avec normalisation kebab-case et aperçu temps réel Git/K8S/Vault/Observabilité
- [x] T012 [US1] Créer `ProvisioningTimeline` animée en quatre étapes et finaliser l'ajout/sélection du projet
- [x] T013 [US1] Vérifier le parcours de provisionnement de bout en bout

## Phase 4 — User Story 2 : Composants (P1)

- [x] T014 [US2] Créer `ComponentsPage` avec résumé projet, métriques et états vides
- [x] T015 [US2] Créer `ComponentCard` (type, version, branche/commit, santé, CVE, statut K8S, CTA)
- [x] T016 [US2] Créer `CreateComponentModal` avec cartes Golden Template et options d'infrastructure
- [x] T017 [US2] Implémenter la sélection globale + modale de proposition d'ouverture du Cockpit
- [x] T018 [US2] Simuler la fin d'initialisation CI et vérifier les badges

## Phase 5 — User Story 3 : Cockpit (P1)

- [x] T019 [US3] Créer l'état verrouillé de `CockpitPage` et le tooltip de la sidebar
- [x] T020 [US3] Créer `IdentityBanner` et `ResourcePreviewModal` pour les cinq liens rapides
- [x] T021 [US3] Créer `EnvironmentCard` avec versions, pods, CPU/RAM, événements et redémarrage
- [x] T022 [US3] Créer `NonConformityList` filtrable avec actions MR/doc et états de succès
- [x] T023 [US3] Créer `CveTable` avec compteurs par sévérité et création de MR de bump
- [x] T024 [US3] Vérifier le reverrouillage via désélection dans la TopBar

## Phase 6 — User Story 4 : GitOps (P2)

- [x] T025 [US4] Créer `DeploymentsPage` avec en-tête GitOps et sélection du composant focus
- [x] T026 [US4] Créer `RepoExplorer` (arborescence, versions de chart) et `YamlPreview` coloré
- [x] T027 [US4] Créer `ValuesComparison` avec surcharges par environnement
- [x] T028 [US4] Créer `SyncMatrix` avec synchronisation simulée et promotion
- [x] T029 [US4] Créer `PromoteModal` avec diff YAML et succès de MR GitOps

## Phase 7 — Finition

- [x] T030 Ajouter la page 404, les redirections et les états vides
- [x] T031 Soigner responsive, focus visibles, animations et `prefers-reduced-motion`
- [x] T032 Exécuter `npm run build`, corriger les erreurs TypeScript et vérifier le rendu des quatre pages
- [x] T033 Documenter le lancement et les scénarios dans `quickstart.md`

## Phase 8 — Restructuration Environnements (US5)

- [x] T034 [US5] Extraire le statut de déploiement du Cockpit vers la page `/environments` : entrée sidebar n° 5 verrouillée, route protégée, renumérotation des sections du Cockpit et nettoyage des imports
- [x] T035 [US5] Créer `src/lib/environments.ts` (URL d'accès, namespace, probes et chemin Vault dérivés), la page `EnvironmentsPage` avec copie d'URL presse-papiers et tuiles Observabilité
- [x] T036 [US5] Convertir `/environments` à la portée projet : retirer le verrou composant (sidebar + garde), matrice composants × environnements dans la Section A, table Accès & santé par cible, Section C par composant ; retouches des specs (spec.md US5/FR-002/FR-011/FR-021/SC-005, ui-contracts, quickstart)

## Phase 9 — Scoring Projet (US6)

- [x] T037 [US6] Créer `src/lib/scoring.ts` : dérivation à l'affichage du scoring projet (`computeProjectScoring`) sur six axes notés 1–5 (Obsolescence & Sécurité, Modularité & Architecture, Robustesse & Conformité, Industrialisation & DevSecOps, Compétences & Vélocité, Efficience & Sobriété), indice global et verdict ; preuves typées `portail`/`mcp`, pénalité chart recalibrée sur la version projet (`gitops.chartVersion`)
- [x] T038 [US6] Créer le radar chart SVG maison `RadarChart.tsx` (graduations 1–5, notation française) et la page `ScoringPage` : Section A radar + indice global, Section B cartes d'axes avec badges de source Portail/MCP et footers « Information à définir via sources MCP » ; câblage route `/scoring` + sidebar n° 6 déverrouillée ; retouches des specs (spec.md US6/FR-022/SC-007, ui-contracts, quickstart)

## Phase 10 — Journal des Changements (US7)

- [x] T039 [US7] Étendre le store : types `EventOrigin`/`ActivityKind`/`ActivityEvent`, buffer `events[]` plafonné à 200 avec `recordEvent`, instrumentation humaine/automate des mutations existantes (rollouts, MR NC/CVE, synchronisations GitOps `Progressing → Synced`, provisionnements) et re-seed via `resetDemo`
- [x] T040 [US7] Créer le seed `createInitialActivityEvents()` (6 événements humains + 8 automatiques cohérents avec les données des composants) et les helpers de formatage (`timeLabel`, `relativeTime`)
- [x] T041 [US7] Créer la page `ActivityPage` : deux Cards (changements humains via l'IHM puis changements automatiques), icônes colorées par nature, badges projet/composant mono, tri décroissant horodaté et états vides par section ; câblage route `/activity` + sidebar n° 7 « Journal des Changements » ; retouches des specs (spec.md US7/FR-023/SC-008, ui-contracts, quickstart)

## Dependencies

- Phase 2 dépend de Phase 1.
- US1 (Phase 3) dépend des fondations.
- US2 dépend de US1 pour le projet actif.
- US3 dépend de US2 pour la sélection.
- US4 dépend des fondations et du projet actif ; peut être testée en parallèle de US3.
- US5 dépend du projet actif (portée projet, aucun composant requis) ; Phase 8 succède à la Finition.
- US6 dépend du projet actif comme US5 (scoring dérivé de l'affichage) ; Phase 9 succède à Phase 8.
- US7 dépend de l'instrumentation des mutations du store (buffer `events[]`, aucune sélection requise) ; Phase 10 succède à Phase 9.
- Finition après toutes les stories (sauf Phases 8–10, ajouts postérieurs).

## Parallel Execution Examples

- T007/T008 et T005/T006 peuvent progresser en parallèle après T004.
- T010/T011 et T014/T015 sont parallélisables au sein de leur story.
- T021, T022, T023 sont parallélisables une fois le cockpit amorcé.
- T026, T027, T028 sont parallélisables une fois `DeploymentsPage` créée.

## Implementation Strategy

MVP = Phases 1–2 + US1 + US2 + US3 (verrou inclus) + US4 + US5. Le prototype est
livré complet, puis validé par build et parcours manuels.
