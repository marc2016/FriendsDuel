import { bubbleBesideTheHost, widthOfNames, type SofaPlaces } from './sofaPlaces'

const places = (host: number, names: Record<string, number> = {}): SofaPlaces => ({
  host: [host, 0.4],
  names: Object.fromEntries(Object.entries(names).map(([name, left]) => [name, [left, 0.7]])),
})

describe('the texts over the 3D sofa corner', () => {
  it('puts the bubble where there is more room when the host talks to everyone', () => {
    expect(bubbleBesideTheHost(places(0.3))).toMatchObject({ left: '34.5%', right: 'auto' })
    expect(bubbleBesideTheHost(places(0.7))).toMatchObject({ left: 'auto', right: '34.5%' })
  })

  it('hangs above the heads while everyone is in the picture', () => {
    expect(bubbleBesideTheHost(places(0.5))).toMatchObject({ top: 'auto', bottom: '60%' })
  })

  it('never puts the bubble over the guest whom the host asks', () => {
    // Close to a guest on the red sofa the host stands right of the middle, the guest left of it.
    const close = { guest: 'Anna', closeUp: true }
    expect(bubbleBesideTheHost(places(0.57, { Anna: 0.4 }), close)).toMatchObject({
      left: '67%',
      top: '40%',
      maxWidth: '31%',
    })
    expect(bubbleBesideTheHost(places(0.43, { Anna: 0.6 }), close)).toMatchObject({ right: '67%' })
  })

  it('takes the other side at the edge of the picture', () => {
    expect(bubbleBesideTheHost(places(0.2, { Ben: 0.25 }), { guest: 'Ben' })).toMatchObject({
      left: '24.5%',
    })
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
