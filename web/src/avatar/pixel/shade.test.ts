import { shadeOf } from './shade'

describe('shadeOf', () => {
  it('darkens every channel of a hex colour to 72 percent', () => {
    expect(shadeOf('#ffffff')).toBe('#b8b8b8')
    expect(shadeOf('#FF0000')).toBe('#b80000')
    expect(shadeOf('#000000')).toBe('#000000')
  })

  it('mixes a CSS variable with black', () => {
    expect(shadeOf('var(--team-red)')).toBe('color-mix(in srgb, var(--team-red) 72%, black)')
  })

  it('leaves out a colour it does not know', () => {
    expect(shadeOf(undefined)).toBeUndefined()
    expect(shadeOf('#fff')).toBeUndefined()
    expect(shadeOf('red')).toBeUndefined()
    expect(shadeOf('var(--x); background: url(x)')).toBeUndefined()
  })
})
