# DevPortal // Platform Engineering

Prototype front-end d'un **portail développeur interne** (Internal Developer Portal) : parcours projet → composants → cockpit composant → déploiements GitOps. Interface professionnelle claire (fonds `slate-50`, cartes blanches, accents cyan/indigo), entièrement en français, données mockées en mémoire — aucun backend requis.

## Stack

- React 19 + TypeScript 5 + Vite
- Tailwind CSS 3.4 · lucide-react · react-router-dom
- Données mockées (`src/data/mockData.ts`) centralisées dans un `PortalProvider`

## Pages

| # | Route | Contenu |
|---|---|---|
| 1 | `/projects` | Cartes projets, création guidée (kebab-case), prévisualisation du provisionnement Git/K8s/Vault/Grafana, timeline de provisioning en 4 étapes |
| 2 | `/components` | Résumé projet, Golden Templates Angular/Spring Boot, sélection de composant et navigation vers le cockpit |
| 3 | `/component-cockpit` | Liens rapides (prévisualisation simulée), comparaison DEV/REC/PPRD/PROD, non-conformités filtrables avec MR guidées, CVE + bump, verrouillage/déverrouillage par composant actif |
| 4 | `/deployments` | Dépôt GitOps, explorateur de charts, comparaison de values par environnement, YAML colorisé, matrice de synchronisation, promotion REC → PROD (diff + MR simulés) |

## En ligne (GitHub Pages)

🌍 **https://toldwin.github.io/deportal-demo/** — publié automatiquement par le workflow [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml) à chaque push sur `main` (build Vite + fallback SPA `404.html`).

## Démarrage

```bash
npm install
npm run dev      # http://localhost:5173
```

Autres scripts : `npm run build`, `npm run preview`.

## Spécifications (Spec Kit)

- `.specify/memory/constitution.md` — constitution du projet (6 articles).
- `specs/001-devportal-platform-engineering/` — spec, plan, research, data-model, quickstart, tasks et contrats UI.

## Workflow Git Flow

| Branche | Rôle |
|---|---|
| `main` | Branche de production — état stable, alignée avec les releases |
| `develop` | Branche d'intégration — point de découpe des fonctionnalités |
| `feature/*` | Branches de fonctionnalité, créées depuis `develop`, fusionnées dans `develop` |

Convention de commits : [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `chore:`…). Détails dans [CONTRIBUTING.md](CONTRIBUTING.md).

> Prototype de démonstration : toutes les actions sont simulées côté client ; l'état est réinitialisé au rechargement de la page (bouton « Réinitialiser la démo » dans la sidebar).