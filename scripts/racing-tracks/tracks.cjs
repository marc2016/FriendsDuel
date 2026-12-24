#!/usr/bin/env node
// Writes the tracks of Pixel-Rennen from a few control points each: a closed, smooth centre line of
// evenly spaced points, the same file for the server and the web. Stops if a curve is too tight for
// the road or if two parts of a track come too close to each other.
//
//   node scripts/racing-tracks/tracks.cjs
const fs = require("node:fs");
const path = require("node:path");

const HALF_ROAD = 24;
const STEP = 8;
const TIGHTEST = 25;
const CLOSEST = 62;
const FIELD = { width: 480, height: 360 };

const TRACKS = [
  {
    id: "WALDSEE",
    boxes: [0.17, 0.5, 0.8],
    line: [
      [250, 46], [330, 46], [405, 54], [441, 105], [412, 158], [340, 168], [306, 208], [340, 248],
      [414, 252], [441, 288], [404, 322], [290, 318], [232, 292], [216, 226], [172, 184], [126, 218],
      [124, 280], [82, 322], [40, 280], [40, 190], [46, 100], [92, 52], [170, 46],
    ],
  },
  {
    id: "WUESTE",
    boxes: [0.2, 0.52, 0.82],
    line: [
      [230, 320], [130, 320], [60, 312], [38, 262], [66, 216], [144, 212], [184, 172], [146, 130],
      [74, 126], [42, 84], [82, 42], [180, 40], [280, 42], [390, 42], [440, 84], [416, 134],
      [324, 140], [274, 162], [274, 198], [322, 220], [400, 220], [441, 266], [400, 316], [320, 320],
    ],
  },
  {
    id: "SCHNEE",
    boxes: [0.15, 0.47, 0.78],
    line: [
      [40, 170], [42, 90], [84, 42], [136, 70], [148, 140], [190, 200], [238, 170], [246, 96],
      [290, 46], [380, 40], [436, 80], [434, 150], [368, 172], [324, 192], [322, 230], [362, 250], [428, 250], [443, 292],
      [400, 323], [300, 322], [180, 322], [80, 318], [42, 260],
    ],
  },
];

function curve(line) {
  const at = (index) => line[(index + line.length) % line.length];
  const fine = [];
  line.forEach((_, index) => {
    const [a, b, c, d] = [-1, 0, 1, 2].map((offset) => at(index + offset));
    for (let part = 0; part < 1; part += 0.02) {
      fine.push(
        [0, 1].map(
          (axis) =>
            0.5 *
            (2 * b[axis] +
              (c[axis] - a[axis]) * part +
              (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis]) * part ** 2 +
              (3 * b[axis] - a[axis] - 3 * c[axis] + d[axis]) * part ** 3),
        ),
      );
    }
  });
  return fine;
}

const between = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// Points with the same distance to each other all around.
function evenly(fine, count) {
  const lengths = fine.map((point, index) => between(point, fine[(index + 1) % fine.length]));
  const whole = lengths.reduce((sum, length) => sum + length, 0);
  const points = [];
  let index = 0;
  let passed = 0;
  for (let number = 0; number < count; number += 1) {
    const wanted = (whole * number) / count;
    while (passed + lengths[index] < wanted) passed += lengths[index++];
    const part = (wanted - passed) / lengths[index];
    const [from, to] = [fine[index], fine[(index + 1) % fine.length]];
    points.push([0, 1].map((axis) => from[axis] + (to[axis] - from[axis]) * part));
  }
  return { points, whole };
}

// Rounds off corners, so that every curve keeps the radius a road needs.
function smooth(points, times) {
  let now = points;
  for (let time = 0; time < times; time += 1) {
    now = now.map((point, index) => {
      const [before, after] = [now.at(index - 1), now[(index + 1) % now.length]];
      return [0, 1].map((axis) => (before[axis] + 2 * point[axis] + after[axis]) / 4);
    });
  }
  return now;
}

function radiusAt(points, index) {
  const [a, b, c] = [-2, 0, 2].map((o) => points[(index + o + points.length) % points.length]);
  const area = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;
  return area < 1e-6 ? Infinity : (between(a, b) * between(b, c) * between(a, c)) / (4 * area);
}

function check(id, points) {
  const problems = [];
  points.forEach((point, index) => {
    const radius = radiusAt(points, index);
    const place = point.map(Math.round).join(",");
    if (radius < TIGHTEST) problems.push(`${id}: radius ${radius.toFixed(0)} at ${place}`);
    const margin = Math.min(...point, FIELD.width - point[0], FIELD.height - point[1]);
    if (margin < HALF_ROAD + 8) problems.push(`${id}: ${margin.toFixed(0)} from the edge at ${place}`);
    points.forEach((other, otherIndex) => {
      const along = Math.abs(index - otherIndex);
      const apart = Math.min(along, points.length - along) * STEP;
      if (index < otherIndex && apart > CLOSEST * 1.6 && between(point, other) < CLOSEST) {
        problems.push(`${id}: ${between(point, other).toFixed(0)} apart at ${place}`);
      }
    });
  });
  return problems;
}

const problems = [];
const tracks = TRACKS.map(({ id, boxes, line }) => {
  const count = Math.round(evenly(curve(line), 10).whole / STEP);
  const { points } = evenly(smooth(evenly(curve(line), count).points, 10), count);
  const rounded = points.map((point) => point.map((part) => Math.round(part * 10) / 10));
  problems.push(...check(id, rounded));
  return { id, boxes, points: rounded };
});
if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exitCode = 1;
}
const text = `[\n${tracks
  .map(
    ({ id, boxes, points }) =>
      `  {\n    "id": "${id}",\n    "boxes": ${JSON.stringify(boxes)},\n    "points": ${JSON.stringify(points)}\n  }`,
  )
  .join(",\n")}\n]\n`;
const root = path.join(__dirname, "../..");
for (const file of [
  "server/src/main/resources/racing/tracks.json",
  "web/src/rounds/pixelRace/race/tracks.json",
]) {
  fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
  fs.writeFileSync(path.join(root, file), text);
}
