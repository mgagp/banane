// Logique pure : format prices.json, rattachement OSM, choix du prix, tris.
export type Price = {
  kind: 'regular' | 'special'
  perLb: number
  perKg: number
  validFrom?: string
  validTo?: string
  checkedAt: string
  source?: string
  confidence: 'high' | 'medium' | 'low'
  note?: string
}
export type Chain = {
  id: string
  name: string
  osmBrands: string[]
  scope?: { province?: string; fsaPrefixes?: string[] }
  prices: Price[]
}
export type PriceFile = { schemaVersion: number; product: string; currency: string; generatedAt: string; chains: Chain[] }
export type Store = { name: string; alt?: string; lat: number; lon: number; addr: string; dist: number }
export type Row = { chain: Chain; price: Price | null; stale: boolean; store: Store; stores: number }

export const norm = (s: string): string =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

export function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const t = (x: number) => (x * Math.PI) / 180
  const h = Math.sin(t(lat2 - lat1) / 2) ** 2 + Math.cos(t(lat1)) * Math.cos(t(lat2)) * Math.sin(t(lon2 - lon1) / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}

export const daysBetween = (a: string, b: string): number => Math.round((Date.parse(b) - Date.parse(a)) / 864e5)

/** Vrai si `brand` apparaît comme suite de mots entiers dans `name` (« Supermarché PA du Parc » ~ « PA »). */
export function brandInName(brand: string, name: string): boolean {
  if (brand.length < 2) return false
  return ` ${norm(name)} `.includes(` ${brand} `)
}

export function scopeMatches(chain: Chain, postal?: string): boolean {
  const fsa = chain.scope?.fsaPrefixes
  if (!fsa) return true
  if (!postal) return false
  return fsa.some((p) => postal.toUpperCase().replace(/\s/g, '').startsWith(p.toUpperCase()))
}

/** Prix applicable aujourd'hui (règles de docs/data-format.md). */
export function pickPrice(chain: Chain, today: string): { price: Price; stale: boolean } | null {
  const ok = chain.prices
    .filter((p) => daysBetween(p.checkedAt, today) <= 30)
    .filter((p) => p.kind === 'regular' || (!!p.validFrom && !!p.validTo && p.validFrom <= today && today <= p.validTo))
    .sort((a, b) => a.perLb - b.perLb)
  const price = ok[0]
  return price ? { price, stale: daysBetween(price.checkedAt, today) > 14 } : null
}

export function buildRows(file: PriceFile, stores: Store[], today: string, postal?: string): Row[] {
  const rows: Row[] = []
  for (const chain of file.chains) {
    if (!scopeMatches(chain, postal)) continue
    const brands = chain.osmBrands.map(norm)
    const mine = stores.filter((s) => brands.some((b) => brandInName(b, s.name) || (!!s.alt && brandInName(b, s.alt)))).sort((a, b) => a.dist - b.dist)
    if (!mine.length) continue
    const picked = pickPrice(chain, today)
    rows.push({ chain, price: picked?.price ?? null, stale: picked?.stale ?? false, store: mine[0], stores: mine.length })
  }
  return rows
}

export type SortMode = 'price' | 'dist'
export function sortRows(rows: Row[], mode: SortMode): Row[] {
  const hasP = (r: Row) => (r.price ? 0 : 1)
  const byPrice = (a: Row, b: Row) => hasP(a) - hasP(b) || (a.price && b.price ? a.price.perLb - b.price.perLb : 0) || a.store.dist - b.store.dist
  const byDist = (a: Row, b: Row) => a.store.dist - b.store.dist || hasP(a) - hasP(b) || (a.price && b.price ? a.price.perLb - b.price.perLb : 0)
  return [...rows].sort(mode === 'price' ? byPrice : byDist)
}

export const bestRow = (rows: Row[]): Row | undefined => sortRows(rows, 'price').find((r) => r.price)

/** Ligne d'économie : 3 lb au moins cher plutôt qu'au plus cher. Vide s'il n'y a rien à comparer. */
export function savingsLine(rows: Row[]): string {
  const priced = sortRows(rows, 'price').filter((r) => r.price)
  const first = priced[0], last = priced[priced.length - 1]
  if (!first || !last || first === last) return ''
  const cents = Math.round((last.price!.perLb - first.price!.perLb) * 3 * 100)
  if (cents <= 0) return ''
  const amount = cents < 100 ? `${cents} ¢` : `${(cents / 100).toFixed(2).replace('.', ',')} $`
  return `Quantité de 3 lb chez ${first.chain.name} plutôt que chez ${last.chain.name} : ${amount} d'économisés.`
}
