import './style.css'
import { bestRow, buildRows, daysBetween, sortRows, type PriceFile, type Row, type SortMode, type Store } from './core.ts'
import { demoStores, fetchStores, locate, type Place } from './geo.ts'

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const params = new URLSearchParams(location.search)
const fmtMoney = (n: number) => n.toFixed(2).replace('.', ',') + ' $'
const fmtKm = (n: number) => n.toFixed(1).replace('.', ',') + ' km'
const fmtDate = (iso: string) => new Date(iso.length === 10 ? iso + 'T12:00' : iso).toLocaleDateString('fr-CA', { day: 'numeric', month: 'long' })
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)
const today = new Date().toLocaleDateString('sv-SE') // AAAA-MM-JJ local

let mode: SortMode = 'price'
let rows: Row[] = []

function render(): void {
  $('s-price').setAttribute('aria-pressed', String(mode === 'price'))
  $('s-dist').setAttribute('aria-pressed', String(mode === 'dist'))
  const best = bestRow(rows)
  $('list').innerHTML = sortRows(rows, mode).map((r, i) => {
    const { chain: c, price: p, store: s } = r
    const near = `${esc(s.addr)}`
    if (!p) return `<li class="na"><div class="rank">?</div><div><p class="name">${esc(c.name)}</p><p class="meta">Prix non disponible pour l'instant${near ? ' · ' + near : ''}</p></div><div class="price"><span class="dist">${fmtKm(s.dist)}</span></div></li>`
    const isBest = best?.chain.id === c.id
    const tags = [
      p.kind === 'special' ? '<span class="tag t-sp">SPÉCIAL</span>' : '<span class="tag t-rg">PRIX RÉGULIER</span>',
      p.confidence !== 'high' ? '<span class="tag t-lo">À CONFIRMER</span>' : '',
      r.stale ? '<span class="tag t-old">PÉRIMÉ</span>' : '',
    ].join('')
    const until = p.kind === 'special' && p.validTo ? ` · jusqu'au ${fmtDate(p.validTo)}` : ''
    const src = p.source?.startsWith('http') ? ` · <a href="${esc(p.source)}" target="_blank" rel="noopener">source</a>` : ''
    return `<li class="${isBest ? 'best' : ''}"><div class="rank">${i + 1}</div>
      <div><p class="name">${esc(c.name)}${isBest ? ' 🍌 le plus avantageux' : ''}</p>
      <p class="meta">${tags}${near}${until}</p>
      <p class="meta">relevé le ${fmtDate(p.checkedAt)}${p.note ? ' · ' + esc(p.note) : ''}${src}${r.stores > 1 ? ` · ${r.stores} succursales` : ''}</p></div>
      <div class="price">${fmtMoney(p.perLb)}/lb<small>${fmtMoney(p.perKg)}/kg</small><span class="dist">${fmtKm(s.dist)}</span></div></li>`
  }).join('')
  const priced = sortRows(rows, 'price').filter((r) => r.price)
  const first = priced[0], last = priced[priced.length - 1]
  $('joke').textContent = first && last && first !== last
    ? `Un régime de 3 lb chez ${first.chain.name} plutôt que chez ${last.chain.name} : ${((last.price!.perLb - first.price!.perLb) * 3).toFixed(2).replace('.', ',')} $ d'économisés. Un régime qui paie, ça se peut.`
    : ''
}

function msg(text: string, err = false): void {
  $('msg').innerHTML = text ? `<p class="msg${err ? ' err' : ''}">${text}</p>` : ''
}

async function load(place: Place): Promise<void> {
  const radius = Number($<HTMLSelectElement>('radius').value)
  $('list').innerHTML = '<li style="display:block"><p class="loading">🍌</p></li>'
  try {
    const file: PriceFile = await (await fetch(`${import.meta.env.BASE_URL}prices.json`)).json()
    if (file.schemaVersion !== 1) throw new Error('format de prix inconnu')
    $('upd').textContent = fmtDate(file.generatedAt)
    const stores: Store[] = params.has('demo') ? demoStores() : await fetchStores(place, radius)
    rows = buildRows(file, stores, today, place.postal)
    msg(rows.length ? (place.approx ? 'Position approximative (par IP). Autorise la localisation du navigateur pour de meilleurs résultats.' : '') : `Aucune des bannières suivies dans ${radius} km. Essaie un rayon plus grand.`)
    if (daysBetween(file.generatedAt.slice(0, 10), today) > 14) msg('Les prix ne sont pas tout frais : le fichier date de plus de 14 jours.')
    render()
  } catch (e) {
    rows = []; $('list').innerHTML = ''
    msg(`Impossible de charger les données (${esc(String((e as Error).message))}). Réessaie dans un instant.`, true)
  }
}

async function main(): Promise<void> {
  $('s-price').onclick = () => { mode = 'price'; render() }
  $('s-dist').onclick = () => { mode = 'dist'; render() }
  const place = params.has('demo') ? { lat: 45.5017, lon: -73.5673, label: 'Montréal (démo)', postal: 'H2X1Y4', approx: false } : await locate(params)
  $('loc').textContent = place.label
  $<HTMLSelectElement>('radius').onchange = () => void load(place)
  await load(place)
}
void main()
