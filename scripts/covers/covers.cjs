#!/usr/bin/env node
// Writes the cover motifs of the games: web/src/rounds/<id>/cover/portrait.svg and wide.svg.
// A motif is pure graphics without text: a backdrop of pixel rays and stars in the colours of the
// game and its 16 x 16 pixel figure from motifs.cjs. Frame, band, lettering and the series mark
// come from the template in web/src/components/GameCover.tsx.
//
//   node scripts/covers/covers.cjs            writes the motifs of every game in GAMES
//   node scripts/covers/covers.cjs <id>...    writes only these
const fs = require("node:fs");
const path = require("node:path");
const { PALETTE, MOTIFS } = require("./motifs.cjs");

// Backdrop of each game: base, ray and star colours. Only games with a round type get files.
const GAMES = {
  testRound: { base: "#1d1a2e", ray: "#2a2545", star: "#ffd23f" },
  surveyBoard: { base: "#101a4a", ray: "#18266a", star: "#ffd23f" },
  posterRound: { base: "#3a0b1c", ray: "#55122a", star: "#ffd23f" },
  majorityGame: { base: "#1b1240", ray: "#2a1d5e", star: "#3fdc7a" },
  estimationDuel: { base: "#0c2a3a", ray: "#123d52", star: "#ff8a96" },
  whoAmI: { base: "#24104a", ray: "#341a66", star: "#ffd23f" },
  undercover: { base: "#141414", ray: "#24202e", star: "#9ad8ff" },
  wordRound: { base: "#0f2e22", ray: "#16422f", star: "#ffd23f" },
  towerDefense: { base: "#0d2412", ray: "#16361c", star: "#ff3b4f" },
  taboo: { base: "#3a1010", ray: "#521818", star: "#ffd23f" },
  musicQuiz: { base: "#1a0f3a", ray: "#2a1a5a", star: "#ff8a96" },
  pictureZoom: { base: "#0b2a33", ray: "#113d4a", star: "#ffd23f" },
  bluffGame: { base: "#2e1a08", ray: "#45280e", star: "#9ad8ff" },
  blindStopwatch: { base: "#0e1a2a", ray: "#18304a", star: "#ff3b4f" },
  reactionRound: { base: "#33240a", ray: "#4a3510", star: "#ff3b4f" },
  drawingGuess: { base: "#0a2a2a", ray: "#123e3e", star: "#ffd23f" },
  tapRace: { base: "#2a0a2e", ray: "#3e1244", star: "#3fdc7a" },
  pixelSnakes: { base: "#0a2a14", ray: "#123e20", star: "#ffd23f" },
  colourSequence: { base: "#1a1030", ray: "#2a1a4a", star: "#3fdc7a" },
  stackingTower: { base: "#0a1e3a", ray: "#122c52", star: "#ffd23f" },
  hideAndSeek: { base: "#0c1030", ray: "#161c4a", star: "#ffd23f" },
  alienAlarm: { base: "#0b0a1e", ray: "#17163a", star: "#3fdc7a" },
  snowballFight: { base: "#1c3f7a", ray: "#27539a", star: "#f4f0ff" },
  islandDuel: { base: "#1b4f8f", ray: "#2460a8", star: "#ffd23f" },
  cardGolf: { base: "#0f3a22", ray: "#164d2e", star: "#f4f0ff" },
  sockHunt: { base: "#123a5e", ray: "#1a4c78", star: "#ffd23f" },
  sameWavelength: { base: "#101044", ray: "#1a1a62", star: "#ff8a96" },
  confettiBomb: { base: "#24103a", ray: "#361a54", star: "#ff8a96" },
  pixelRace: { base: "#0f2e22", ray: "#16422f", star: "#ff3b4f" },
  museumNight: { base: "#140c2e", ray: "#221650", star: "#3fffb0" },
  pictureWhispers: { base: "#2e0c22", ray: "#451434", star: "#9ad8ff" },
  timeline: { base: "#1c1206", ray: "#30200c", star: "#9ad8ff" },
  mapPin: { base: "#0e2a4a", ray: "#163c66", star: "#ffd23f" },
  countryOutlines: { base: "#0a1e3a", ray: "#122c52", star: "#ffd23f" },
  quizCake: { base: "#2a0f3a", ray: "#3e1a54", star: "#ffd23f" },
  hotPotato: { base: "#3a1a06", ray: "#52260c", star: "#ffd23f" },
};

const FORMS = {
  portrait: {
    width: 600,
    height: 800,
    cell: 20,
    motif: { cell: 24, x: 108, y: 84 },
  },
  wide: {
    width: 1600,
    height: 900,
    cell: 20,
    motif: { cell: 34, x: 960, y: 110 },
  },
};

// Cells of one colour as one path of rectangles, merged into runs along each row.
function pathOf(cells, size, fill) {
  const rows = new Map();
  for (const [x, y] of cells) {
    if (!rows.has(y)) rows.set(y, []);
    rows.get(y).push(x);
  }
  let d = "";
  for (const [y, xs] of [...rows.entries()].sort((a, b) => a[0] - b[0])) {
    xs.sort((a, b) => a - b);
    let start = xs[0];
    let previous = xs[0];
    const flush = () => {
      d += `M${start * size} ${y * size}h${(previous - start + 1) * size}v${size}h-${(previous - start + 1) * size}z`;
    };
    for (const x of xs.slice(1)) {
      if (x === previous + 1) {
        previous = x;
        continue;
      }
      flush();
      start = x;
      previous = x;
    }
    flush();
  }
  return d ? `<path fill="${fill}" d="${d}"/>` : "";
}

// Deterministic stars, so that running the script twice gives the same files.
function* stars(seed, count, columns, rows) {
  let state = seed;
  const next = () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state / 2147483648;
  };
  for (let i = 0; i < count; i++)
    yield [Math.floor(next() * columns), Math.floor(next() * rows)];
}

function motifSvg(id, formName) {
  const game = GAMES[id];
  const motif = MOTIFS.find((m) => m.id === id);
  if (!game || !motif) throw new Error(`no game or motif for ${id}`);
  const form = FORMS[formName];
  const columns = form.width / form.cell;
  const rows = form.height / form.cell;
  const centreX = (form.motif.x + 8 * form.motif.cell) / form.cell;
  const centreY = (form.motif.y + 8 * form.motif.cell) / form.cell;

  const rays = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      const angle = Math.atan2(y + 0.5 - centreY, x + 0.5 - centreX);
      const sector = Math.floor(((angle + Math.PI) / (2 * Math.PI)) * 16);
      if (sector % 2 === 0) rays.push([x, y]);
    }
  }
  const halo = [];
  const haloSize = form.motif.cell / 2;
  const haloColumns = form.width / haloSize;
  const haloRows = form.height / haloSize;
  const hx = (form.motif.x + 8 * form.motif.cell) / haloSize;
  const hy = (form.motif.y + 8 * form.motif.cell) / haloSize;
  for (let y = 0; y < haloRows; y++) {
    for (let x = 0; x < haloColumns; x++) {
      // A stepped diamond behind the figure, nothing round.
      if (Math.abs(x + 0.5 - hx) + Math.abs(y + 0.5 - hy) < 20)
        halo.push([x, y]);
    }
  }
  const starCells = [
    ...stars(
      id.length * 7919 + formName.length,
      formName === "wide" ? 26 : 14,
      columns,
      rows,
    ),
  ];

  const figure = new Map();
  const shadow = [];
  motif.grid.forEach((row, y) =>
    row.forEach((c, x) => {
      if (c === ".") return;
      if (!figure.has(c)) figure.set(c, []);
      figure.get(c).push([x, y]);
      shadow.push([x, y]);
    }),
  );

  const m = form.motif;
  const parts = [
    `<rect width="${form.width}" height="${form.height}" fill="${game.base}"/>`,
    pathOf(rays, form.cell, game.ray),
    `<g opacity="0.35">${pathOf(halo, haloSize, game.star)}</g>`,
    pathOf(starCells, form.cell / 2, game.star),
    `<g transform="translate(${m.x + m.cell / 2} ${m.y + m.cell / 2})">${pathOf(shadow, m.cell, "#0b0716")}</g>`,
    `<g transform="translate(${m.x} ${m.y})">${[...figure.entries()]
      .map(([c, cells]) => pathOf(cells, m.cell, PALETTE[c]))
      .join("")}</g>`,
  ];
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${form.width} ${form.height}" shape-rendering="crispEdges">` +
    parts.join("") +
    "</svg>\n"
  );
}

const root = path.join(__dirname, "..", "..", "web", "src", "rounds");
const wanted = process.argv.slice(2);
for (const id of wanted.length
  ? wanted
  : Object.keys(GAMES).filter((id) => id !== "towerDefense")) {
  const folder = path.join(root, id, "cover");
  fs.mkdirSync(folder, { recursive: true });
  for (const formName of Object.keys(FORMS)) {
    fs.writeFileSync(
      path.join(folder, `${formName}.svg`),
      motifSvg(id, formName),
    );
  }
  console.log(`${id}: ${folder}`);
}

module.exports = { motifSvg, GAMES };
