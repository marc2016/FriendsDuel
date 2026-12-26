import { installFakeAudioContext, namesOf } from '@/test/FakeAudioContext'
import { TitleMusic } from './TitleMusic'

const samples = vi.hoisted(() => new Float32Array(8))
vi.mock('./titleTheme', () => ({
  THEME_SAMPLE_RATE: 24_000,
  renderTitleTheme: () => Promise.resolve(samples),
}))

const playedMusic = async () => {
  await Promise.resolve()
  await Promise.resolve()
  return namesOf(window.playedSounds)
}
const tap = (target: Element = document.body) =>
  target.dispatchEvent(new Event('pointerup', { bubbles: true }))

function hidePage(hidden: boolean) {
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(hidden)
  document.dispatchEvent(new Event('visibilitychange'))
}

describe('TitleMusic', () => {
  let music: TitleMusic
  let close: () => void

  beforeEach(() => {
    vi.useFakeTimers()
    localStorage.clear()
    installFakeAudioContext({ startsRunning: true })
    music = new TitleMusic()
    close = music.open()
  })

  afterEach(() => {
    close()
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it('asks for no sound before the first action of the user', async () => {
    music.enter('start')

    expect(window.openAudioContexts).toBe(0)
    expect(music.currentChoice()).toBe('on')
  })

  it('starts with the first tap and not again with the next ones', async () => {
    music.enter('start')
    tap()
    tap()

    expect(await playedMusic()).toEqual(['music'])
    expect(window.openAudioContexts).toBe(1)
  })

  it('starts with a key', async () => {
    music.enter('start')
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }))

    expect(await playedMusic()).toEqual(['music'])
  })

  it('waits while the browser does not count the action', () => {
    vi.stubGlobal('navigator', { userActivation: { hasBeenActive: false } })
    music.enter('start')
    tap()
    vi.unstubAllGlobals()

    expect(window.openAudioContexts).toBe(0)
  })

  it('wakes a sound that the browser still held back with the next tap', () => {
    installFakeAudioContext({ startsRunning: false })
    const resume = vi.spyOn(window.AudioContext.prototype, 'resume')
    music.enter('start')
    tap()
    expect(resume).not.toHaveBeenCalled()
    tap()

    expect(resume).toHaveBeenCalledOnce()
  })

  it('plays no note when the first tap mutes it, and remembers that', async () => {
    const button = document.body.appendChild(document.createElement('button'))
    button.dataset.musicSwitch = ''
    music.enter('start')
    tap(button)
    music.toggle()
    button.remove()
    tap()

    expect(await playedMusic()).toEqual([])
    const nextVisit = new TitleMusic()
    nextVisit.enter('start')
    expect(nextVisit.currentChoice()).toBe('muted')
  })

  it('falls silent when muted and starts again at once when switched on', async () => {
    music.enter('start')
    tap()
    music.toggle()
    vi.advanceTimersByTime(200)
    expect(window.openAudioContexts).toBe(0)
    music.toggle()

    expect(window.openAudioContexts).toBe(1)
    expect(music.currentChoice()).toBe('on')
  })

  it('stays on without storage', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    music.enter('start')
    expect(music.currentChoice()).toBe('on')
    music.toggle()

    expect(music.currentChoice()).toBe('muted')
  })

  it('runs on from the start page into the lobby of a room opened there', async () => {
    music.enter('start')
    tap()
    music.openingRoom()
    music.enter('lobby')
    vi.advanceTimersByTime(5000)

    expect(await playedMusic()).toEqual(['music'])
    expect(window.openAudioContexts).toBe(1)
    expect(music.currentChoice()).toBe('on')
  })

  it('does not play in a lobby reached any other way, such as by reloading', () => {
    music.enter('start')
    music.enter('lobby')
    tap()

    expect(window.openAudioContexts).toBe(0)
    expect(music.currentChoice()).toBeUndefined()
  })

  it('fades out within two seconds when the game starts, for the rest of the evening', () => {
    music.enter('start')
    tap()
    music.openingRoom()
    music.enter('lobby')
    music.enter('game')
    expect(window.openAudioContexts).toBe(1)
    vi.advanceTimersByTime(2000)
    expect(window.openAudioContexts).toBe(0)
    music.enter('lobby')
    tap()

    expect(window.openAudioContexts).toBe(0)
    expect(music.currentChoice()).toBeUndefined()
  })

  it('fades out within a second on the way to join a room and stays silent there', () => {
    music.enter('start')
    tap()
    music.enter('join')
    vi.advanceTimersByTime(1000)
    music.enter('lobby')
    tap()

    expect(window.openAudioContexts).toBe(0)
  })

  it('never plays in the spectator view', () => {
    music.enter('watch')
    tap()

    expect(window.openAudioContexts).toBe(0)
    expect(music.currentChoice()).toBeUndefined()
  })

  it('starts by itself after the way back to the start page', () => {
    music.enter('start')
    tap()
    music.enter('game')
    vi.advanceTimersByTime(2000)
    music.enter('start')

    expect(window.openAudioContexts).toBe(1)
  })

  it('pauses while the page is hidden and goes on afterwards', () => {
    const suspend = vi.spyOn(window.AudioContext.prototype, 'suspend')
    const resume = vi.spyOn(window.AudioContext.prototype, 'resume')
    music.enter('start')
    tap()
    hidePage(true)
    expect(suspend).toHaveBeenCalledOnce()
    hidePage(false)

    expect(resume).toHaveBeenCalledOnce()
    expect(window.openAudioContexts).toBe(1)
  })

  it('offers nothing to switch when the browser fails to open its sound', () => {
    window.AudioContext = class {
      constructor() {
        throw new Error('no device')
      }
    } as unknown as typeof AudioContext
    music.enter('start')
    tap()

    expect(music.currentChoice()).toBeUndefined()
  })

  it('leaves no sound open when the page goes away', () => {
    music.enter('start')
    tap()
    close()

    expect(window.openAudioContexts).toBe(0)
  })
})
