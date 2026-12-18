import { SnippetPlayer } from './snippetPlayer'

class FakeSource {
  buffer: unknown
  startedWith?: [number, number]
  stopped = false
  connect() {}
  disconnect() {}
  start(when: number, offset: number) {
    this.startedWith = [when, offset]
  }
  stop() {
    this.stopped = true
  }
}

class FakeContext extends EventTarget {
  state: AudioContextState = 'suspended'
  destination = {}
  sources: FakeSource[] = []
  closed = false
  createGain() {
    return { gain: { value: 1 }, connect() {} }
  }
  createBufferSource() {
    const source = new FakeSource()
    this.sources.push(source)
    return source
  }
  decodeAudioData(bytes: ArrayBuffer) {
    if (bytes.byteLength === 0) {
      return Promise.reject(new Error('broken'))
    }
    return Promise.resolve({ duration: 5 })
  }
  resume() {
    this.state = 'running'
    this.dispatchEvent(new Event('statechange'))
    return Promise.resolve()
  }
  close() {
    this.closed = true
    return Promise.resolve()
  }
}

function playerWith(clock: { now: number }, bytes = new ArrayBuffer(8)) {
  const context = new FakeContext()
  const player = new SnippetPlayer(
    () => context as unknown as AudioContext,
    () => Promise.resolve(bytes),
    () => clock.now,
  )
  player.open()
  return { player, context }
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

describe('SnippetPlayer', () => {
  it('waits for the touch that unlocks the sound, then plays from where the others are', async () => {
    const clock = { now: 1000 }
    const { player, context } = playerWith(clock)
    player.prepare('/s')
    await flush()
    expect(player.statusOf('/s')).toBe('ready')

    player.start('/s', 1000)
    expect(player.locked).toBe(true)
    expect(context.sources).toHaveLength(0)

    clock.now = 3500
    player.unlock()
    expect(player.locked).toBe(false)
    expect(context.sources.at(-1)?.startedWith).toEqual([0, 2.5])
  })

  it('plays nothing once the snippet is over and stops on demand', async () => {
    const clock = { now: 0 }
    const { player, context } = playerWith(clock)
    await context.resume()
    player.start('/s', 0)
    await flush()
    const source = context.sources.at(-1)!
    expect(source.startedWith).toEqual([0, 0])

    player.stop()
    expect(source.stopped).toBe(true)
    expect(player.isPlaying('/s')).toBe(false)

    clock.now = 6000
    player.start('/s', 0)
    expect(context.sources).toHaveLength(1)
  })

  it('goes silent when the sound is switched off and joins again when switched on', async () => {
    const clock = { now: 0 }
    const { player, context } = playerWith(clock)
    await context.resume()
    player.start('/s', 0)
    await flush()

    player.setSoundOn(false)
    expect(context.sources[0].stopped).toBe(true)
    clock.now = 1000
    player.setSoundOn(true)
    expect(context.sources[1].startedWith).toEqual([0, 1])
  })

  it('reports a snippet that cannot be decoded and closes its context', async () => {
    const { player, context } = playerWith({ now: 0 }, new ArrayBuffer(0))
    const listener = vi.fn()
    player.subscribe(listener)
    player.prepare('/broken')
    expect(player.statusOf('/broken')).toBe('loading')
    await flush()

    expect(player.statusOf('/broken')).toBe('failed')
    expect(player.statusOf(null)).toBe('none')
    expect(listener).toHaveBeenCalled()
    player.close()
    expect(context.closed).toBe(true)
  })
})
