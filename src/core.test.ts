import { test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { priceFileSchema } from './schema.ts'
import { savingsLine, brandInName, buildRows, sortRows, pickPrice, norm, bestRow, type PriceFile, type Store } from './core.ts'

const file: PriceFile = {
  schemaVersion: 1, product: 'banane', currency: 'CAD', generatedAt: '2026-12-28T00:00:00Z',
  chains: [
    { id: 'a', name: 'A', osmBrands: ['Super C'], prices: [{ kind: 'regular', perLb: 0.79, perKg: 1.74, checkedAt: '2026-12-28', confidence: 'high' }] },
    { id: 'b', name: 'B', osmBrands: ['Metro'], prices: [{ kind: 'regular', perLb: 0.89, perKg: 1.96, checkedAt: '2026-12-01', confidence: 'medium' }, { kind: 'special', perLb: 0.5, perKg: 1.1, validFrom: '2026-12-20', validTo: '2026-12-27', checkedAt: '2026-12-20', confidence: 'high' }] },
    { id: 'c', name: 'C', osmBrands: ['IGA'], prices: [] },
    { id: 'd', name: 'D', osmBrands: ['PA'], scope: { fsaPrefixes: ['H2'] }, prices: [{ kind: 'special', perLb: 0.69, perKg: 1.52, validFrom: '2026-12-28', validTo: '2027-01-04', checkedAt: '2026-12-28', confidence: 'high' }] },
  ],
}
const st = (name: string, dist: number): Store => ({ name, lat: 0, lon: 0, addr: '', dist })
const stores = [st('Super C', 5), st('Métro', 1), st('metro', 3), st('IGA', 0.5), st('PA', 4), st('Autre', 0.1)]

test('rattachement par mots entiers', () => {
  expect(brandInName('pa', 'Supermarché PA du Parc')).toBe(true)
  expect(brandInName('pa', "Lipa's")).toBe(false)
  expect(brandInName('metro', 'Supermarché Metro Mont-Royal')).toBe(true)
})
test('norm retire accents et casse', () => expect(norm('Métro Plus')).toBe('metro plus'))
test('spécial expiré ignoré, régulier de 27 jours gardé mais périmé', () => {
  const p = pickPrice(file.chains[1], '2026-12-28')!
  expect(p.price.kind).toBe('regular'); expect(p.stale).toBe(true)
})
test('régulier de plus de 30 jours ignoré', () => expect(pickPrice(file.chains[1], '2027-01-15')).toBe(null))
test('rattachement OSM, plus proche succursale, portée par code postal', () => {
  const rows = buildRows(file, stores, '2026-12-28', 'H2X1Y4')
  expect(rows.map((r) => r.chain.id).sort()).toEqual(['a', 'b', 'c', 'd'])
  expect(rows.find((r) => r.chain.id === 'b')!.store.dist).toBe(1)
  expect(buildRows(file, stores, '2026-12-28', 'J7V7K2').some((r) => r.chain.id === 'd')).toBe(false)
  expect(buildRows(file, stores, '2026-12-28').some((r) => r.chain.id === 'd')).toBe(false)
})
test('tri par prix : sans prix à la fin ; tri par distance', () => {
  const rows = buildRows(file, stores, '2026-12-28', 'H2X1Y4')
  expect(sortRows(rows, 'price').map((r) => r.chain.id)).toEqual(['d', 'a', 'b', 'c'])
  expect(sortRows(rows, 'dist').map((r) => r.chain.id)).toEqual(['c', 'b', 'd', 'a'])
  expect(bestRow(rows)!.chain.id).toBe('d')
})

test("économie : 3 lb, en sous sous un dollar", () => {
  const rows = buildRows(file, stores, '2026-12-28', 'H2X1Y4')
  expect(savingsLine(rows)).toBe("Quantité de 3 lb chez D plutôt que chez B : 60 ¢ d'économisés.")
})
test('économie : rien à comparer avec un seul prix', () => {
  expect(savingsLine(buildRows({ ...file, chains: [file.chains[0]] }, stores, '2026-12-28'))).toBe('')
})
test('prices.json livré est valide', () => {
  const r = priceFileSchema.safeParse(JSON.parse(readFileSync('public/prices.json', 'utf8')))
  expect(r.success).toBe(true)
})
test('schéma : spécial sans dates et id en double refusés', () => {
  const bad = { ...file, chains: [file.chains[0], { ...file.chains[0], prices: [{ kind: 'special', perLb: 1, perKg: 2, checkedAt: '2026-12-28', confidence: 'high' }] }] }
  const r = priceFileSchema.safeParse(bad)
  expect(r.success).toBe(false)
})
