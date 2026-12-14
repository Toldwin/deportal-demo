# Implementation Plan — DevPortal Platform Engineering

**Branch**: `001-devportal-platform-engineering` | **Date**: 2026-12-14 | **Spec**: `spec.md`

## Summary

Construire un prototype SPA React + TypeScript + Tailwind CSS + Lucide, sans
backend. Le portail simule le cycle de vie Platform Engineering : catalogue et
provisionnement de projets, création de composants depuis des Golden Templates,
cockpit opérationnel contextuel et gestion GitOps unifiée.

L'état métier vit dans un provider React (`PortalProvider`) et toutes les
données initiales sont définies dans `src/data/mockData.ts`. Les actions
asynchrones sont simulées par des timers courts et signalées par toasts.

## Technical Context

- **Langage** : TypeScript 5.x, React 19, Vite.
- **Styling** : Tailwind CSS 3.4, thème professionnel clair sur mesure (fonds
  `slate-50`, cartes blanches), classes utilitaires et quelques animations CSS.
- **Icônes** : `lucide-react`.
- **Routage** : `react-router-dom` (BrowserRouter).
- **Typographies** : Inter (UI) et JetBrains Mono (technique), chargées via
  Google Fonts avec piles de secours système.
- **Tests** : validation par build de production (`tsc -b && vite build`),
  scénarios manuels décrits dans `quickstart.md`. Pas de framework de test
  ajouté pour ce prototype.
- **Cible** : navigateurs modernes, résolution desktop prioritaire, repli
  responsive à partir de 768 px.

## Constitution Check

| Principe | Respect |
|---|---|
| I — Démonstrabilité | Toutes les actions sont locales ; toasts, timelines et états simulés. |
| II — Fidélité | Fonds quasi blancs `slate-50`, cartes blanches `shadow-card`, accents cyan/indigo sur surfaces claires, badges sémantiques, monospace technique. |
| III — Modularité | Dossiers par domaine, store unique, types centralisés, TS strict. |
| IV — Contexte | Projet/composant actifs centralisés ; verrou Cockpit bidirectionnel. |
| V — Accessibilité | Boutons natifs, labels, `aria-*`, fermeture Échap, `sr-only`. |
| VI — Sobriété | 4 dépendances runtime ; jauges/YAML natifs, pas de librairie lourde. |

Aucune violation. La simulation de timers est volontairement conservée dans le
provider pour garantir la persistance du feedback entre les pages.

## Project Structure

### Documentation

```text
.specify/memory/constitution.md
specs/001-devportal-platform-engineering/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── tasks.md
└── contracts/
    └── ui-contracts.md
```

### Code source

```text
src/
├── main.tsx
├── App.tsx
├── index.css
├── types.ts
├── data/
│   └── mockData.ts
├── store/
│   └── PortalProvider.tsx
├── lib/
│   ├── format.ts
│   ├── deploy.ts
│   └── yaml.tsx
├── components/
│   ├── layout/
│   │   ├── AppShell.tsx
│   │   ├── TopBar.tsx
│   │   ├── Sidebar.tsx
│   │   └── PageHeader.tsx
│   ├── ui/
│   │   ├── Badge.tsx
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Modal.tsx
│   │   ├── Progress.tsx
│   │   ├── Tooltip.tsx
│   │   ├── ToastViewport.tsx
│   │   └── EmptyState.tsx
│   ├── projects/
│   │   ├── ProjectCard.tsx
│   │   ├── ProjectForm.tsx
│   │   └── ProvisioningTimeline.tsx
│   ├── components/
│   │   ├── ComponentCard.tsx
│   │   └── CreateComponentModal.tsx
│   ├── cockpit/
│   │   ├── IdentityBanner.tsx
│   │   ├── ResourcePreviewModal.tsx
│   │   ├── EnvironmentCard.tsx
│   │   ├── NonConformityList.tsx
│   │   └── CveTable.tsx
│   └── deployments/
│       ├── GitOpsHeader.tsx
│       ├── RepoExplorer.tsx
│       ├── ValuesComparison.tsx
│       ├── YamlPreview.tsx
│       ├── SyncMatrix.tsx
│       └── PromoteModal.tsx
└── pages/
    ├── ProjectsPage.tsx
    ├── ComponentsPage.tsx
    ├── CockpitPage.tsx
    ├── DeploymentsPage.tsx
    └── NotFoundPage.tsx
```

## Design Decisions

1. **Un seul provider global** plutôt qu'un store externe : suffisant pour le
   prototype, testable, et permet aux toasts d'être émis depuis toute action.
2. **Données GitOps dérivées** des environnements des composants : versions,
   replicas, ingress et ressources restent cohérents avec le Cockpit.
3. **Composants UI minimalistes** (Button, Badge, Card, Modal) : évite de
   dupliquer les classes Tailwind et garantit la cohérence visuelle.
4. **Prévisualisations intégrées** pour les liens externes : aucun onglet réel,
   mais des contenus crédibles (logs, build, APM, OpenAPI, Git).
5. **YAML rendu par un coloriseur maison** : aucune dépendance d'éditeur.
6. **Timeline de provisionnement en modale** : focus utilisateur, empêche les
   doubles soumissions, et se conclut par un CTA vers les composants.

## Phases d'implémentation

1. **Setup** — Vite, TypeScript, Tailwind, routeur, icônes, typographies.
2. **Fondations** — types, mock data, provider, layout, UI kit, toasts.
3. **US1** — catalogue projets, formulaire et aperçu live, provisionnement.
4. **US2** — liste composants, modal Golden Template, sélection globale.
5. **US3** — cockpit, environnements, gouvernance, CVE, prévisualisations.
6. **US4** — explorateur GitOps, comparaison, YAML, sync, promotion.
7. **Finition** — responsive, états vides, accessibilité, build et vérification.

## Risques & parades

| Risque | Parade |
|---|---|
| Données mockées incohérentes entre pages | Dériver les values GitOps des environnements ; un seul provider. |
| Interface surchargée | Hiérarchie par sections, filtres, badges et typographie compacte. |
| Timers non nettoyés | Stocker et nettoyer les timeouts dans les effets ou utiliser un garde-fou. |
| Verrou non démontrable | État initial sans composant actif + désélection dans la top bar. |
| YAML illisible | Coloriseur dédié, police monospace, numéros de ligne discrets. |
