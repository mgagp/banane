# Banane — instructions pour Claude Code

Petit site humoristique : le meilleur prix des bananes près de soi (épiceries OpenStreetMap + fichier de prix). Public, hébergé sur GitHub Pages, sans serveur.

## Sources de vérité
- [docs/spec.md](docs/spec.md) : ce que fait le site. [docs/data-format.md](docs/data-format.md) : format de `public/prices.json`. [docs/poc-findings.md](docs/poc-findings.md) : ce qui a été essayé pour les prix, et pourquoi.
- Référence visuelle : [design/maquette-v1.html](design/maquette-v1.html). Reprendre sa palette, ses formes et la banane bien en évidence. Ton : humour léger, québécois (ex. « quantité de 3 lb », jamais « régime »).
- Référence de méthode : le projet frère Whack-a-Mute (github.com/mgagp/whack-a-mute) pour le déploiement, le suivi et la documentation.

## Règles
- `src/core.ts` est pur (aucun DOM) et couvert par `src/core.test.ts`. Le format du fichier de prix vit dans `src/schema.ts` (Zod) ; changer le format = changer `schemaVersion`, la doc et les tests.
- Les prix ne sont **pas** récupérés par ce dépôt : un automatisme séparé produit `public/prices.json`. Ne pas contourner les blocages de sites d'épicerie (403, robots.txt) ; voir poc-findings.
- Avant de dire qu'une tâche est terminée : `pnpm typecheck`, `pnpm test`, `pnpm prices:check`, `pnpm build`.
- Le dépôt est public : rien de personnel ni de secret.

## Git
- `main` met le site en ligne (après vérification). Une branche et une PR par changement ; Marc décide de la fusion.
- Commits courts, en français.
