# DevPortal Platform Engineering — Constitution

**Version**: 1.0.0  
**Ratification**: 2026-12-14  
**Dernière amendement**: 2026-12-14

## Préambule

Cette constitution encadre le prototype **DevPortal // Platform Engineering**, portail
développeur interne destiné à démontrer les Golden Paths d'une plateforme
d'ingénierie. Le prototype est volontairement front-end uniquement : il doit
pouvoir être lancé localement sans backend, base de données ni infrastructure.

## Article I — Démonstrabilité avant tout

1. Chaque parcours critique doit être réalisable de bout en bout dans le
   navigateur, sans dépendance externe.
2. Toutes les données sont mockées et conservées **en mémoire** pendant la
   session. Aucun appel réseau métier ne doit être nécessaire au fonctionnement.
3. Les actions simulées (provisionnement, rollout, création de MR, synchro
   GitOps) doivent produire un retour visuel immédiat et crédible.

## Article II — Fidélité d'interface

1. L'interface suit une direction artistique « Enterprise Portal » professionnelle,
   claire : fond quasi blanc `slate-50`, cartes et panneaux blancs bordurés
   `slate-200` avec ombre douce, texte ardoise foncé, accents cyan et indigo
   sur surfaces claires.
2. Le vocabulaire technique (repos, versions, tags, namespaces, CVE, manifests)
   utilise une police monospace lisible.
3. Les états sémantiques sont explicites et cohérents :
   - émeraude : sain / synchronisé / conforme ;
   - ambre : avertissement / dérive / en cours ;
   - rose : critique / blocage / vulnérabilité.

## Article III — Modularité et lisibilité

1. Le code est organisé par domaine : `layout`, `ui`, `projects`, `components`,
   `cockpit`, `deployments`, `store`, `data`, `lib`.
2. Les composants de présentation ne contiennent pas de logique de données
   complexe ; l'état global vit dans un provider dédié.
3. TypeScript strict est la norme. Aucun `any` non justifié.

## Article IV — Contexte global cohérent

1. Un projet actif et un composant actif constituent le contexte global.
2. Le Cockpit Composant est verrouillé tant qu'aucun composant n'est actif.
3. Changer de projet désélectionne un composant qui n'appartient pas au nouveau
   projet.
4. La désélection d'un composant reverrouille immédiatement le Cockpit.

## Article V — Accessibilité et ergonomie

1. Tous les contrôles interactifs sont utilisables au clavier et possèdent un
   libellé accessible.
2. Les modales piègent le focus autant que possible, se ferment via `Échap` et
   possèdent un bouton de fermeture explicite.
3. Les couleurs ne sont jamais le seul véhicule d'une information : chaque
   badge associe une icône ou un texte.
4. Le contenu reste lisible à partir de 1024 px ; les grilles se replient sur
   mobile.

## Article VI — Performance et sobriété

1. Le bundle reste léger : React, Tailwind CSS, Lucide et React Router
   uniquement.
2. Aucune librairie de graphiques ou d'éditeur de code n'est nécessaire : les
   jauges, barres et aperçus YAML sont natifs.
3. Les animations sont courtes (< 500 ms) et respectent
   `prefers-reduced-motion`.

## Portes de qualité

- `npm run build` passe sans erreur TypeScript.
- Aucun écran vide sans état explicite (verrou, absence de données, chargement).
- Chaque action simulée expose un feedback (toast, badge, timeline).
- Les données par défaut couvrent les deux projets et les cinq composants
  décrits dans la spécification.
