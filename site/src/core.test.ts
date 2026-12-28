import test from 'node:test'
import assert from 'node:assert/strict'
import { brandInName, buildRows, sortRows, pickPrice, norm, bestRow, type PriceFile, type Store } from './core.ts'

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
  assert.equal(brandInName('pa', 'Supermarché PA du Parc'), true)
  assert.equal(brandInName('pa', "Lipa's"), false)
  assert.equal(brandInName('metro', 'Supermarché Metro Mont-Royal'), true)
})
test('norm retire accents et casse', () => assert.equal(norm('Métro Plus'), 'metro plus'))
test('spécial expiré ignoré, régulier de 27 jours gardé mais périmé', () => {
  const p = pickPrice(file.chains[1], '2026-12-28')!
  assert.equal(p.price.kind, 'regular'); assert.equal(p.stale, true)
})
test('régulier de plus de 30 jours ignoré', () => assert.equal(pickPrice(file.chains[1], '2027-01-15'), null))
test('rattachement OSM, plus proche succursale, portée par code postal', () => {
  const rows = buildRows(file, stores, '2026-12-28', 'H2X1Y4')
  assert.deepEqual(rows.map((r) => r.chain.id).sort(), ['a', 'b', 'c', 'd'])
  assert.equal(rows.find((r) => r.chain.id === 'b')!.store.dist, 1)
  assert.equal(buildRows(file, stores, '2026-12-28', 'J7V7K2').some((r) => r.chain.id === 'd'), false)
  assert.equal(buildRows(file, stores, '2026-12-28').some((r) => r.chain.id === 'd'), false)
})
test('tri par prix : sans prix à la fin ; tri par distance', () => {
  const rows = buildRows(file, stores, '2026-12-28', 'H2X1Y4')
  assert.deepEqual(sortRows(rows, 'price').map((r) => r.chain.id), ['d', 'a', 'b', 'c'])
  assert.deepEqual(sortRows(rows, 'dist').map((r) => r.chain.id), ['c', 'b', 'd', 'a'])
  assert.equal(bestRow(rows)!.chain.id, 'd')
})
