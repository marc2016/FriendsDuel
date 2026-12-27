#!/usr/bin/env node
// Writes the small pictures on the cards of the timeline: web/src/rounds/timeline/cards/<name>.svg.
// Each is a 12 x 12 grid, one letter per pixel; the cards name them in their field "icon".
//
//   node scripts/covers/timeline-cards.cjs
const fs = require("node:fs");
const path = require("node:path");
const { PALETTE } = require("./motifs.cjs");

const COLOURS = { ...PALETTE, D: "#4a4470", M: "#8f86b8", g: "#1f8a4c" };

const PICTURES = {
  flask:
    "....MMMM....|.....WW.....|.....WW.....|.....WW.....|....W..W....|....W..W....|...W....W...|...WGGGGW...|..WGGYGGGW..|..WGGGGYGW..|.WGGYGGGGGW.|.WWWWWWWWWW.",
  bulb: "....YYYY....|...YYYYYY...|..YYWYYYYY..|..YWYYYYYY..|..YYYYYYYY..|..YYYOOYYY..|...YYOOYY...|....YOOY....|....LLLL....|....MMMM....|....LLLL....|.....MM.....",
  plane:
    ".....WW.....|.....WW.....|....WWWW....|....WBBW....|....WWWW....|..WWWWWWWW..|WWWWWWWWWWWW|WLL.WWWW.LLW|....WWWW....|.....WW.....|...WWWWWW...|...LL..LL...",
  bike: "............|........RR..|..KK....R...|..RRRRRRR...|...R...RR...|...RR.R.R...|.LLLR.RRLLL.|L..RLRR.L..L|L.RRRR.L.R.L|L...L..L...L|.LLL....LLL.|............",
  book: "............|............|.WWWW..WWWW.|NWWWWWWWWWWN|NWLLWNNWLLWN|NWWWWNNWWWWN|NWLLWNNWLLWN|NWWWWNNWWWWN|NWLLWNNWLLWN|NWWWWNNWWWWN|NNNNNNNNNNNN|............",
  camera:
    "............|...LLLL.....|...LLLL...R.|MMMMMMMMMMMM|DDDDWWWWDDYD|DDDWBBBBWDDD|DDDWBbBBWDDD|DDDWBBBBWDDD|DDDWBBBBWDDD|DDDDWWWWDDDD|MMMMMMMMMMMM|............",
  train:
    "..RRRRRRRR..|.RRRRRRRRRR.|.RbbbRRbbbR.|.RbbbRRbbbR.|.RbbbRRbbbR.|.RRRRRRRRRR.|.RYYRRRRYYR.|.RYYRRRRYYR.|.MMMMMMMMMM.|..DD.DD.DD..|..L......L..|.LLLLLLLLLL.",
  letter:
    "............|............|WWWWWWWWWWWW|WLWWWWWWWWLW|WWLWWWWWWLWW|WWWLWWWWLWWW|WWWWLWWLWWWW|WWWWWRRWWWWW|WWWWWRRWWWWW|WWWWWWWWWWWW|LLLLLLLLLLLL|............",
  note: "....BBBBBBBB|....BBBBBBBB|....B......B|....B......B|....B......B|....B......B|....B......B|....B......B|.BBBB...BBBB|BBBBB..BBBBB|BBBBB..BBBBB|.BBB....BBB.",
  gear: ".....LL.....|..L.LLLL.L..|.LLLLLLLLLL.|..LLLLLLLL..|.LLLL..LLLL.|LLLL....LLLL|LLLL....LLLL|.LLLL..LLLL.|..LLLLLLLL..|.LLLLLLLLLL.|..L.LLLL.L..|.....LL.....",
  shirt:
    "...BB..BB...|.BBBB..BBBB.|BBBBBBBBBBBB|BBBBBBBBBBBB|BB.BBBBBB.BB|B..BBBBBB..B|...BBBBBB...|...BBYYBB...|...BBYYBB...|...BBBBBB...|...BBBBBB...|...BBBBBB...",
  phone:
    "...MMMMMM...|..MMMMMMMM..|..MBBBBBBM..|..MBRBGBBM..|..MBBBBBBM..|..MBYBWBBM..|..MBBBBBBM..|..MBGBRBBM..|..MBBBBBBM..|..MMMMMMMM..|..MMMWWMMM..|...MMMMMM...",
  record:
    "....DDDD....|..DDDDDDDD..|.DDMDDDDDDD.|.DMDDDDDDDD.|DDDDDRRDDDDD|DDDDRRRRDDDD|DDDDRWWRDDDD|DDDDDRRDDDDD|.DDDDDDDDMD.|.DDDDDDDMDD.|..DDDDDDDD..|....DDDD....",
  car: "............|............|...RRRRRR...|..RbbRbbbR..|..RbbRbbbR..|.RRRRRRRRRR.|RRRRRRRRRRRR|YRRRRRRRRRRR|RDDDRRRRDDDR|.DLD....DLD.|.DDD....DDD.|............",
  house:
    ".....RR.....|....RRRR....|...RRRRRR...|..RRRRRRRR..|.RRRRRRRRRR.|RRRRRRRRRRRR|.WWWWWWWWWW.|.WBBWWWWBBW.|.WBBWNNWBBW.|.WWWWNNWWWW.|.WWWWNNWWWW.|.WWWWNNWWWW.",
  pen: ".........pp.|........pppp|.......YLppp|......YYYLp.|.....YYYYO..|....YYYYO...|...YYYYO....|..YYYYO.....|.WYYYO......|.WWYO.......|KWWW........|KK..........",
  dice: "............|.WWWWWWWWWW.|.WRRWWWWRRW.|.WRRWWWWRRW.|.WWWWWWWWWW.|.WWWWRRWWWW.|.WWWWRRWWWW.|.WWWWWWWWWW.|.WRRWWWWRRW.|.WRRWWWWRRW.|.WWWWWWWWWW.|............",
  drink:
    "........R...|.......R....|......R.....|.WWWWWRWWWW.|.WbbbbbbbbW.|..WNNNNNNW..|..WNWNNNNW..|..WNNNNWNW..|..WNNNNNNW..|...WNNWNW...|...WNNNNW...|...WWWWWW...",
  shop: "............|RRWWRRWWRRWW|RRWWRRWWRRWW|RRWWRRWWRRWW|.R..W.R..W..|LLLLLLLLLLLL|LbbbbLLNNNNL|LbbbbLLNNNNL|LbbbbLLNNYNL|LbbbbLLNNNNL|LLLLLLLNNNNL|LLLLLLLNNNNL",
  computer:
    ".LLLLLLLLLL.|.LBBBBBBBBL.|.LBWWBBBBBL.|.LBBBWWBBBL.|.LBWWBBBBBL.|.LBBBBBBBBL.|.LLLLLLLLLL.|.....MM.....|...MMMMMM...|............|LLLLLLLLLLLL|LMLMLMLMLMLL",
  ball: "....WWWW....|..WWWWWWWW..|.WWWWKKWWWW.|.WWWKKKKWWW.|WKWWKKKKWWKW|KKWWWWWWWWKK|KKWWWWWWWWKK|WWWKWWWWKWWW|.WWKKWWKKWW.|.WWWWWWWWWW.|..WWWKKWWW..|....WWWW....",
  puzzle:
    "....GG......|...GGGG.....|....GG......|GGGGGGGGG...|GGGGGGGGG...|GGGGGGGGGGG.|GGGGGGGGGGGG|GGGGGGGGGGG.|GGGGGGGGG...|GGGG..GGG...|GGG....GG...|GGG....GG...",
  tv: "..M......M..|...M....M...|....M..M....|NNNNNNNNNNNN|NBBBBBBBBNNN|NBWBBBBBBNYN|NBBBGGBBBNNN|NBBGGGGBBNYN|NBGGGGGGBNNN|NBBBBBBBBNLN|NNNNNNNNNNNN|.N........N.",
  ship: ".....RR.....|.....N......|..WWWNWWW...|..WWWNWWWW..|..WWWNWWWW..|..WWWNWWW...|.....N......|NNNNNNNNNNNN|.NNNNNNNNNN.|..NNNNNNNN..|BbBBbBBbBBbB|BBBBBBBBBBBB",
  clock:
    "....YYYY....|..YYWWWWYY..|.YWWWKWWWWY.|.YWWWKWWWWY.|YWWWWKWWWWWY|YWWWWKWWWWWY|YWWWWKKKKWWY|YWWWWWWWWWWY|.YWWWWWWWWY.|.YWWWWWWWWY.|..YYWWWWYY..|....YYYY....",
  moon: ".......WRRR.|.......WRRR.|....LLLW....|..LLLLLWLL..|.LLMMLLLLLL.|.LLMMLLLMLL.|LLLLLLLLLLLL|LLLLLLMMLLLL|.LMLLLMMLLL.|.LLLLLLLLLL.|..LLLMLLLL..|....LLLL....",
  dino: "......GGGGG.|......GKGGGG|......GGGGGG|......GGG...|G....GGGGG..|G...GGGG....|GG.GGGGGGG..|GGGGGGGG.G..|.GGGGGGG....|..GGGGGG....|...GG.GG....|...G...G....",
  medal:
    ".BB......BB.|.BBB....BBB.|..BBB..BBB..|...BBBBBB...|....BBBB....|....YYYY....|..YYYYYYYY..|..YYYOOYYY..|..YYOOOOYY..|..YYYOOYYY..|..YYYYYYYY..|....YYYY....",
  mountain:
    ".....W......|....WWW.....|....WWWW....|...WWLWWW...|...LLLLLL.W.|..LLLLLLLWWW|..LLLLLLLLWW|.LLLMLLLLLLL|.LLMMMLLLLLL|LLLMMMMLLLLL|LLMMMMMMLLLL|gggggggggggg",
  snow: ".....bb.....|..b..bb..b..|.bbb.bb.bbb.|..bbbbbbbb..|....bbbb....|bbbbbWWbbbbb|bbbbbWWbbbbb|....bbbb....|..bbbbbbbb..|.bbb.bb.bbb.|..b..bb..b..|.....bb.....",
  pyramid:
    "............|.........YY.|.........YY.|.....O......|....OON.....|....OONN....|...OOONN....|..OOOONNN...|..OOOONNNN..|.OOOOONNNN..|OOOOOONNNNN.|YYYYYYYYYYYY",
  statue:
    ".....WW.....|....WWWW....|....WLLW....|.....WW.....|...WWWWWW...|..WWLWWLWW..|..W.WWWW.W..|....WWWW....|....WLLW....|....WWWW....|..MMMMMMMM..|.MMMMMMMMMM.",
  rocket:
    ".....RR.....|....RRRR....|....WWWW....|...WWWWWW...|...WWBBWW...|...WWBBWW...|...WWWWWW...|..RWWWWWWR..|.RRWWWWWWRR.|.RR.LLLL.RR.|....YOOY....|.....YY.....",
  sheep:
    "............|...WWWWWWW..|..WWWWWWWWW.|KKWWWWWWWWWW|KWKWWWWWWWWW|KKKWWWWWWWWW|KKWWWWWWWWWW|..WWWWWWWWW.|...WWWWWWW..|...M.M.M.M..|...M.M.M.M..|gggggggggggg",
  film: "WWDDWWDDWWDD|DDWWDDWWDDWW|MMMMMMMMMMMM|MDDDDDDDDDDM|MDDDYYDDDDDM|MDDDYYYDDDDM|MDDDYYYYDDDM|MDDDYYYDDDDM|MDDDYYDDDDDM|MDDDDDDDDDDM|MMMMMMMMMMMM|............",
  art: "............|...NNNNNN...|..NNNNNNNNN.|.NNRRNNBBNNN|.NNRRNNBBNNN|NNNNNNNNNNNN|NYYNNNNNNGGN|NYYNNNNNNGGN|NNNNN..NNNNN|.NNWWN.NNNN.|..NWWNNNNN..|...NNNNN....",
  mic: "....LLLL....|...LMLMLL...|...LLMLML...|...LMLMLL...|...LLMLML...|....LLLL....|....RRRR....|.....DD.....|.....DD.....|.....DD.....|.....DD.....|...DDDDDD...",
  cards:
    "............|..BBBBBB....|..BbBbWWWWWW|..BBBBWRWWWW|..BbBbWWWWWW|..BBBBWWRRWW|..BbBbWRRRRW|..BBBBWWRRWW|..BbBbWWWWWW|......WWWWRW|......WWWWWW|............",
  chess:
    ".....WW.....|....WWWW....|.....WW.....|....WWWW....|...WWWWWW...|...WWWWWW...|....WWWW....|.....WW.....|....WWWW....|....WLLW....|...WWWWWW...|..LLLLLLLL..",
  brick:
    "............|............|..RR.RR.RR..|..RR.RR.RR..|.RRRRRRRRRR.|.RRRRRRRRRR.|.pRRRRRRRRR.|.RRRRRRRRRR.|.RRRRRRRRRR.|.RRRRRRRRRR.|............|............",
  sweet:
    "............|............|pp........pp|ppp.RRRR.ppp|.ppRRRRRRpp.|..RRWWRRRR..|..RRRRWWRR..|.ppRRRRRRpp.|ppp.RRRR.ppp|pp........pp|............|............",
  gamepad:
    "............|............|..MM....MM..|.LLLLLLLLLL.|LLKLLLLLLRLL|LKKKLLLLGLYL|LLKLLMMLLBLL|LLLLLLLLLLLL|LLLL....LLLL|LLL......LLL|.L........L.|............",
  food: "............|...OOOOOO...|..OOWOOWOO..|.OOOOOOWOOO.|.OOOOOOOOOO.|GGGGGGGGGGGG|.YYNNYYYNNY.|.NNNNNNNNNN.|.RRRRRRRRRR.|.OOOOOOOOOO.|..OOOOOOOO..|............",
  ice: "....pppp....|...pppppp...|..ppWppppp..|..pppppppp..|..WWWWWWWW..|.WWWWWWWWWW.|..OOOOOOOO..|..ONOONOOO..|...OONOOO...|...ONOONO...|....OOOO....|.....OO.....",
  tennis:
    "..RRRR......|.RWLWLR.....|RWLWLWLR....|RLWLWLWR....|RWLWLWLR....|RLWLWLWR....|.RWLWLR..YY.|..RRRRR.YYYY|.....RN.YYYY|......NN.YY.|.......NN...|........NN..",
  run: ".......OO...|.......OO...|....RRRR....|...RRRRR....|..O.RRR.OO..|..O.RRR.....|....RRR.....|....BBBB....|...BB..BB...|..OO...OO...|OOO....O....|.......WW...",
  swim: "............|............|.......OO...|..OO...OO...|.O..RRR.....|O....RRRRR..|......RRRRR.|bbBBbbBBbbBB|BBBBBBBBBBBB|BBbbBBbbBBbb|BBBBBBBBBBBB|bbBBbbBBbbBB",
  basket:
    "....OOOO....|..OOOKKOOO..|.OKOOKKOOKO.|.OOKOKKOKOO.|OOOKOKKOKOOO|KKKKKKKKKKKK|KKKKKKKKKKKK|OOOKOKKOKOOO|.OOKOKKOKOO.|.OKOOKKOOKO.|..OOOKKOOO..|....OOOO....",
  ski: "..OO........|..OO........|.RRRR.......|RRRROOO.....|.RRR..L.....|.BBB..L.....|..BBB.L.....|..BB..L.....|YYBB..L.....|..YYY.......|WWWWYYYY....|WWWWWWWWYYY.",
  dart: "....WWWW....|..WWRRRRWW..|.WRRWWWWRRW.|.WRWWWWWWRW.|WRWWRRRRWWRW|WRWWRYYRWWRW|WRWWRYYRWWRW|WRWWRRRRWWRW|.WRWWWWWWRW.|.WRRWWWWRRW.|..WWRRRRWW..|....WWWW....",
  tower:
    ".....NN.....|.....NN.....|.....NN.....|.....NN.....|....NOON....|....N..N....|....NOON....|...NN..NN...|...NOOOON...|..NN....NN..|..NN....NN..|.NNN....NNN.",
  castle:
    "L.L......L.L|LLL......LLL|LLL.L..L.LLL|LKLLLLLLLLKL|LLLLLLLLLLLL|LLLLLLLLLLLL|LKLLLLLLLLKL|LLLLNNNNLLLL|LLLNNNNNNLLL|LLLNNNNNNLLL|LLLNNNNNNLLL|gggggggggggg",
  bridge:
    "............|..RR....RR..|..RR....RR..|.RRRR..RRRR.|.RRRR..RRRR.|R.RR.RR.RR.R|R.RR.RR.RR.R|RRRRRRRRRRRR|LLLLLLLLLLLL|..RR....RR..|bBRRbBbBRRbB|BBBBBBBBBBBB",
};

function svgOf(name) {
  const rows = PICTURES[name].split("|");
  if (rows.length !== 12 || rows.some((row) => row.length !== 12)) {
    throw new Error(`${name} is not 12 x 12: ${rows.map((row) => row.length)}`);
  }
  const rects = rows.flatMap((row, y) =>
    [...row.matchAll(/([^.])\1*/g)].map(
      (run) =>
        `  <rect x="${run.index}" y="${y}" width="${run[0].length}" height="1" fill="${COLOURS[run[1]]}"/>`,
    ),
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" shape-rendering="crispEdges">\n${rects.join("\n")}\n</svg>\n`;
}

const folder = path.join(__dirname, "../../web/src/rounds/timeline/cards");
fs.mkdirSync(folder, { recursive: true });
for (const name of Object.keys(PICTURES)) {
  fs.writeFileSync(path.join(folder, `${name}.svg`), svgOf(name));
}
