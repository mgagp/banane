# Spécifications — Banane (v0, brouillon)

## But
Au lancement, sans rien configurer : repérer les épiceries dans un rayon (15 km par défaut, paramétrable), obtenir le prix actuel des bananes pour quelques-unes, afficher une courte liste de mini-fiches triée par prix.

## Hors portée
Comptes, panier, historique, exhaustivité, autres produits (le produit cible pourrait devenir un paramètre plus tard). Best effort assumé.

## Flux
1. Position : géolocalisation du navigateur, repli sur IP, repli sur saisie du code postal.
2. Épiceries : OpenStreetMap via Overpass (`shop=supermarket|greengrocer`), cache local.
3. Prix : circulaires hebdomadaires via Flipp (API non documentée), appariées aux bannières trouvées à l'étape 2.
4. Affichage : mini-fiche par épicerie (bannière, prix et unité, spécial ou régulier, validité, distance, adresse), « meilleur prix » mis en évidence. Deux tris seulement : par prix, par distance. Si aucun prix : message humoristique, pas d erreur.

## Direction artistique
Thème banane (jaunes éclatés, contrastes forts), ton absurde et léger, comme Whack-a-Mute. Palette de départ à reprendre de Whack-a-Mute (violet #8900ff, ambre #f59e0b, vert #16a34a, rouge #dc2626).

## Pile
TypeScript + Vite, navigateur desktop. Appels réseau côté client si CORS le permet, sinon petit proxy sans état (à trancher après la POC). Déploiement et suivi à calquer sur Whack-a-Mute.

## Règles de bonne conduite
User-Agent explicite, cache (≥ 1 h pour Overpass, ≥ 6 h pour les circulaires), pas de requêtes en rafale, respect de robots.txt/conditions pour tout scraping futur. Voir les risques dans poc-findings.md.

## Questions ouvertes
- CORS de Flipp et Overpass depuis un navigateur ?
- Prix régulier (hors spécial) : nécessaire ? Sources possibles : sites des bannières (à examiner conditions d'utilisation).
- Application mobile plus tard, ou web seulement ?

## Décision 2026-12-28 (Marc)
Les prix viennent d'un fichier (`prices.json`, voir [data-format.md](data-format.md)) ; les épiceries viennent d'OpenStreetMap. L'automatisme qui remplit le fichier est un sous-projet séparé, tenu par Marc. Une republication du site suffit pour prendre en compte un fichier mis à jour. Prochaine étape : go/no-go sur la maquette.

## Décisions 2026-12-28 (Marc, suite)
- Nom du projet : **Banane**. Déploiement sur **GitHub Pages**, comme Whack-a-Mute, qui reste la référence pour le déploiement, le suivi et la documentation.
- Texte d'économie : « Quantité de 3 lb chez X plutôt que chez Y : 60 ¢ d'économisés. » Pas de phrase humoristique en plus ; « régime » ne se dit pas au Québec.
