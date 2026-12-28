import { distanceKm, type Store } from './core.ts'

export type Place = { lat: number; lon: number; label: string; postal?: string; approx: boolean }
const DEFAULT: Place = { lat: 45.5017, lon: -73.5673, label: 'Montréal (par défaut)', approx: true }

const getJson = async (url: string, init?: RequestInit) => {
  const r = await fetch(url, init)
  if (!r.ok) throw new Error(`${r.status} ${url}`)
  return r.json()
}

function browserPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('no geolocation'))
    navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 8000, maximumAge: 3600_000 })
  })
}

async function postalOf(lat: number, lon: number): Promise<{ postal?: string; city?: string }> {
  try {
    const key = `banane:postal2:${lat.toFixed(2)},${lon.toFixed(2)}`
    const hit = sessionStorage.getItem(key)
    if (hit) return JSON.parse(hit)
    const r = await getJson(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&lat=${lat}&lon=${lon}`)
    const out = { postal: (r.address?.postcode as string | undefined)?.replace(/\s/g, ''), city: (r.address?.city || r.address?.town || r.address?.municipality) as string | undefined }
    sessionStorage.setItem(key, JSON.stringify(out))
    return out
  } catch {
    return {}
  }
}

/** Position : navigateur → IP → Montréal par défaut. `?lat=&lon=` force une position. */
export async function locate(params: URLSearchParams): Promise<Place> {
  let p: Place | null = null
  const lat = Number(params.get('lat')), lon = Number(params.get('lon'))
  if (lat && lon) p = { lat, lon, label: '', approx: false }
  if (!p) {
    try {
      const g = await browserPosition()
      p = { lat: g.coords.latitude, lon: g.coords.longitude, label: '', approx: false }
    } catch { /* refus ou indisponible : repli IP */ }
  }
  if (!p) {
    try {
      const g = await getJson('https://ipwho.is/')
      if (g.success) p = { lat: g.latitude, lon: g.longitude, label: g.city ?? '', postal: g.postal, approx: true }
    } catch { /* repli défaut */ }
  }
  if (!p) return DEFAULT
  const info = await postalOf(p.lat, p.lon)
  return { ...p, postal: info.postal ?? p.postal, label: info.city || p.label || 'Votre position' }
}

type OsmEl = { lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> }

/** Épiceries OSM dans le rayon, avec cache local d'une heure. */
export async function fetchStores(place: Place, radiusKm: number): Promise<Store[]> {
  const key = `banane:osm:${place.lat.toFixed(2)},${place.lon.toFixed(2)}:${radiusKm}`
  let els: OsmEl[] | null = null
  try {
    const c = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (c && Date.now() - c.t < 3600_000) els = c.els
  } catch { /* cache illisible */ }
  if (!els) {
    const q = `[out:json][timeout:30];nwr["shop"~"^(supermarket|greengrocer)$"](around:${radiusKm * 1000},${place.lat},${place.lon});out center tags 1000;`
    const d = await getJson('https://overpass-api.de/api/interpreter', { method: 'POST', body: new URLSearchParams({ data: q }) })
    els = d.elements as OsmEl[]
    try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), els })) } catch { /* quota */ }
  }
  return els.flatMap((e) => {
    const lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon, t = e.tags ?? {}
    if (lat == null || lon == null) return []
    const addr = [t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' ')
    return [{ name: t.brand ?? t.name ?? '', alt: t.name, lat, lon, addr: addr || '', dist: distanceKm(place.lat, place.lon, lat, lon) }]
  }).filter((s) => s.dist <= radiusKm)
}

/** Données factices pour `?demo` (tests hors-ligne). */
export function demoStores(): Store[] {
  const mk = (name: string, dist: number, addr: string): Store => ({ name, lat: 0, lon: 0, dist, addr })
  return [mk('Super C', 4.8, 'Rue Jean-Talon E.'), mk('Maxi', 2.9, 'Boul. Saint-Laurent'), mk('Metro', 1.2, 'Rue Saint-Denis'), mk('IGA', 0.8, 'Rue Rachel E.'), mk('Supermarché PA', 3.2, 'Av. du Parc')]
}
