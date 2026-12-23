import { render, screen } from '@testing-library/react'
import { ROUND_TYPE_BLOCKS, type RoundTypeBlocks } from './roundTypes'

function missingExampleClips(blocks: Partial<Record<string, RoundTypeBlocks>>) {
  return Object.entries(blocks)
    .filter(([, block]) => block?.ExampleClip === undefined)
    .map(([roundType]) => `${roundType}: Der Beispielclip fehlt.`)
}

describe('example clips', () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  })

  it('come with every round type', () => {
    expect(Object.keys(ROUND_TYPE_BLOCKS)).toContain('testRound')
    expect(missingExampleClips(ROUND_TYPE_BLOCKS)).toEqual([])
  })

  it('name a new round type that comes without one', () => {
    const { testRound } = ROUND_TYPE_BLOCKS
    const withoutClip = { ...testRound, ExampleClip: undefined } as unknown as RoundTypeBlocks

    expect(missingExampleClips({ ...ROUND_TYPE_BLOCKS, newGame: withoutClip })).toContain(
      'newGame: Der Beispielclip fehlt.',
    )
  })

  it.each(Object.entries(ROUND_TYPE_BLOCKS))('of %s show the game as an example', (_, block) => {
    const { ExampleClip } = block!

    render(<ExampleClip />)

    const clip = screen.getByRole('figure', { name: 'Beispiel' })
    expect(clip.childElementCount).toBeGreaterThan(1)
  })
})
