import { rememberQuality, rememberedQuality } from '@/looks/stage3d/quality'

const STORAGE_NAME = 'friendsduel.stage3d-quality'

describe('the quality of the 3D show', () => {
  beforeEach(() => window.localStorage.clear())

  it('starts at the highest level', () => {
    expect(rememberedQuality()).toBe(2)
  })

  it('stays at the level the device could show', () => {
    rememberQuality(0)

    expect(rememberedQuality()).toBe(0)
  })

  it('can be fixed for tests', () => {
    window.localStorage.setItem(STORAGE_NAME, 'fixed')

    expect(rememberedQuality()).toBe('fixed')
  })

  it.each(['', '7', 'high'])('takes no notice of the stored value "%s"', (stored) => {
    window.localStorage.setItem(STORAGE_NAME, stored)

    expect(rememberedQuality()).toBe(2)
  })
})
