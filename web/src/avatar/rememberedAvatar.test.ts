import type { Avatar } from '@/generated/messages'
import { rememberAvatar, rememberedAvatar } from './rememberedAvatar'

const CURLS: Avatar = {
  build: 'STURDY',
  skin: 'MINT',
  hair: 'CURLY',
  hairColour: 'PINK',
  top: 'JACKET',
  topColour: 'TEAL',
  extras: ['GLASSES', 'BEARD'],
}

describe('rememberedAvatar', () => {
  beforeEach(() => window.localStorage.clear())
  afterEach(() => vi.restoreAllMocks())

  it('gives back the figure the device remembered', () => {
    rememberAvatar(CURLS)

    expect(rememberedAvatar()).toEqual(CURLS)
  })

  it('gives nothing on a device that never remembered a figure', () => {
    expect(rememberedAvatar()).toBeUndefined()
  })

  it.each(['{kaputt', 'null', '42', '"CURLY"'])(
    'gives nothing for the broken memory %s',
    (broken) => {
      window.localStorage.setItem('friendsduel.avatar', broken)

      expect(rememberedAvatar()).toBeUndefined()
    },
  )

  it.each([
    { ...CURLS, hair: 'DREADLOCKS' },
    { ...CURLS, topColour: '<script>alert(1)</script>' },
    { ...CURLS, extras: ['MONOCLE'] },
    { ...CURLS, extras: ['GLASSES', 'SUNGLASSES'] },
    { ...CURLS, extras: ['BEARD', 'BEARD'] },
    { ...CURLS, extras: 'BEARD' },
    { ...CURLS, build: undefined },
  ])('gives nothing for a remembered figure the kit does not offer: %o', (unknown) => {
    window.localStorage.setItem('friendsduel.avatar', JSON.stringify(unknown))

    expect(rememberedAvatar()).toBeUndefined()
  })

  it('neither remembers nor fails when the browser allows the page no storage', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Speicher gesperrt', 'SecurityError')
    })
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Speicher gesperrt', 'SecurityError')
    })

    expect(() => rememberAvatar(CURLS)).not.toThrow()
    expect(rememberedAvatar()).toBeUndefined()
  })
})
