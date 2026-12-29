import { afterEach, describe, expect, it, vi } from 'vitest'
import { SoundBoard } from './SoundBoard'

class FakeParam {
  value = 1
  setValueAtTime = vi.fn()
  exponentialRampToValueAtTime = vi.fn()
  cancelScheduledValues = vi.fn()
}

function fakeContext() {
  const sources: {
    loop: boolean
    start: ReturnType<typeof vi.fn>
    stop: ReturnType<typeof vi.fn>
    onended: () => void
  }[] = []
  const node = () => ({ connect: (target: unknown) => target })
  const context = {
    state: 'running',
    currentTime: 0,
    destination: node(),
    addEventListener: vi.fn(),
    close: vi.fn(async () => {}),
    createGain: () => ({ ...node(), gain: new FakeParam() }),
    createBufferSource: () => {
      const source = {
        ...node(),
        buffer: null,
        loop: false,
        start: vi.fn(),
        stop: vi.fn(),
        onended: () => {},
      }
      sources.push(source)
      return source
    },
    decodeAudioData: vi.fn(async () => ({ duration: 1 })),
  }
  return { context, sources }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('SoundBoard recordings', () => {
  function boardWith(ok = true) {
    const { context, sources } = fakeContext()
    vi.stubGlobal(
      'AudioContext',
      vi.fn(function () {
        return context
      }),
    )
    const fetch = vi.fn(async () => ({ ok, arrayBuffer: async () => new ArrayBuffer(1) }))
    vi.stubGlobal('fetch', fetch)
    const board = new SoundBoard()
    board.open()
    return { board, sources, fetch }
  }

  it('plays nothing of a recording before it has arrived', () => {
    const { board, sources } = boardWith()
    expect(board.playRecording('applause')).toBe(false)
    expect(sources).toHaveLength(0)
  })

  it('plays the applause once loaded', async () => {
    const { board, sources, fetch } = boardWith()
    await board.load()
    expect(fetch).toHaveBeenCalledWith('/sounds/applause.mp3')
    expect(board.playRecording('applause')).toBe(true)
    expect(sources[0].start).toHaveBeenCalled()
  })

  it('loads the recordings only once', async () => {
    const { board, fetch } = boardWith()
    await Promise.all([board.load(), board.load()])
    expect(fetch).toHaveBeenCalledTimes(8)
  })

  it('loads what is missing after it was closed while loading', async () => {
    const { board, fetch } = boardWith()
    fetch.mockResolvedValueOnce({ ok: false, arrayBuffer: async () => new ArrayBuffer(1) })
    const interrupted = board.load()
    board.close()
    await interrupted
    vi.stubGlobal(
      'AudioContext',
      vi.fn(function () {
        return fakeContext().context
      }),
    )
    board.open()
    await board.load()
    expect(fetch).toHaveBeenCalledTimes(9)
    expect(fetch).toHaveBeenLastCalledWith('/sounds/talk-show-music.mp3')
  })

  it('lets the host say a line, loaded only when it is due', async () => {
    const { board, sources, fetch } = boardWith()
    await board.speak('game-taboo')
    expect(fetch).toHaveBeenCalledExactlyOnceWith('/sounds/host/game-taboo.mp3')
    expect(sources[0].start).toHaveBeenCalled()
    expect(board.hostIsSpeaking).toBe(true)
    sources[0].onended()
    expect(board.hostIsSpeaking).toBe(false)

    await board.speak('game-taboo')
    expect(fetch).toHaveBeenCalledOnce()
    expect(sources).toHaveLength(2)
  })

  it('lets the host say only the newest line', async () => {
    const { board, sources } = boardWith()
    await Promise.all([board.speak('game-taboo'), board.speak('game-timeline')])
    expect(sources).toHaveLength(1)

    await board.speak('farewell-tie')
    expect(sources[0].stop).toHaveBeenCalled()
    expect(sources).toHaveLength(2)
  })

  it('goes on without a voice when a line is missing', async () => {
    const { board, sources } = boardWith(false)
    await board.speak('game-taboo')
    expect(sources).toHaveLength(0)
    expect(board.hostIsSpeaking).toBe(false)
  })

  it('keeps its tones when a recording is missing', async () => {
    const { board } = boardWith(false)
    await board.load()
    expect(board.playRecording('applause')).toBe(false)
  })

  it('starts the music wanted before the recordings arrived, in a loop, and fades it out', async () => {
    const { board, sources } = boardWith()
    board.startMusic('talkShowMusic')
    expect(sources).toHaveLength(0)
    await board.load()
    expect(sources).toHaveLength(1)
    expect(sources[0].loop).toBe(true)
    board.stopMusic()
    expect(sources[0].stop).toHaveBeenCalledWith(1.5)
  })

  it('changes from the music of the red carpet to that of the studio', async () => {
    const { board, sources } = boardWith()
    await board.load()
    board.startMusic('arrivalMusic')
    board.startMusic('talkShowMusic')
    expect(sources).toHaveLength(2)
    expect(sources[0].stop).toHaveBeenCalledWith(1.5)
    expect(sources[1].stop).not.toHaveBeenCalled()
  })

  it('does not start music that was stopped before the recordings arrived', async () => {
    const { board, sources } = boardWith()
    board.startMusic('talkShowMusic')
    board.stopMusic()
    await board.load()
    expect(sources).toHaveLength(0)
  })
})
