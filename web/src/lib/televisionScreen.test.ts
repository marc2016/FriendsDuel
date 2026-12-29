import { isTelevision, layOutForTelevision } from './televisionScreen'

describe('isTelevision', () => {
  it.each([
    'Mozilla/5.0 (SMART-TV; LINUX; Tizen 6.0) AppleWebKit/537.36 Version/6.0 TV Safari/537.36',
    'Mozilla/5.0 (Web0S; Linux/SmartTV) AppleWebKit/537.36 Chrome/94.0 Safari/537.36',
    'Mozilla/5.0 (Linux; Android 9; AFTMM) AppleWebKit/537.36 Silk/120.0 Safari/537.36',
    'Mozilla/5.0 (Linux; Android 12; BRAVIA 4K VH2) AppleWebKit/537.36 Chrome/120.0',
  ])('knows a television: %s', (userAgent) => expect(isTelevision(userAgent)).toBe(true))

  it.each([
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1',
    'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36',
  ])('takes everything else for a device of a player: %s', (userAgent) =>
    expect(isTelevision(userAgent)).toBe(false),
  )
})

describe('layOutForTelevision', () => {
  const viewport = document.createElement('meta')

  beforeEach(() => {
    viewport.name = 'viewport'
    viewport.content = 'width=device-width'
    document.head.append(viewport)
  })

  afterEach(() => {
    viewport.remove()
    vi.restoreAllMocks()
  })

  it('gives a television with a small page the layout of a large screen', () => {
    vi.spyOn(window.navigator, 'userAgent', 'get').mockReturnValue('SMART-TV')
    layOutForTelevision()
    expect(viewport.content).toBe('width=1920')
  })

  it('leaves phones and computers alone', () => {
    layOutForTelevision()
    expect(viewport.content).toBe('width=device-width')
  })
})
