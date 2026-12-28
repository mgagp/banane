# 🍌 Banane

Petit site clin d'œil : le meilleur prix des bananes dans les épiceries autour de soi, au poids, avec deux tris seulement — **meilleur prix** ou **plus proche**.

On peut faire un détour pour économiser quelques cents sur un fruit qui coûte déjà presque rien, et en être très fier.

## Comment ça marche
- **Position** : navigateur, sinon IP, sinon Montréal. Rayon au choix (15 km par défaut).
- **Épiceries** : OpenStreetMap (Overpass), cache local d'une heure.
- **Prix** : un petit fichier, [`public/prices.json`](public/prices.json) ([format](docs/data-format.md)). Un automatisme séparé le tient à jour ; le pousser sur `main` republie le site.

## Développer
```powershell
pnpm install
pnpm dev           # http://localhost:5173  (?demo = données factices, ?lat=..&lon=.. = position forcée)
pnpm test          # logique pure (src/core.ts) et format du fichier de prix
pnpm typecheck
pnpm prices:check  # valide public/prices.json
pnpm build
```

## Mise en ligne et suivi (calqués sur Whack-a-Mute)
- **GitHub Pages**, via [`pages.yml`](.github/workflows/pages.yml) : chaque push sur `main` met en ligne, seulement si la vérification passe.
- **Vérification** ([`verification.yml`](.github/workflows/verification.yml)) sur chaque PR : typecheck, tests, validation des prix, build.
- **Dependabot** chaque lundi (PR groupée), rappel mensuel pour pnpm.
- **Prix périmés** : chaque vendredi, une issue s'ouvre si le fichier de prix a plus de 14 jours.

## Documentation
[spec](docs/spec.md) · [format des prix](docs/data-format.md) · [résultats de la preuve de concept](docs/poc-findings.md) · [maquette](design/maquette-v1.html) · [CLAUDE.md](CLAUDE.md)

Le dossier [`poc/`](poc/) garde le script de preuve de concept (`pnpm poc`).

## Licence
MIT.
