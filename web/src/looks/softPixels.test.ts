import { finenessOf, outlinesOf } from './softPixels'

function outlines(rows: string[]) {
  const data = rows.flatMap((row) => [...row].map((cell) => cell.charCodeAt(0)))
  const found = outlinesOf({ data, width: rows[0].length, height: rows.length })
  return (colour: string) => found.get(colour.charCodeAt(0)) ?? []
}

describe('outlinesOf', () => {
  it('names only the corners of a patch, clockwise', () => {
    expect(outlines(['aaa', 'aaa'])('a')).toEqual([
      [
        { x: 3, y: 0 },
        { x: 3, y: 2 },
        { x: 0, y: 2 },
        { x: 0, y: 0 },
      ],
    ])
  })

  it('gives two patches the same corners along the line between them', () => {
    const of = outlines(['aab', 'abb'])
    const middle = [
      { x: 2, y: 1 },
      { x: 1, y: 1 },
    ]

    for (const colour of ['a', 'b']) expect(of(colour)[0]).toEqual(expect.arrayContaining(middle))
  })

  it('finds every patch and every hole', () => {
    const of = outlines(['aaaaa', 'abaca', 'aaaaa'])

    expect(of('a')).toHaveLength(3)
    expect(of('b')).toHaveLength(1)
    expect(of('c')).toHaveLength(1)
  })

  it('makes large pictures less fine, so that they stay quick to draw', () => {
    expect(finenessOf(32, 44)).toBe(4)
    expect(finenessOf(4000, 4000)).toBe(2)
  })
})
