// Valide public/prices.json avec le même schéma que le site. Utilisé en CI avant toute mise en ligne :
// un fichier de prix invalide ne doit jamais être publié.
import { readFile } from 'node:fs/promises'

const file = process.argv[2] ?? 'public/prices.json'
// Charge src/schema.ts (TypeScript) sans étape de build séparée : Node 26 sait lire le TypeScript.
const { priceFileSchema } = await import(new URL('../src/schema.ts', import.meta.url))
const result = priceFileSchema.safeParse(JSON.parse(await readFile(file, 'utf8')))
if (!result.success) {
  console.error(`✖ ${file} invalide :`)
  for (const i of result.error.issues) console.error(`  - ${i.path.join('.') || '(racine)'} : ${i.message}`)
  process.exit(1)
}
console.log(`✔ ${file} valide (${result.data.chains.length} bannières, généré le ${result.data.generatedAt})`)
