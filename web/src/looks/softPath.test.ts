import { softPath } from './softPath'

const path = (rows: string[]) => softPath(rows, (cell) => cell === '#')

describe('softPath', () => {
  it('turns one cell into a round dot', () => {
    const dot = path(['#'])

    expect(dot.match(/Q/g)).toHaveLength(4)
    expect(dot).toContain('Q1 0 1 0.5')
  })

  it('leaves out corners along a straight side', () => {
    expect(path(['###']).match(/Q/g)).toHaveLength(4)
  })

  it('draws a hole as a loop of its own', () => {
    expect(path(['###', '#.#', '###']).match(/M/g)).toHaveLength(2)
  })

  it('keeps cells apart that touch only at a corner, whichever way they lie', () => {
    expect(path(['#.', '.#']).match(/M/g)).toHaveLength(2)
    expect(path(['.#', '#.']).match(/M/g)).toHaveLength(2)
  })

  it('draws nothing for an empty drawing', () => {
    expect(path(['...'])).toBe('')
  })
})
