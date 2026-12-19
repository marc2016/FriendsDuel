import { describe, expect, it } from 'vitest'
import {
  encodePoints,
  mergedStrokes,
  pieceText,
  readPiece,
  strokesOf,
} from '@/rounds/drawingGuess/strokes'

describe('strokes', () => {
  it('writes every point as x and y in two base 36 digits each, kept on the sheet', () => {
    expect(
      encodePoints([
        [10, 11],
        [1000, 750],
        [-5, 900],
      ]),
    ).toBe('0a0brsku00ku')
    expect(pieceText(3, 'e', [[10, 11]])).toBe('3:e:0a0b')
  })

  it('reads a piece back and refuses anything else', () => {
    expect(readPiece('3:2:0a0brsku')).toEqual({
      id: 3,
      tool: '2',
      points: [
        [10, 11],
        [1000, 750],
      ],
    })
    expect(readPiece('3:9:0a0b')).toBeUndefined()
  })

  it('puts the pieces of one stroke together in the order they came', () => {
    expect(strokesOf(['1:0:0a0b', '2:1:0c0d', '1:0:0e0f'])).toEqual([
      {
        id: 1,
        tool: '0',
        points: [
          [10, 11],
          [14, 15],
        ],
      },
      { id: 2, tool: '1', points: [[12, 13]] },
    ])
  })

  it('keeps the longer of the own and the server stroke so the drawer sees no gap', () => {
    const server = strokesOf(['1:0:0a0b', '2:0:0c0d'])
    const own = [
      {
        id: 2,
        tool: '0',
        points: [
          [12, 13],
          [20, 20],
        ] as [number, number][],
      },
    ]

    expect(mergedStrokes(server, own).map((stroke) => stroke.points.length)).toEqual([1, 2])
  })
})
