// Pixel motifs of the game covers: 16 x 16 grids, one letter per pixel (from the icon drafts of #81).
const PALETTE = {
  K: "#0b0716",
  Y: "#ffd23f",
  O: "#ff9a3f",
  R: "#ff3b4f",
  p: "#ff8a96",
  B: "#2fa8ff",
  b: "#9ad8ff",
  W: "#f4f0ff",
  L: "#b9b0e8",
  P: "#6b5ad0",
  G: "#3fdc7a",
  N: "#b0642a",
};

const blank = () => Array.from({ length: 16 }, () => Array(16).fill("."));
const fromRows = (rows) => {
  if (rows.length !== 16) throw new Error(`rows: ${rows.length}`);
  return rows.map((row, i) => {
    if (row.length !== 16)
      throw new Error(`row ${i} has ${row.length}: ${row}`);
    return row.split("");
  });
};
const set = (g, x, y, c) => {
  if (x >= 0 && x < 16 && y >= 0 && y < 16) g[y][x] = c;
};

// A pencil at 45 degrees, tip at (x, y), rising to the upper right.
function pencil(g, x, y, length) {
  for (let t = 0; t < length; t++) {
    const c = t === 0 ? "K" : t < 3 ? "L" : t >= length - 2 ? "p" : "Y";
    const edge = t === 0 ? "K" : t < 3 ? "L" : t >= length - 2 ? "p" : "O";
    set(g, x + t, y - t, c);
    if (t > 0) {
      set(g, x + t, y - t - 1, c);
      set(g, x + t + 1, y - t, edge);
    }
  }
}

const MOTIFS = [
  {
    id: "testRound",
    name: "Testrunde",
    grid: fromRows([
      "................",
      "...........KK...",
      "..........KLLK..",
      ".........KLLK...",
      "........KLLK.KK.",
      ".......KLLKKLLK.",
      "......KLLLLLLK..",
      ".....RRRRKKKK...",
      "...RRRRRRRR.....",
      "..RRpRRRRRRR....",
      "..RpRRRRRRRR....",
      "..RRRRRRRRRR....",
      ".LLLLLLLLLLLLL..",
      ".LKKKKKKKKKKKL..",
      ".LLLLLLLLLLLLL..",
      "................",
    ]),
  },
  {
    id: "surveyBoard",
    name: "Umfragebrett",
    grid: fromRows([
      "................",
      ".PPPPPPPPPPPPPP.",
      ".PKKKKKKKKKKKKP.",
      ".PKYYYYYYYKBBKP.",
      ".PKYYYYYYYKBBKP.",
      ".PKKKKKKKKKKKKP.",
      ".PKYYYYYKKKBBKP.",
      ".PKYYYYYKKKBBKP.",
      ".PKKKKKKKKKKKKP.",
      ".PKWWWKKKKKBBKP.",
      ".PKWWWKKKKKBBKP.",
      ".PKKKKKKKKKKKKP.",
      ".PPPPPPPPPPPPPP.",
      "......PPPP......",
      "....PPPPPPPP....",
      "................",
    ]),
  },
  {
    id: "posterRound",
    name: "Filmplakate",
    grid: fromRows([
      "................",
      ".LLLLLLLLLLLLLL.",
      ".LWWKKWWKKWWKKL.",
      ".LKWWKKWWKKWWKL.",
      ".LLLLLLLLLLLLLL.",
      ".LL.............",
      ".LLLLLLLLLLLLLL.",
      ".LWWKKWWKKWWKKL.",
      ".LLLLLLLLLLLLLL.",
      ".LRRRRRRRRRRRRL.",
      ".LRWWWWWRRWWWRL.",
      ".LRRRRRRRRRRRRL.",
      ".LRWWWRRWWWWWRL.",
      ".LRRRRRRRRRRRRL.",
      ".LLLLLLLLLLLLLL.",
      "................",
    ]),
  },
  {
    id: "majorityGame",
    name: "Mehrheit gewinnt",
    grid: fromRows([
      "................",
      ".....Y.YY.Y.....",
      ".....YYYYYY.....",
      "................",
      "......YYYY......",
      "......YYYO......",
      "......YYYO......",
      "......YYYO......",
      "......YYYO......",
      ".BBBb.YYYO......",
      ".BBBb.YYYO......",
      ".BBBb.YYYO.RRRp.",
      ".BBBb.YYYO.RRRp.",
      ".BBBb.YYYO.RRRp.",
      ".BBBb.YYYO.RRRp.",
      "PPPPPPPPPPPPPPPP",
    ]),
  },
  {
    id: "estimationDuel",
    name: "Schätzduell",
    grid: (() => {
      const g = blank();
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++) {
          const d = Math.hypot(x - 7, y - 8);
          if (d <= 1.5) g[y][x] = "Y";
          else if (d <= 3.2) g[y][x] = "R";
          else if (d <= 4.9) g[y][x] = "W";
          else if (d <= 6.6) g[y][x] = "R";
        }
      for (let t = 0; t < 7; t++) {
        set(g, 8 + t, 7 - t, "B");
      }
      set(g, 8, 7, "K");
      set(g, 14, 0, "b");
      set(g, 15, 1, "b");
      set(g, 13, 0, "b");
      set(g, 15, 2, "b");
      return g;
    })(),
  },
  {
    id: "whoAmI",
    name: "Wer bin ich?",
    grid: fromRows([
      "................",
      "....PPPPPPPP....",
      "...PPPPPPPPPP...",
      "...LYYYYYYYYL...",
      "...LYYYKKYYYL...",
      "...LYYKYYKYYL...",
      "...LYYYYKYYYL...",
      "...LYYYKYYYYL...",
      "...LYYYYYYYYL...",
      "...LYYYKYYYYL...",
      "...LLKLLLLKLL...",
      "...LLLLLLLLLL...",
      "....LLLKKLLL....",
      ".....LLLLLL.....",
      "..PPPPPPPPPPPP..",
      ".PPPPPPPPPPPPPP.",
    ]),
  },
  {
    id: "undercover",
    name: "Undercover",
    grid: fromRows([
      "................",
      "................",
      ".....NNNNNN.....",
      "....NNNNNNNN....",
      "....NNNNNNNN....",
      "....KKKKKKKK....",
      ".NNNNNNNNNNNNNN.",
      "...LLLLLLLLLL...",
      "..KKKKKKKKKKKK..",
      "...KWKKLLKWKK...",
      "...LKKLLLLKKL...",
      "...LLLLLLLLLL...",
      "....LLLLKKKL....",
      ".....LLLLLL.....",
      "..NNNNNKKNNNNN..",
      ".NNNNNNKKNNNNNN.",
    ]),
  },
  {
    id: "wordRound",
    name: "Stadt, Land, Fluss",
    grid: (() => {
      const g = fromRows([
        "................",
        ".WWWWWWWWWW.....",
        ".WWRRWWWWWW.....",
        ".WRWWRWWWWW.....",
        ".WRRRRWWWWW.....",
        ".WRWWRWWWWW.....",
        ".WWWWWWWWWW.....",
        ".WLLLLLLLLW.....",
        ".WWWWWWWWWW.....",
        ".WLLLLLLLLW.....",
        ".WWWWWWWWWW.....",
        ".WLLLLLLLLW.....",
        ".WWWWWWWWWW.....",
        ".WWWWWWWWWW.....",
        "................",
        "................",
      ]);
      pencil(g, 8, 14, 7);
      return g;
    })(),
  },
  {
    id: "towerDefense",
    name: "Tower Defense",
    grid: fromRows([
      "........RR......",
      ".......KRRR.....",
      "...LL..KLL..LL..",
      "...LL..LLL..LL..",
      "...LLLLLLLLLLL..",
      "....LLLLLLLLL...",
      "....LLLKKLLLL...",
      "....LLLKKLLLL...",
      "....LPLLLLPLL...",
      "....LLLLLLLLL...",
      "....LLLPLLLPL...",
      "....LLLLLLLLL...",
      "....LLKKKKLLL...",
      "....LLKKKKLLL...",
      "..GGGGGGGGGGGGG.",
      "................",
    ]),
  },
  {
    id: "drawingGuess",
    name: "Zeichnen & Raten",
    grid: (() => {
      const g = blank();
      for (let x = 1; x < 15; x++) {
        const y = 12 + Math.round(1.6 * Math.sin(x * 0.85));
        set(g, x, y, "B");
        set(g, x, y + 1, "B");
      }
      pencil(g, 3, 11, 11);
      return g;
    })(),
  },
  {
    id: "bluffGame",
    name: "Bluff",
    grid: fromRows([
      "................",
      "..YYYYYYYYYYYO..",
      "..YYYYYYYYYYYO..",
      "R.YYYYYYYYYYYO.R",
      "RRYYKKYYYYKKYORR",
      "..YKKKKYYKKKKO..",
      "..YYYYYYYYYYYO..",
      "..YYYYYYYYYYYO..",
      "..YKYYYYYYYYKO..",
      "..YYKYYYYYYKYO..",
      "...YYKKKKKKYO...",
      "...YYYYYYYYYO...",
      "....YYYYYYYO....",
      ".....YYYYYO.....",
      "......YYYO......",
      "................",
    ]),
  },
  {
    id: "musicQuiz",
    name: "Musikquiz",
    grid: fromRows([
      "................",
      "......BBBBBBBBB.",
      "......BBBBBBBBB.",
      "......B.......B.",
      "......B.......B.",
      "......B.......B.",
      "......B.......B.",
      "......B.......B.",
      "......B.......B.",
      "......B.......B.",
      "...BBBB....BBBB.",
      "..BBbBB...BBbBB.",
      "..BBBBB...BBBBB.",
      "...BBB.....BBB..",
      "................",
      "................",
    ]),
  },
  {
    id: "hideAndSeek",
    name: "Versteckspiel",
    grid: fromRows([
      "................",
      "....KKKKKKKK....",
      "...KOOOOOOOOK...",
      "...KNNNNNNNNK...",
      "..KLLLLLLLLLLK..",
      "..KNNNNNNNNNNK..",
      "..KNWWNNNNWWNK..",
      "..KNWKNNNNWKNK..",
      "..KNWWNNNNWWNK..",
      "..KNNNNNNNNNNK..",
      "..KLLLLLLLLLLK..",
      "..KNNNNNNNNNNK..",
      "...KNNNNNNNNK...",
      "....KKKKKKKK....",
      "....YYY..YYY....",
      "................",
    ]),
  },
  {
    id: "alienAlarm",
    name: "Alien-Alarm",
    grid: fromRows([
      "................",
      "...R........R...",
      "....G......G....",
      "....GG....GG....",
      "...GGGGGGGGGG...",
      "..GGGGGGGGGGGG..",
      "..GWWWGGGGWWWG..",
      "..GWKKGGGGKKWG..",
      "..GWKKGGGGKKWG..",
      "..GGGGGGGGGGGG..",
      "..GGKKKKKKKKGG..",
      "..GGKWKWWKWKGG..",
      "...GGGGGGGGGG...",
      "...GG.GGGG.GG...",
      "..GG...GG...GG..",
      "................",
    ]),
  },
  {
    id: "pixelSnakes",
    name: "Pixel-Schlangen",
    grid: fromRows([
      "................",
      "..GGGGGGGGGG....",
      "..G........G....",
      "..G..YY....G....",
      "..G..YY....G....",
      "..G........G....",
      "..G.......GGG...",
      "..G.......KGK...",
      "..G.............",
      "................",
      "........YY......",
      "........YY......",
      "............BK..",
      ".BBBBBBBBBBBBB..",
      "............BK..",
      "................",
    ]),
  },
  {
    id: "tapRace",
    name: "Tipp-Rennen",
    grid: fromRows([
      "...Y............",
      "...L............",
      "...LWWKKWWKK....",
      "...LWWKKWWKK....",
      "...LKKWWKKWW....",
      "...LKKWWKKWW....",
      "...LWWKKWWKK....",
      "...LWWKKWWKK....",
      "...L............",
      "...L............",
      "...L...YYYYYYYY.",
      "...L............",
      "...L.....OOOOOO.",
      "...L............",
      "...L.ppRRRRRRRR.",
      "................",
    ]),
  },
  {
    id: "blindStopwatch",
    name: "Blind-Stoppuhr",
    grid: fromRows([
      "......RRRR......",
      ".......LL.......",
      "....LLLLLLLL....",
      "...LWWWWWWWWL...",
      "..LWWWWKWWWWWL..",
      "..LWWWWKWWWWWL..",
      ".LWWWWWKWWWWWWL.",
      ".LWWWWWKWWWWWWL.",
      ".LWWWWWKKKKWWWL.",
      ".LWWWWWWWWWWWWL.",
      ".LWWWWWWWWWWWWL.",
      "..LWWWWWWWWWWL..",
      "..LWWWWWWWWWWL..",
      "...LWWWWWWWWL...",
      "....LLLLLLLL....",
      "................",
    ]),
  },
  {
    id: "colourSequence",
    name: "Farbfolge",
    grid: fromRows([
      "................",
      ".RRRRRR..BBBBBB.",
      ".RRRWRR..BWWWWB.",
      ".RRWWWR..BWBBWB.",
      ".RWWWWW..BWBBWB.",
      ".RRRRRR..BWWWWB.",
      ".RRRRRR..BBBBBB.",
      "................",
      "................",
      ".GGGGGG..YYYYYY.",
      ".GGWGGG..YYYWYY.",
      ".GWWWGG..YYWWWY.",
      ".GGWGGG..YWWWWW.",
      ".GGGGGG..YYWWWY.",
      ".GGGGGG..YYYWYY.",
      "................",
    ]),
  },
  {
    id: "stackingTower",
    name: "Stapelturm",
    grid: fromRows([
      "................",
      ".......K........",
      ".......K........",
      ".YYYYYYYY.......",
      ".OOOOOOOO.......",
      "................",
      "......WRRRR.....",
      "......RRRRR.....",
      "....WBBBBBB.....",
      "....BBBBBBB.....",
      ".....WRRRRRRR...",
      ".....RRRRRRRR...",
      "...WBBBBBBBBB...",
      "...BBBBBBBBBB...",
      "..LLLLLLLLLLLL..",
      "..PPPPPPPPPPPP..",
    ]),
  },
  {
    id: "hotPotato",
    name: "Heiße Kartoffel",
    grid: fromRows([
      "....W...W.......",
      "...W...W...W....",
      "....W...W...W...",
      "...W...W...W....",
      "................",
      "....KKKKKKK.....",
      "...KNNONNNNK....",
      "..KNNOONNNNNK...",
      "..KNNNNNNKNNK...",
      ".KNNKNNNNNNNNK..",
      ".KNNNNNNNNKNNK..",
      ".KNNNNNNNNNNNK..",
      "..KNNNKNNNNNK...",
      "...KNNNNNNNK....",
      "....KKKKKKK.....",
      "................",
    ]),
  },
  {
    id: "reactionRound",
    name: "Reaktion",
    grid: fromRows([
      "................",
      ".........YYYY...",
      "........YYYO....",
      ".......YYYO.....",
      "......YYYO......",
      ".....YYYO.......",
      "....YYYYYYYYO...",
      "...YYYYYYYYO....",
      "........YYO.....",
      ".......YYO......",
      "......YYO.......",
      ".....YYO........",
      "....YYO.........",
      "...YO...........",
      "..Y.............",
      "................",
    ]),
  },
  {
    id: "taboo",
    name: "Wortverbot",
    grid: fromRows([
      "................",
      "..WWWWWWWWWWWW..",
      ".WWWWWWWWWWWWWW.",
      ".WWRRWWWWWWRRWW.",
      ".WWWRRWWWWRRWWW.",
      ".WWWWRRWWRRWWWW.",
      ".WWWWWRRRRWWWWW.",
      ".WWWWWRRRRWWWWW.",
      ".WWWWRRWWRRWWWW.",
      ".WWWRRWWWWRRWWW.",
      ".WWRRWWWWWWRRWW.",
      ".WWWWWWWWWWWWWW.",
      "..WWWWWWWWWWWW..",
      "...WWW..........",
      "...WW...........",
      "...W............",
    ]),
  },
  {
    id: "pictureZoom",
    name: "Bildzoom",
    grid: fromRows([
      "................",
      "...LLLLLL.......",
      "..LbbbbbbL......",
      ".LbbbbbbbbL.....",
      ".LbbbbbYbbL.....",
      ".LbbbbbbbbL.....",
      ".LbbbGbbbbL.....",
      ".LbbGGGbbbL.....",
      ".LbGGGGGbbL.....",
      "..LGGGGGGL......",
      "...LLLLLLOO.....",
      "..........OOO...",
      "...........OOO..",
      "............OOO.",
      ".............OO.",
      "................",
    ]),
  },
];

module.exports = { PALETTE, MOTIFS };
