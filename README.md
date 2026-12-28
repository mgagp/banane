# 🍌 Banane

Petit projet clin d'œil : trouver le bon spécial sur les bananes dans les épiceries autour de soi.
Parce qu'on peut faire un détour pour économiser quelques cents sur un fruit qui coûte déjà presque rien — et en être très fier.

**Statut : preuve de concept terminée, maquette prête pour go/no-go.** Voir [docs/spec.md](docs/spec.md), [docs/data-format.md](docs/data-format.md), [docs/poc-findings.md](docs/poc-findings.md) et [mockup/index.html](mockup/index.html) (ouvrir dans un navigateur).

## Essayer la preuve de concept

Node 18+ requis, aucune dépendance.

```powershell
node poc/poc.mjs                                   # position par IP, rayon 15 km
node poc/poc.mjs --lat 45.5017 --lon -73.5673 --radius 10 --postal H2X1Y4
```

## Site

Voir [site/README.md](site/README.md).

## Référence

Direction artistique, pile technique (TypeScript + Vite, navigateur desktop d'abord), déploiement et suivi :
calqués sur Whack-a-Mute (projet frère).
