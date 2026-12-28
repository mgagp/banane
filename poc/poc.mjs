// Banane — preuve de concept : épiceries dans un rayon + prix des bananes (circulaires Flipp).
// Usage: node poc/poc.mjs [--lat 45.5 --lon -73.56] [--radius 15] [--postal H2X1Y4]
// Sans lat/lon : géolocalisation approximative par IP. Node 18+, aucune dépendance.
const UA = 'banane-poc/0.1 (projet perso, test de faisabilité)';
const args = Object.fromEntries(process.argv.slice(2).reduce((a, x, i, r) => (x.startsWith('--') ? [...a, [x.slice(2), r[i + 1]]] : a), []));
const radiusKm = Number(args.radius ?? 15);
const norm = s => (s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const getJson = async (url, opts = {}) => {
  const r = await fetch(url, { ...opts, headers: { 'User-Agent': UA, ...(opts.headers ?? {}) } });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json();
};
const km = (a, b, c, d) => { const R = 6371, t = x => x * Math.PI / 180, h = Math.sin(t(c - a) / 2) ** 2 + Math.cos(t(a)) * Math.cos(t(c)) * Math.sin(t(d - b) / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };

// 1. Position
let lat = Number(args.lat), lon = Number(args.lon), ville = '';
if (!lat || !lon) { const g = await getJson('https://ipwho.is/'); ({ latitude: lat, longitude: lon, city: ville } = g); }
console.log(`Position : ${lat.toFixed(4)}, ${lon.toFixed(4)} ${ville} — rayon ${radiusKm} km`);

// 2. Épiceries (OpenStreetMap / Overpass)
const q = `[out:json][timeout:30];nwr["shop"~"^(supermarket|greengrocer)$"](around:${radiusKm * 1000},${lat},${lon});out center tags 1000;`;
const osm = await getJson('https://overpass-api.de/api/interpreter', { method: 'POST', body: new URLSearchParams({ data: q }) });
const stores = osm.elements.map(e => ({
  name: e.tags.brand ?? e.tags.name ?? '?', lat: e.lat ?? e.center?.lat, lon: e.lon ?? e.center?.lon,
  addr: [e.tags['addr:housenumber'], e.tags['addr:street'], e.tags['addr:city']].filter(Boolean).join(' '),
})).map(s => ({ ...s, dist: km(lat, lon, s.lat, s.lon) })).sort((a, b) => a.dist - b.dist);
const chains = new Map();
for (const s of stores) chains.set(norm(s.name), (chains.get(norm(s.name)) ?? 0) + 1);
console.log(`\n${stores.length} épiceries trouvées. Bannières principales :`, [...chains].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([n, c]) => `${n} (${c})`).join(', '));

// 3. Code postal (nécessaire à Flipp)
let postal = args.postal;
if (!postal) {
  const r = await getJson(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`);
  postal = (r.address?.postcode ?? '').replace(/\s/g, '');
}
if (!postal) throw new Error('Code postal introuvable : passer --postal');
console.log(`Code postal utilisé : ${postal}`);

// 4. Prix (circulaires Flipp, API non documentée)
const items = new Map();
for (const term of ['bananes', 'banane', 'bananas']) {
  const d = await getJson(`https://backflipp.wishabi.com/flipp/items/search?locale=fr-ca&postal_code=${postal}&q=${term}`);
  for (const i of d.items ?? []) items.set(i.id ?? `${i.merchant_name}${i.name}${i.current_price}`, i);
}
const isBanana = i => /banane|banana/i.test(i.name ?? '') && !/plantain|burro|matooke|verte|green|baby|bebe|gaufret|chips|pain|muffin|yogourt|yogurt|barre|bar\b|saveur|gout|flavou?r/i.test(i.name ?? '') && i.current_price;
const hits = [...items.values()].filter(isBanana);
console.log(`\n${items.size} items Flipp, ${hits.length} vraies bananes avec prix :`);
for (const i of hits.sort((a, b) => a.current_price - b.current_price)) {
  const m = norm(i.merchant_name);
  const near = stores.find(s => { const n = norm(s.name); return n.length > 2 && m.length > 2 && (n.includes(m) || m.includes(n)); });
  console.log(`  ${i.current_price.toFixed(2)} $ ${i.post_price_text ?? ''}  ${i.merchant_name}  « ${i.name} »  jusqu'au ${i.valid_to?.slice(0, 10)}` +
    (near ? `  → succursale OSM à ${near.dist.toFixed(1)} km (${near.addr || near.name})` : '  → aucune succursale OSM correspondante dans le rayon'));
}
