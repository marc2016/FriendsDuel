import { softLine } from '@/rounds/pixelSnakes/softLine'

describe('the soft line of a snake', () => {
  it('goes straight from the head to the tail', () => {
    expect(
      softLine([
        { x: 3, y: 1 },
        { x: 1, y: 1 },
      ]),
    ).toBe('M3 1L1 1')
  })

  it('takes a turn in a curve that starts half a place before it', () => {
    expect(
      softLine([
        { x: 1, y: 2 },
        { x: 1, y: 1 },
        { x: 2, y: 1 },
      ]),
    ).toBe('M1 2L1 1.5Q1 1 1.5 1L2 1')
  })

  it('makes the curve smaller while the head has only just turned', () => {
    expect(
      softLine([
        { x: 1, y: 1.25 },
        { x: 1, y: 1 },
        { x: 2, y: 1 },
      ]),
    ).toBe('M1 1.25L1 1.125Q1 1 1.125 1L2 1')
  })

  it('stays where it is when the head has not left its place yet', () => {
    expect(
      softLine([
        { x: 1, y: 1 },
        { x: 1, y: 1 },
        { x: 2, y: 1 },
      ]),
    ).toBe('M1 1L1 1Q1 1 1 1L2 1')
  })
})
