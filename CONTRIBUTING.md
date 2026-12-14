# Contribution — modèle Git Flow

Ce dépôt suit un workflow **Git Flow** simplifié.

## Branches permanentes

| Branche | Rôle | Déploiement |
|---|---|---|
| `main` | Production — chaque commit correspond à un état stable livrable | Tag de version / release |
| `develop` | Intégration — accumule les fonctionnalités prêtes | Environnement de démo (optionnel) |

## Branches temporaires

| Type | Naming | Créée depuis | Fusionnée vers |
|---|---|---|---|
| Fonctionnalité | `feature/<slug>` | `develop` | `develop` |
| Correctif | `hotfix/<slug>` | `main` | `main` + `develop` |
| Release | `release/<semver>` | `develop` | `main` + `develop` |

## Cycle typique d'une fonctionnalité

```bash
git checkout develop
git pull
git checkout -b feature/cockpit-filters        # travail sur la feature
# … commits…
git commit -m "feat(cockpit): filtres de non-conformités"
git push -u origin feature/cockpit-filters     # Pull Request → develop
```

## Convention de commits (Conventional Commits)

Préfixes : `feat:` · `fix:` · `docs:` · `style:` · `refactor:` · `perf:` · `test:` · `chore:`.

Portée optionnelle entre parenthèses, ex. : `feat(deployments): promotion REC → PROD`.

## Notes pour ce prototype

- Prototype front-end sans backend : les branches `feature/*` ne déclenchent aucun CI ; le workflow décrit ci-dessus structure le cycle de contribution du code.
- Le state de la démo est en mémoire (`PortalProvider`) et se réinitialise au rechargement de page.