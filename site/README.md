# Site Banane

TypeScript + Vite (comme Whack-a-Mute), sans framework.

```powershell
npm install
npm run dev        # http://localhost:5173  (?demo = données factices, ?lat=..&lon=.. = position forcée)
npm test           # logique pure (src/core.ts)
npm run build      # dist/
```

- Position : navigateur → IP → Montréal. Épiceries : OpenStreetMap (Overpass), cache local 1 h.
- Prix : `public/prices.json`, format dans [../docs/data-format.md](../docs/data-format.md). Le remplacer puis republier suffit.
