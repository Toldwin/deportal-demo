# Research & décisions techniques

## 1. Framework de build

**Décision** : Vite + React + TypeScript.

**Rationale** : démarrage instantané, build de production rapide, aucune
configuration serveur. Adapté à un prototype front-end jetable mais soigné.

**Alternatives** : Next.js (inutile sans SSR/backend), CRA (déprécié).

## 2. Gestion d'état

**Décision** : Context React unique (`PortalProvider`) avec reducers implicites
via `setState` fonctionnel.

**Rationale** : le graphe d'état est simple (projets, composants, toasts). Un
store externe ajouterait une dépendance sans bénéfice démontrable.

**Conséquences** : les timers asynchrones sont déclenchés depuis le provider ;
il faut éviter les mises à jour après démontage (le provider vit toute la
session, donc risque nul en pratique).

## 3. Routage

**Décision** : `react-router-dom` avec `BrowserRouter` et routes déclaratives.

**Rationale** : URLs de démonstration stables (`/projects`, `/components`,
`/component-cockpit`, `/environments`, `/deployments`), navigation latérale
active, garde de route simple côté client.

## 4. Styling

**Décision** : Tailwind CSS 3.4 avec palette personnalisée et classes
utilitaires ; composants de bouton/badge/carte pour la réutilisation.

**Rationale** : vitesse d'itération, cohérence, pas de CSS-in-JS. Les rares
animations et le scrollbar sont définis dans `index.css`.

## 5. Typographies

**Décision** : Inter via Google Fonts + JetBrains Mono via Google Fonts, avec
piles de secours (`ui-sans-serif`, `ui-monospace`) si le réseau est indisponible.

## 6. YAML & diffs

**Décision** : génération de chaînes YAML et coloriseur React maison ;
diff de promotion construit à partir des paramètres d'environnement.

**Rationale** : éviter Monaco/CodeMirror (lourds) et une librairie de diff pour
un besoin de démonstration. Le rendu reste lisible et fidèle.

## 7. Simulateur d'asynchronisme

**Décision** : `setTimeout` entre 350 et 4 500 ms selon l'action ; toasts et
badges pour matérialiser les états intermédiaires.

**Rationale** : crédibilité du parcours sans backend. Les durées sont assez
courtes pour une démo, assez longues pour percevoir les transitions.

## 8. Accessibilité

**Décision** : éléments natifs, labels explicites, gestion Échap, `aria-live`
sur les toasts, tooltip du verrou accessible via `aria-describedby`.

**Limites connues** : pas de focus trap complet dans les modales (prototype) ;
le focus initial et la fermeture clavier sont couverts.

## 9. Données mockées

**Décision** : centralisation dans `mockData.ts` ; les configurations GitOps
sont dérivées des environnements via `lib/deploy.ts` pour garantir la cohérence
des versions entre Cockpit et Déploiement.

**Conséquences** : une nouvelle version saisie dans le Cockpit se refléterait
dans les values, ce qui renforce la démonstration.

## 10. Tests

**Décision** : build TypeScript + scénarios manuels documentés. Pas de Vitest
ajouté pour ce livrable.

**Rationale** : l'objectif est un prototype visuel ; les contrats UI et la
checklist manuelle couvrent les parcours. Une suite de tests pourra être ajoutée
sans modifier l'architecture.
