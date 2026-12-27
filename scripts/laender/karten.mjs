/**
 * Turns the outlines of Natural Earth (public domain) into the pixel maps of the game "Ländersache".
 *
 *   node scripts/laender/karten.mjs <folder with the GeoJSON files of Natural Earth> [<target folder>]
 *
 * Each map is a grid of COLUMNS × ROWS cells: the outline to guess, all land around it, and the
 * borders between the neighbours. Lines around disputed areas are left out. A map that is already in
 * maps.json stays as it is; to draw it again, take it out of the file first.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [source, target = join(import.meta.dirname, '../../server/src/main/resources/countries')] = process.argv.slice(2)
const COLUMNS = 200, ROWS = 150, FINE = 3
const read = (name) => JSON.parse(readFileSync(join(source, name + '.geojson'), 'utf8')).features
const lines = (name) => readFileSync(join(import.meta.dirname, name), 'utf8').split('\n').filter((l) => l && l[0] !== '#').map((l) => l.split('|'))
const RAD = Math.PI / 180

/** Disputes that are only about a whole country or tiny islands, whose lines may stay. */
const HARMLESS = /^(Belize|Nordborneo|Junagadh|Europa|Olivenza|Dragonja|Gibraltar|Ceuta|Melilla)$/
/** How far apart islands may lie to belong to the shape, in parts of the largest piece's size. */
const REACH = { DEFAULT: 0.22, ID: 0.5, PH: 0.5, BS: 1.2, FJ: 1.2, SB: 1, VU: 1.6, CV: 3, KM: 3, MU: 0.3, TT: 1.5, MT: 1, KN: 1, GQ: 2.2, WS: 1, SG: 0.3, BH: 0.4, GR: 0.35, DK: 0.6, JP: 0.12, PG: 0.4, MY: 0.9, EE: 0.4, NZ: 0.15, 'US-HI': 2, 'DE-HB': 3, AO: 0.2, NO: 0.1, CA: 0.35, GB: 0.2, CL: 0.05, AR: 0.2, AZ: 1, IT: 0.35, ES: 0.2, TL: 0.4, 'US-AK': 0.12, US: 0.05, HR: 0.3 }
/** Places that Natural Earth lacks or knows under another name: longitude, latitude. */
const PLACES = JSON.parse(readFileSync(join(import.meta.dirname, 'orte.json'), 'utf8'))

const vector = ([lon, lat]) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)]
const angle = (a, b) => Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))
const lonLat = (v) => [Math.atan2(v[1], v[0]) / RAD, Math.atan2(v[2], Math.hypot(v[0], v[1])) / RAD]
const norm = (v) => { const l = Math.hypot(...v); return v.map((c) => c / l) }

function parts(features, idOf) {
  return features.flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).map((rings) => {
    const vectors = rings[0].map(vector)
    const middle = norm(vectors.reduce((s, v) => [s[0] + v[0], s[1] + v[1], s[2] + v[2]], [0, 0, 0]))
    return { id: idOf(f), rings, vectors, middle, radius: Math.max(...vectors.map((v) => angle(v, middle))) }
  }))
}

function projection(middle) {
  const [l0, p0] = lonLat(middle).map((d) => d * RAD)
  return ([lon, lat]) => {
    const l = lon * RAD - l0, p = lat * RAD
    const k = Math.sqrt(2 / Math.max(1e-6, 1 + Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l)))
    return [k * Math.cos(p) * Math.sin(l), -k * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l))]
  }
}

const areaOf = ({ rings, middle }) => {
  const at = projection(middle), r = rings[0].map(at)
  return Math.abs(r.reduce((s, [x, y], i) => { const [u, v] = r[(i + 1) % r.length]; return s + x * v - u * y }, 0)) / 2
}

/** The largest piece and every piece that lies close to one already taken. */
function belonging(pieces, reach) {
  const largest = pieces.reduce((a, b) => (areaOf(b) > areaOf(a) ? b : a))
  const taken = [largest], left = new Set(pieces.filter((p) => p !== largest)), limit = reach * 2 * largest.radius
  const thin = (vs) => vs.filter((_, i) => i % Math.ceil(vs.length / 300) === 0)
  for (let i = 0; i < taken.length; i++) for (const p of [...left]) {
    if (angle(p.middle, taken[i].middle) > limit + p.radius + taken[i].radius) continue
    const a = thin(p.vectors)
    if (thin(taken[i].vectors).some((v) => a.some((w) => angle(v, w) < limit))) { taken.push(p); left.delete(p) }
  }
  return taken
}

/** Marks the fine cells inside a piece. */
function fill(cells, piece, at, value) {
  const W = COLUMNS * FINE, H = ROWS * FINE
  const rings = piece.rings.map((r) => r.map(at))
  const rows = Array.from({ length: H }, () => [])
  for (const r of rings) for (let i = 0; i < r.length; i++) {
    const [x, y] = r[i], [u, v] = r[(i + 1) % r.length]
    const from = Math.max(0, Math.ceil(Math.min(y, v) - 0.5)), to = Math.min(H - 1, Math.ceil(Math.max(y, v) - 0.5) - 1)
    for (let row = from; row <= to; row++) rows[row].push(x + ((row + 0.5 - y) * (u - x)) / (v - y))
  }
  rows.forEach((xs, row) => {
    xs.sort((a, b) => a - b)
    for (let i = 0; i + 1 < xs.length; i += 2) for (let c = Math.max(0, Math.ceil(xs[i] - 0.5)); c < Math.min(W, xs[i + 1] - 0.5); c++) cells[row * W + c] = value
  })
}

/** Run lengths row by row, beginning with the cells that are not set. */
function encoded(mask) {
  const runs = []; let value = false, run = 0
  for (const cell of mask) { if (cell === value) run++; else { runs.push(run); value = cell; run = 1 } }
  if (value) runs.push(run)
  return runs.join(' ')
}

function draw(pieces, around, disputed, place, zoom = 1) {
  const middle = norm(pieces.flatMap((p) => p.vectors).reduce((s, v) => [s[0] + v[0], s[1] + v[1], s[2] + v[2]], [0, 0, 0]))
  const raw = projection(middle), points = pieces.flatMap((p) => p.rings[0].map(raw))
  const [x0, x1, y0, y1] = [0, 1].flatMap((i) => [Math.min, Math.max].map((f) => points.reduce((m, p) => f(m, p[i]), points[0][i])))
  const W = COLUMNS * FINE, H = ROWS * FINE
  const scale = zoom * Math.min((W * 0.74) / (x1 - x0), (H * 0.8) / (y1 - y0))
  const at = (p) => { const [x, y] = raw(p); return [W / 2 + (x - (x0 + x1) / 2) * scale, H / 2 + (y - (y0 + y1) / 2) * scale] }
  const reach = Math.hypot(W, H) / scale
  const near = (p) => angle(p.middle, middle) - p.radius < reach && angle(p.middle, middle) < 2.4
  const ids = new Int32Array(W * H), own = new Uint8Array(W * H), open = new Uint8Array(W * H), names = new Map()
  for (const p of around.filter(near)) { if (!names.has(p.id)) names.set(p.id, names.size + 1); fill(ids, p, at, names.get(p.id)) }
  for (const p of disputed.filter(near)) fill(open, p, at, 1)
  for (const p of pieces) fill(own, p, at, 1)
  const outline = [], land = [], id = [], unsure = []
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLUMNS; c++) {
    let mine = 0, solid = 0, open_ = 0; const votes = {}
    for (let a = 0; a < FINE; a++) for (let b = 0; b < FINE; b++) {
      const i = (r * FINE + a) * W + c * FINE + b
      mine += own[i]; open_ += open[i]; if (ids[i] || own[i]) solid++; if (ids[i]) votes[ids[i]] = (votes[ids[i]] ?? 0) + 1
    }
    outline.push(mine >= 4 || (mine >= 2 && solid === mine)); land.push(solid >= 4 || outline.at(-1)); unsure.push(open_ >= 3)
    id.push(Number(Object.entries(votes).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0))
  }
  const borders = outline.map((mine, i) => {
    if (mine || !land[i]) return false
    return [i + 1, i + COLUMNS].some((j, k) => {
      if (j >= land.length || (k === 0 && j % COLUMNS === 0) || outline[j] || !land[j]) return false
      const soon = [i, j].some((m) => [-2, -1, 0, 1, 2].some((x) => [-2, -1, 0, 1, 2].some((y) => unsure[m + x + y * COLUMNS])))
      return id[i] && id[j] && id[i] !== id[j] && !soon
    })
  })
  const [px, py] = at(place).map((v) => Math.floor(v / FINE))
  return { outline, land, borders, place: [px, py] }
}

const countries = read('ne_10m_admin_0_countries')
const codeOf = (f) => f.properties.ISO_A2_EH === '-99' ? f.properties.ADM0_A3 : f.properties.ISO_A2_EH
const world = parts(countries, codeOf)
const disputed = parts(read('ne_10m_admin_0_disputed_areas').filter((f) => !HARMLESS.test(f.properties.NAME_DE)), () => 'open')
const states = read('ne_10m_admin_1_states_provinces_lakes')
/** Italy comes in provinces, which are put together to regions. */
const unitOf = ({ properties: p }) => (p.iso_a2 === 'IT' ? p.region_cod : p.iso_3166_2)
const unitsOf = (iso) => [...world.filter((p) => p.id !== iso), ...parts(states.filter((f) => f.properties.iso_a2 === iso), unitOf)]
const UNITS = Object.fromEntries(['DE', 'US', 'AT', 'CH', 'IT'].map((iso) => [iso, unitsOf(iso)]))
const landPieces = parts([...read('ne_10m_land'), ...read('ne_10m_minor_islands')], () => 'island')
const towns = read('ne_10m_populated_places').map((f) => ({ ...f.properties, at: f.geometry.coordinates }))

const file = join(target, 'maps.json')
const problems = [], maps = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}
const missing = (name) => lines(name).filter(([code]) => !maps[code])
function placeOf(code, name, iso, own) {
  if (PLACES[code]) return PLACES[code]
  const same = (a) => a && a.toLowerCase() === name.toLowerCase()
  const within = (t) => Number(own.some((p) => contains(p, t.at)))
  const found = towns.filter((t) => t.ISO_A2 === iso && [t.NAME_DE, t.NAME, t.NAMEASCII, t.NAMEALT].some(same)).sort((a, b) => within(b) - within(a) || b.POP_MAX - a.POP_MAX)[0]
  if (!found) { problems.push(`${code}: Ort ${name} fehlt`); return [0, 0] }
  return found.at
}
function contains({ rings }, [x, y]) {
  let inside = false
  for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) inside = !inside
  return inside
}
function add(code, pieces, around, place) {
  if (!pieces.length) return problems.push(`${code}: kein Umriss`)
  const m = draw(pieces, around, disputed, place)
  const [x, y] = m.place
  if (![-2, -1, 0, 1, 2].some((a) => [-2, -1, 0, 1, 2].some((b) => m.outline[(y + b) * COLUMNS + x + a]))) problems.push(`${code}: Ort liegt nicht im Umriss (${x}, ${y})`)
  maps[code] = { outline: encoded(m.outline), land: encoded(m.land), borders: encoded(m.borders), placeX: x, placeY: y }
}
for (const [code, , , place] of missing('laender.txt')) {
  const own = world.filter((p) => p.id === code)
  if (own.length) add(code, belonging(own, REACH[code] ?? REACH.DEFAULT), world, placeOf(code, place, code, own)); else problems.push(`${code}: fehlt`)
}
for (const [list, iso] of [['bundeslaender.txt', 'DE'], ['us-staaten.txt', 'US'], ['oesterreich.txt', 'AT'], ['schweiz.txt', 'CH'], ['italien.txt', 'IT']])
  for (const [code, , place] of missing(list)) {
    const around = UNITS[iso]
    const own = around.filter((p) => p.id === code)
    if (own.length) add(code, belonging(own, REACH[code] ?? 0.5), around, placeOf(code, place, iso, own)); else problems.push(`${code}: fehlt`)
  }
for (const [code, , place, , , , lon, lat] of missing('inseln.txt')) {
  const at = [Number(lon), Number(lat)]
  const own = landPieces.filter((p) => angle(p.middle, vector(at)) < p.radius && contains(p, at)).sort((a, b) => areaOf(a) - areaOf(b)).slice(0, 1)
  add(code, own, world, PLACES[code] ?? at)
  if (!PLACES[code]) problems.push(`${code}: Ort ${place} fehlt`)
}
writeFileSync(file, '{\n' + Object.entries(maps).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n}\n')
console.log(Object.keys(maps).length, 'Karten'); if (problems.length) { console.log(problems.join('\n')); process.exitCode = 1 }
