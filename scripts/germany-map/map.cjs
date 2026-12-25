// Draws the pixel map of Germany for the game "Wo liegt das?" (issue 291) from open geodata:
//
//   node scripts/germany-map/map.cjs <topojson-client> <datamaps> <sane-topojson>
//
// The three arguments are the unpacked npm packages topojson-client@3, datamaps@0.5 (the outlines
// of the states and countries) and sane-topojson@4 (rivers and lakes). Both hold Natural Earth
// data, which is in the public domain. They are only needed here, so the project does not depend
// on them. The result is a grid with one letter per cell; web/src/rounds/mapPin/germanyMap.ts reads
// it, and server/.../places/MapPoint.java has the same bounds.
const fs = require("node:fs");
const path = require("node:path");

const [topojsonPath, datamapsPath, sanePath] = process.argv.slice(2).map((arg) => path.resolve(arg));
const { feature } = require(path.join(topojsonPath, "dist/topojson-client.js"));

const BOUNDS = { west: 5.6, east: 15.3, north: 55.2, south: 47.1 };
const COLUMNS = 150;
const ROWS = 200;
const FOREIGN = ["dnk", "pol", "cze", "aut", "che", "fra", "lux", "bel", "nld", "lie", "swe", "ita"];
// The letters of the states, in alphabetical order.
const STATES = {
  "Baden-Württemberg": "a",
  Bayern: "b",
  Berlin: "c",
  Brandenburg: "d",
  Bremen: "e",
  Hamburg: "f",
  Hessen: "g",
  "Mecklenburg-Vorpommern": "h",
  Niedersachsen: "i",
  "Nordrhein-Westfalen": "j",
  "Rheinland-Pfalz": "k",
  Saarland: "l",
  Sachsen: "m",
  "Sachsen-Anhalt": "n",
  "Schleswig-Holstein": "o",
  Thüringen: "p",
};

const load = (country) => {
  const topology = JSON.parse(
    fs.readFileSync(path.join(datamapsPath, `src/js/data/${country}.topo.json`), "utf8"),
  );
  return feature(topology, Object.values(topology.objects)[0]).features;
};

const ringsOf = ({ type, coordinates }) =>
  type === "Polygon" ? coordinates : type === "MultiPolygon" ? coordinates.flat() : [];

const shapes = (features) =>
  features
    .filter(({ geometry }) => geometry)
    .map(({ properties, geometry }) => {
      const rings = ringsOf(geometry);
      const all = rings.flat();
      const xs = all.map(([x]) => x);
      const ys = all.map(([, y]) => y);
      return {
        name: properties?.name,
        rings,
        box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
      };
    });

function contains({ rings, box }, x, y) {
  if (x < box[0] || x > box[2] || y < box[1] || y > box[3]) return false;
  let inside = false;
  for (const ring of rings) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i];
      const [xj, yj] = ring[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
  }
  return inside;
}

const states = shapes(load("deu"));
const foreign = FOREIGN.flatMap((country) => shapes(load(country)));
const europe = JSON.parse(fs.readFileSync(path.join(sanePath, "dist/europe_50m.json"), "utf8"));
const lakes = shapes(feature(europe, europe.objects.lakes).features);
const rivers = feature(europe, europe.objects.rivers).features;

const lon = (column) => BOUNDS.west + ((column + 0.5) / COLUMNS) * (BOUNDS.east - BOUNDS.west);
const lat = (row) => BOUNDS.north - ((row + 0.5) / ROWS) * (BOUNDS.north - BOUNDS.south);

// The share of a cell that is covered decides, so that narrow islands do not vanish.
const PARTS = [-0.33, 0, 0.33];
function letterOf(column, row) {
  const seen = new Map();
  for (const dx of PARTS) {
    for (const dy of PARTS) {
      const x = lon(column + dx);
      const y = lat(row + dy);
      const state = states.find((shape) => contains(shape, x, y));
      const letter = state
        ? STATES[state.name]
        : foreign.some((shape) => contains(shape, x, y))
          ? "-"
          : ".";
      seen.set(letter, (seen.get(letter) ?? 0) + 1);
    }
  }
  const [land] = [...seen].filter(([letter]) => letter >= "a").sort((one, two) => two[1] - one[1]);
  if (land && land[1] >= 4) return land[0];
  return [...seen].sort((one, two) => two[1] - one[1])[0][0];
}

const grid = Array.from({ length: ROWS }, (_, row) =>
  Array.from({ length: COLUMNS }, (_, column) => letterOf(column, row)),
);

// Without a gap between Germany and its neighbours the coarse outlines leave single sea cells there.
for (let row = 1; row < ROWS - 1; row++) {
  for (let column = 1; column < COLUMNS - 1; column++) {
    const around = [grid[row - 1][column], grid[row + 1][column], grid[row][column - 1], grid[row][column + 1]];
    if (grid[row][column] === "." && lat(row) < 53 && !around.every((letter) => letter === ".")) {
      grid[row][column] = "-";
    }
  }
}

// Rivers and lakes lie over the land: the same letter in capitals means water on that state.
const water = (column, row) => {
  const letter = grid[row]?.[column];
  if (letter >= "a" && letter <= "p") grid[row][column] = letter.toUpperCase();
};
const at = (x, y) => [
  Math.floor(((x - BOUNDS.west) / (BOUNDS.east - BOUNDS.west)) * COLUMNS),
  Math.floor(((BOUNDS.north - y) / (BOUNDS.north - BOUNDS.south)) * ROWS),
];
for (const { geometry } of rivers) {
  if (!geometry) continue;
  const lines = geometry.type === "LineString" ? [geometry.coordinates] : geometry.coordinates;
  for (const line of lines) {
    for (let i = 1; i < line.length; i++) {
      const [x0, y0] = line[i - 1];
      const [x1, y1] = line[i];
      if (Math.max(x0, x1) < BOUNDS.west || Math.min(x0, x1) > BOUNDS.east) continue;
      if (Math.max(y0, y1) < BOUNDS.south || Math.min(y0, y1) > BOUNDS.north) continue;
      const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.01);
      for (let step = 0; step <= steps; step++) {
        water(...at(x0 + ((x1 - x0) * step) / steps, y0 + ((y1 - y0) * step) / steps));
      }
    }
  }
}
for (let row = 0; row < ROWS; row++) {
  for (let column = 0; column < COLUMNS; column++) {
    if (lakes.some((lake) => contains(lake, lon(column), lat(row)))) {
      if (grid[row][column] === "-") grid[row][column] = "~";
      else water(column, row);
    }
  }
}

// Neighbouring states get different shades: each takes the first one that no neighbour has yet.
const neighbours = new Map(Object.values(STATES).map((letter) => [letter, new Set()]));
for (let row = 0; row < ROWS - 1; row++) {
  for (let column = 0; column < COLUMNS - 1; column++) {
    const letter = grid[row][column].toLowerCase();
    for (const other of [grid[row + 1][column].toLowerCase(), grid[row][column + 1].toLowerCase()]) {
      if (letter !== other && neighbours.has(letter) && neighbours.has(other)) {
        neighbours.get(letter).add(other);
        neighbours.get(other).add(letter);
      }
    }
  }
}
const shades = {};
for (const [letter, around] of [...neighbours].sort((one, two) => two[1].size - one[1].size)) {
  const taken = new Set([...around].map((other) => shades[other]));
  shades[letter] = [0, 1, 2, 3, 4].find((shade) => !taken.has(shade));
}

const target = path.join(__dirname, "../../web/src/rounds/mapPin/germanyGrid.json");
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(
  target,
  `${JSON.stringify({ bounds: BOUNDS, columns: COLUMNS, shades, rows: grid.map((row) => row.join("")) }, null, 2)}\n`,
);
