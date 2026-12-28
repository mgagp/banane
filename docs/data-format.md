# Format du fichier de prix (`prices.json`, schemaVersion 1)

Le site lit ce fichier ; un sous-projet séparé (à la charge de Marc) le produit. Les épiceries viennent d'OpenStreetMap, les prix de ce fichier. Les deux se rejoignent par la bannière (`osmBrands` ↔ `brand`/`name` OSM). Exemple complet : [`data/prices.sample.json`](../data/prices.sample.json).

## Racine
| Champ | Type | Notes |
|---|---|---|
| `schemaVersion` | entier | 1 |
| `product` | texte | `"banane"` (permet de réutiliser le site pour un autre produit) |
| `currency` | texte | `"CAD"` |
| `generatedAt` | date-heure ISO | affiché comme « mis à jour le … » |
| `chains` | liste | une entrée par bannière |

## `chains[]`
| Champ | Type | Notes |
|---|---|---|
| `id` | texte | identifiant stable (`super-c`) |
| `name` | texte | nom affiché |
| `osmBrands` | liste de texte | noms OSM à rattacher à cette bannière (comparaison sans accents ni casse) |
| `scope` | objet | où le prix vaut : `{"province":"QC"}` ou `{"fsaPrefixes":["H2","H3"]}` (3 premiers caractères du code postal). Absent = partout |
| `prices` | liste | zéro, un ou plusieurs prix ; vide = « prix non disponible » |

## `prices[]`
| Champ | Type | Notes |
|---|---|---|
| `kind` | `"regular"` \| `"special"` | |
| `perLb`, `perKg` | nombre | les deux fournis (le site affiche les deux) ; `perLb` sert au tri |
| `validFrom`, `validTo` | date `AAAA-MM-JJ` | spéciaux seulement ; `validTo` inclus |
| `checkedAt` | date | quand le prix a été relevé ; affichée à côté du prix |
| `source` | URL ou `"flipp"` | d'où vient le prix ; lien affiché |
| `confidence` | `"high"` \| `"medium"` \| `"low"` | `low` : affiché en grisé avec « à confirmer » |
| `note` | texte, optionnel | courte précision |

## Règles de lecture côté site
1. Pour chaque bannière présente dans le rayon et dont le `scope` convient, prendre le prix applicable : un `special` dont la période inclut aujourd'hui s'il est moins cher que le `regular`, sinon le `regular`.
2. Un prix dont `checkedAt` a plus de 14 jours est marqué « périmé » ; plus de 30 jours, ignoré.
3. Bannière sans prix : fiche « prix non disponible », toujours listée à la fin.
4. Deux tris seulement : **meilleur prix** (`perLb` croissant, distance en départage) et **plus proche** (distance croissante, prix en départage). Chaque fiche affiche la succursale OSM la plus proche de la bannière.
5. Toute entrée inconnue est ignorée (le fichier peut s'enrichir sans casser le site).
