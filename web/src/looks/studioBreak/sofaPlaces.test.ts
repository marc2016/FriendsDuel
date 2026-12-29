import {
  bubbleAboveTheHost,
  bubbleBesideTheHost,
  widthOfNames,
  type SofaPlaces,
} from './sofaPlaces'

const places = (host: number, names: Record<string, number> = {}): SofaPlaces => ({
  host: [host, 0.4],
  names: Object.fromEntries(Object.entries(names).map(([name, left]) => [name, [left, 0.7]])),
})

describe('the texts over the 3D sofa corner', () => {
  it('hangs the bubble above the host, but inside the picture and between the scores', () => {
    expect(bubbleAboveTheHost(places(0.4))).toMatchObject({ left: '40%', bottom: '60%' })
    expect(bubbleAboveTheHost(places(0.05))).toMatchObject({ left: '22%' })
    expect(bubbleAboveTheHost(places(0.1), true)).toMatchObject({ left: '50%' })
  })

  it('never puts the bubble over the guest whom the host asks', () => {
    // Close to a guest on the red sofa the host stands right of the middle, the guest left of it.
    expect(bubbleBesideTheHost(places(0.57, { Anna: 0.4 }), 'Anna')).toMatchObject({
      left: '67%',
      top: '40%',
      maxWidth: '31%',
    })
    expect(bubbleBesideTheHost(places(0.43, { Anna: 0.6 }), 'Anna')).toMatchObject({
      right: '67%',
    })
  })

  it('takes the other side at the edge of the picture', () => {
    expect(bubbleBesideTheHost(places(0.2, { Ben: 0.25 }), 'Ben')).toMatchObject({ left: '30%' })
  })

  it('keeps names on a full sofa apart', () => {
    expect(
      widthOfNames([
        [0.1, 0],
        [0.16, 0],
        [0.5, 0],
      ]),
    ).toBeCloseTo(0.06)
    expect(widthOfNames([[0.1, 0]])).toBe(0.16)
  })
})
