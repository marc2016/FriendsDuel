import { windowZoom } from './zoom'

const seenWidth = (width: number) => (width < 460 ? 240 : width < 900 ? 340 : 480)

describe('the zoom of a window onto a world', () => {
  it('shows the usual part in a window of the usual shape', () => {
    expect(windowZoom({ width: 960, height: 540 }, 1, seenWidth, 1440)).toBe(2)
    expect(windowZoom({ width: 1920, height: 1080 }, 2, seenWidth, 1440)).toBe(4)
  })

  it('shows more to the sides in a wide window instead of everything larger', () => {
    expect(windowZoom({ width: 1400, height: 540 }, 1, seenWidth, 1440)).toBe(2)
  })

  it('never shows more than the world has from side to side', () => {
    expect(windowZoom({ width: 1440, height: 540 }, 1, seenWidth, 576)).toBe(2.5)
  })

  it('stays as it is on a phone, also in a low window', () => {
    expect(windowZoom({ width: 1080, height: 500 }, 3, seenWidth, 100)).toBe(5)
  })
})
