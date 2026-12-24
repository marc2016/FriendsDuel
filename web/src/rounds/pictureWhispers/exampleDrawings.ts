import { pieceText, type Point } from '@/rounds/drawingGuess/strokes'

const BLACK = '0'
const RED = '1'
const BLUE = '2'
const YELLOW = '4'
const BROWN = '5'

function oval([x, y]: Point, width: number, height = width): Point[] {
  return Array.from({ length: 25 }, (_, step) => {
    const angle = (step / 24) * 2 * Math.PI
    return [x + width * Math.cos(angle), y + height * Math.sin(angle)]
  })
}

function drawn(lines: [tool: string, points: Point[]][]) {
  return lines.map(([tool, points], index) => pieceText(index + 1, tool, points))
}

/** What Carla draws of "Ein Pinguin bestellt Pizza". */
export const PENGUIN_WITH_PIZZA = drawn([
  [BLACK, oval([380, 370], 150, 210)],
  [BLACK, oval([385, 430], 85, 140)],
  [BLACK, oval([330, 270], 12)],
  [BLACK, oval([420, 270], 12)],
  [
    YELLOW,
    [
      [355, 310],
      [405, 325],
      [360, 345],
      [355, 310],
    ],
  ],
  [
    BLACK,
    [
      [240, 340],
      [160, 450],
      [245, 460],
    ],
  ],
  [
    BLACK,
    [
      [520, 330],
      [630, 390],
    ],
  ],
  [
    BROWN,
    [
      [620, 290],
      [900, 350],
      [680, 520],
      [620, 290],
    ],
  ],
  [RED, oval([710, 370], 24)],
  [RED, oval([775, 360], 24)],
  [RED, oval([700, 440], 24)],
  [
    YELLOW,
    [
      [320, 580],
      [270, 620],
      [360, 615],
    ],
  ],
  [
    YELLOW,
    [
      [440, 580],
      [420, 620],
      [510, 610],
    ],
  ],
])

/** What Dennis draws of "Ein Kellner serviert Torte". */
export const WAITER_WITH_CAKE = drawn([
  [BLACK, oval([330, 170], 80, 90)],
  [BLACK, oval([300, 155], 10)],
  [BLACK, oval([360, 155], 10)],
  [
    BLACK,
    [
      [290, 205],
      [330, 225],
      [370, 205],
    ],
  ],
  [
    RED,
    [
      [290, 275],
      [370, 325],
      [370, 275],
      [290, 325],
      [290, 275],
    ],
  ],
  [
    BLACK,
    [
      [330, 260],
      [330, 500],
      [250, 680],
    ],
  ],
  [
    BLACK,
    [
      [330, 500],
      [410, 680],
    ],
  ],
  [
    BLACK,
    [
      [330, 350],
      [220, 430],
      [290, 500],
    ],
  ],
  [
    BLACK,
    [
      [330, 350],
      [500, 370],
      [560, 310],
    ],
  ],
  [
    BLACK,
    [
      [450, 300],
      [880, 300],
    ],
  ],
  [
    RED,
    [
      [520, 295],
      [520, 190],
      [810, 190],
      [810, 295],
    ],
  ],
  [
    RED,
    [
      [520, 240],
      [590, 260],
      [660, 235],
      [730, 260],
      [810, 235],
    ],
  ],
  [
    BLUE,
    [
      [590, 185],
      [590, 120],
    ],
  ],
  [
    BLUE,
    [
      [665, 185],
      [665, 120],
    ],
  ],
  [
    BLUE,
    [
      [740, 185],
      [740, 120],
    ],
  ],
  [
    YELLOW,
    [
      [590, 105],
      [590, 85],
    ],
  ],
  [
    YELLOW,
    [
      [665, 105],
      [665, 85],
    ],
  ],
  [
    YELLOW,
    [
      [740, 105],
      [740, 85],
    ],
  ],
])
