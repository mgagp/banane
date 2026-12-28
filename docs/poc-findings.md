# Résultats de la preuve de concept (2026-12-28)

Test : centre-ville de Montréal (45.5017, -73.5673), rayon 15 km, code postal H2X1Y4.

## 1. Épiceries dans un rayon — OK
OpenStreetMap / Overpass : gratuit, sans clé. 478 épiceries trouvées en une requête (IGA 49, Metro 42, Maxi 41, Super C 23, Provigo 10…). Il faut envoyer un User-Agent explicite (sinon 406). Position par IP (ipwho.is) fonctionne en repli ; code postal par Nominatim.

## 2. Prix des bananes — faisable, avec réserves
Flipp (`backflipp.wishabi.com`, API non officielle utilisée par le site de circulaires) répond sans clé :
- Recherche d'items : `/flipp/items/search?locale=fr-ca&postal_code=…&q=bananes` → prix, unité, validité, nom du marchand.
- Les grandes bannières (IGA, Metro, Maxi, Provigo, Walmart…) sont bien indexées (confirmé avec « pommes »).
- Résultat réel : seulement des petits marchés avaient des bananes en circulaire cette semaine (Supermarché PA 0,69 $/lb, Vie En Vert 0,69 $/lb). Les circulaires IGA, Metro, Maxi, Super C, Provigo et Walmart (parcourues item par item) n'avaient aucune banane. Cohérent avec le concept : on trouve un *spécial*, il n'y en a pas toujours.

## Risques
- API Flipp non documentée et sans garantie : peut changer ou être restreinte ; conditions d'utilisation à vérifier avant toute publication. Prévoir un repli.
- Pas de prix régulier : une banane non en spécial est invisible. Les sites des bannières seraient la piste suivante (à évaluer, en respectant leurs règles).
- Le filtre de noms (exclure plantain, collations « saveur banane »…) est heuristique.

## Suite proposée
1. Décider si on veut aussi le prix régulier, ou seulement les spéciaux.
2. Vérifier le CORS depuis un navigateur pour trancher proxy ou non.
3. Maquette banane dans l'esprit de Whack-a-Mute.
