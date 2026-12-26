import { listenForTheEnd, loudnessOf } from './endOfSpeech'

describe('the end of speech', () => {
  it('comes after a short silence', () => {
    const hear = listenForTheEnd(0)

    expect(hear(0.002, 0)).toBe('listening')
    expect(hear(0.2, 500)).toBe('listening')
    expect(hear(0.002, 1000)).toBe('listening')
    expect(hear(0.2, 1500)).toBe('listening')
    expect(hear(0.002, 2600)).toBe('listening')
    expect(hear(0.002, 2700)).toBe('finished')
  })

  it('does not take the noise of the room for speech', () => {
    const hear = listenForTheEnd(0)

    hear(0.03, 0)
    hear(0.2, 500)

    expect(hear(0.04, 1700)).toBe('finished')
  })

  it('hears a player who speaks from the first moment', () => {
    const hear = listenForTheEnd(0)

    hear(0.2, 0)

    expect(hear(0.01, 1200)).toBe('finished')
  })

  it('does not take the silence of a starting microphone for the quiet of the room', () => {
    const hear = listenForTheEnd(0)

    hear(0, 0)
    hear(0.02, 100)
    hear(0.03, 200)

    expect(hear(0.03, 6000)).toBe('nothing')
  })

  it('gives up when nobody speaks', () => {
    const hear = listenForTheEnd(0)

    expect(hear(0.002, 5900)).toBe('listening')
    expect(hear(0.002, 6000)).toBe('nothing')
  })

  it('measures how loud samples are', () => {
    expect(loudnessOf(new Float32Array([0.5, -0.5]))).toBeCloseTo(0.5)
  })
})
