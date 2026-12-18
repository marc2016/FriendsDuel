import type { AvatarMood } from '../AvatarFigure'
import type { Mask } from './grid'

// One picture of the face per mood, inside the head (columns 10–21, rows 8–19): A brow, E eye,
// M mouth, I tongue, R blush.
export const FACES: Record<AvatarMood, Mask> = {
  idle: {
    x: 10,
    y: 12,
    rows: [
      '..EE....EE..', //
      '..EE....EE..',
      '............',
      '............',
      '...M....M...',
      '....MMMM....',
    ],
  },
  happy: {
    x: 10,
    y: 12,
    rows: [
      '..EE....EE..', //
      '.E..E..E..E.',
      '............',
      '............',
      'RR.MMMMMM.RR',
      '....MIIM....',
    ],
  },
  shocked: {
    x: 10,
    y: 10,
    rows: [
      '.AAAA..AAAA.', //
      '............',
      '..EE....EE..',
      '..EE....EE..',
      '............',
      '............',
      '....MMMM....',
      '....MIIM....',
      '....MMMM....',
    ],
  },
  sad: {
    x: 10,
    y: 10,
    rows: [
      '...AA..AA...', //
      '.AA......AA.',
      '..EE....EE..',
      '..EE....EE..',
      '............',
      '............',
      '....MMMM....',
      '...M....M...',
    ],
  },
}
