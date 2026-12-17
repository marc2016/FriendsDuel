import type { AvatarHair } from '@/generated/messages'
import { mirrored, rectangle, type Mask } from './grid'

// Colour roles: O outline, S skin, H hair, T top, K scarf, C cap (top colour), D dungarees,
// P trousers, B shoes, W white, Z top hat, Y hat band, Q crown, J jewel, V headphones, N beanie,
// U beanie brim, L glass lens, G sunglasses, E eye, M mouth, I tongue, A brow, R blush, F freckle,
// X floor shadow. A lower-case letter is the shade tone of its upper-case role.

// The head is a plain rectangle with its outline: columns 9–22, rows 7–20. The face lives
// inside it: brows on rows 10–11, eyes on rows 12–14, mouth on rows 16–18. Hair in front of the
// face and headwear end above row 10 between columns 11 and 20, so they never cover the face.
export const HEAD = rectangle(9, 7, 14, 14, 'S')

// The scarf is one rectangle across the neck, wider than the head.
export const SCARF = rectangle(8, 20, 16, 5, 'K')

const LEFT_LEG: Mask = {
  x: 10,
  y: 36,
  rows: ['.PPPP', '.PPPP', '.PPPP', 'BBBBB', 'BBBBB', 'BBBBB'],
}
export const LEGS = [LEFT_LEG, mirrored(LEFT_LEG)]

// Glasses: one rectangular frame per eye with a light lens, the two frames side by side.
const LEFT_GLASS: Mask = { x: 10, y: 11, rows: ['OOOOOO', 'OLLLLO', 'OLLLLO', 'OLLLLO', 'OOOOOO'] }
export const GLASS_FRAMES = [LEFT_GLASS, mirrored(LEFT_GLASS)]

export const SUNGLASSES: Mask = {
  x: 10,
  y: 12,
  rows: ['GGGGGGGGGGGG', '.GGGG..GGGG.', '.GGGG..GGGG.'],
}

export const FRECKLES: Mask = { x: 10, y: 16, rows: ['F.F......F.F'] }

// The beard covers chin and cheeks; the mouth is cut out of it where the face draws one.
export const BEARD = rectangle(10, 17, 12, 4, 'H')

type HairMasks = { behind?: Mask; front?: Mask }

const SHORT_FRONT: Mask = {
  x: 9,
  y: 4,
  rows: [
    '..HHHHHHHHHH..',
    '.HHHHHHHHHHHH.',
    'HHHHHHHHHHHHHH',
    'HHHHHHHHHHHHHH',
    'HHHHHHHHHHHHHH',
    'HHHHHHHHH..HHH',
  ],
}

export const HAIR_MASKS: Record<AvatarHair, HairMasks> = {
  BALD: {},
  SHORT: { front: SHORT_FRONT },
  CURLY: {
    front: {
      x: 7,
      y: 3,
      rows: [
        '..HHHH.HHHH.HHHH..',
        '.HHHHHHHHHHHHHHHH.',
        'HHHHHHHHHHHHHHHHHH',
        'HHHHHHHHHHHHHHHHHH',
        'HHHHHHHHHHHHHHHHHH',
        'HHHHHHHHHHHHHHHHHH',
        'HHHHHHH.HHHH.HHHHH',
        'HHHH..........HHHH',
        'HHHH..........HHHH',
        'HHHH..........HHHH',
        '.HH............HH.',
      ],
    },
  },
  LONG: {
    behind: {
      x: 6,
      y: 5,
      rows: [...Array.from({ length: 21 }, () => 'HHHHHHHHHHHHHHHHHHHH'), 'HHHHH..........HHHHH'],
    },
    front: {
      x: 9,
      y: 4,
      rows: [
        '..HHHHHHHHHH..',
        '.HHHHHHHHHHHH.',
        'HHHHHHHHHHHHHH',
        'HHHHHHHHHHHHHH',
        'HHHHHH..HHHHHH',
        'HHHHH....HHHHH',
      ],
    },
  },
  BUN: {
    behind: {
      x: 12,
      y: 0,
      rows: ['..HHHH..', '.HHHHHH.', 'HHHHHHHH', 'HHHHHHHH', '.HHHHHH.'],
    },
    front: {
      x: 9,
      y: 4,
      rows: [
        '..HHHHHHHHHH..',
        '.HHHHHHHHHHHH.',
        'HHHHHHHHHHHHHH',
        'HHHHHHHHHHHHHH',
        'HHHHHHHHHHHHHH',
        'HH..........HH',
      ],
    },
  },
  AFRO: {
    behind: {
      x: 5,
      y: 0,
      rows: [
        '....HHHHHHHHHHHHHH....',
        '..HHHHHHHHHHHHHHHHHH..',
        '.HHHHHHHHHHHHHHHHHHHH.',
        ...Array.from({ length: 12 }, () => 'HHHHHHHHHHHHHHHHHHHHHH'),
        '.HHHHHHHHHHHHHHHHHHHH.',
        '..HHHH..........HHHH..',
      ],
    },
    front: {
      x: 9,
      y: 7,
      rows: ['HHHHHHHHHHHHHH', 'HHHHHHHHHHHHHH', 'HH.HHH.HHH.HHH'],
    },
  },
  MOHAWK: {
    front: {
      x: 13,
      y: 0,
      rows: ['.HHHH.', ...Array.from({ length: 8 }, () => 'HHHHHH')],
    },
  },
  CAP: {
    front: {
      x: 9,
      y: 2,
      rows: [
        '..CCCCCCCCCC......',
        '.CCCCCCCCCCCC.....',
        'CCCCCCCCCCCCCC....',
        'CCCCCCCCCCCCCC....',
        'CCCCCCCCCCCCCC....',
        'OOOOOOOOOOOOOOOO..',
        'CCCCCCCCCCCCCCCCCC',
        'CCCCCCCCCCCCCCCCCC',
      ],
    },
  },
  BEANIE: {
    front: {
      x: 8,
      y: 0,
      rows: [
        '......WWWW......',
        '.....WWWWWW.....',
        '......WWWW......',
        '...NNNNNNNNNN...',
        '..NNNNNNNNNNNN..',
        '.NNNNNNNNNNNNNN.',
        'NNNNNNNNNNNNNNNN',
        'UUUUUUUUUUUUUUUU',
        'UUUUUUUUUUUUUUUU',
        'UUUUUUUUUUUUUUUU',
      ],
    },
  },
  TOP_HAT: {
    front: {
      x: 7,
      y: 0,
      rows: [
        '....ZZZZZZZZZZ....',
        '....ZZZZZZZZZZ....',
        '....ZZZZZZZZZZ....',
        '....ZZZZZZZZZZ....',
        '....YYYYYYYYYY....',
        '....YYYYYYYYYY....',
        'ZZZZZZZZZZZZZZZZZZ',
        'ZZZZZZZZZZZZZZZZZZ',
        'ZZZZZZZZZZZZZZZZZZ',
      ],
    },
  },
  CROWN: {
    front: {
      x: 9,
      y: 1,
      rows: [
        'QQ....QQ....QQ',
        'QQQ..QQQQ..QQQ',
        'QQQQQQQQQQQQQQ',
        'QQQQQQJJQQQQQQ',
        'QQQQQQJJQQQQQQ',
        'QQQQQQQQQQQQQQ',
        'QQQQQQQQQQQQQQ',
      ],
    },
  },
  HEADPHONES: {
    front: {
      x: 6,
      y: 3,
      rows: [
        '...VVVVVVVVVVVVVV...',
        '..VVVVVVVVVVVVVVVV..',
        '..VVVVVVVVVVVVVVVV..',
        '..VVV..........VVV..',
        '..VVV..........VVV..',
        '..VVV..........VVV..',
        ...Array.from({ length: 7 }, () => 'VVVVV..........VVVVV'),
      ],
    },
  },
}
