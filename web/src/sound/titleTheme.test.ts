import {
  notesOf,
  renderTitleTheme,
  THEME_SAMPLE_RATE,
  THEME_SECONDS,
  TITLE_THEME,
} from './titleTheme'

describe('titleTheme', () => {
  it('is a loop of exactly 30 seconds', async () => {
    expect(THEME_SECONDS).toBe(30)
    expect(await renderTitleTheme()).toHaveLength(30 * THEME_SAMPLE_RATE)
  })

  it('fills every bar of the melody exactly', () => {
    for (const { melody } of TITLE_THEME) {
      const steps = melody.split(' ').map((token) => Number(token.split(':')[1]))
      expect(steps.reduce((sum, length) => sum + length, 0)).toBe(16)
      expect(notesOf(melody).every(({ start, steps }) => start + steps <= 16)).toBe(true)
    }
  })

  it('starts and ends in silence, so that the next loop follows without a click', async () => {
    const samples = await renderTitleTheme()

    expect(Math.abs(samples[0])).toBeLessThan(0.001)
    expect(Math.max(...samples.slice(-50).map(Math.abs))).toBeLessThan(0.01)
  })

  it('never leaves the range of a sample', async () => {
    const samples = await renderTitleTheme()

    expect(samples.every((sample) => Math.abs(sample) < 1)).toBe(true)
  })
})
