declare global {
  interface Window {
    playedSounds?: string[][]
    openAudioContexts?: number
  }
}

export type FakeAudioOptions = { startsRunning: boolean }

// Self-contained, so that Playwright can hand it to a browser as an init script.
export function installFakeAudioContext({ startsRunning }: FakeAudioOptions) {
  const playedSounds: string[][] = []
  window.playedSounds = playedSounds
  window.openAudioContexts = 0

  class FakeAudioParam {
    value = 1
    setValueAtTime() {
      return this
    }
    linearRampToValueAtTime() {
      return this
    }
    exponentialRampToValueAtTime() {
      return this
    }
  }

  class FakeNode {
    readonly targets: FakeNode[] = []
    connect(target: FakeNode) {
      this.targets.push(target)
      return target
    }
  }

  class FakeGain extends FakeNode {
    readonly gain = new FakeAudioParam()
    sound?: string[]
  }

  class FakeOscillator extends FakeNode {
    type = 'sine'
    readonly frequency = new FakeAudioParam()
    start() {
      soundReachedBy(this)?.push(this.type)
    }
    stop() {}
  }

  // Only the title music is computed into a buffer; recordings need decodeAudioData, which is missing.
  class FakeBufferSource extends FakeNode {
    buffer?: object
    loop = false
    start() {
      soundReachedBy(this)?.push('music')
    }
    stop() {}
  }

  const destination = new FakeNode()

  // A sound is the gain node that leads to the speakers; every tone started into it belongs to it.
  function soundReachedBy(node: FakeNode): string[] | undefined {
    if (node.targets.includes(destination) && node instanceof FakeGain) {
      if (!node.sound) {
        node.sound = []
        playedSounds.push(node.sound)
      }
      return node.sound
    }
    for (const target of node.targets) {
      const sound = soundReachedBy(target)
      if (sound) {
        return sound
      }
    }
    return undefined
  }

  class FakeAudioContext extends EventTarget {
    state: AudioContextState = startsRunning ? 'running' : 'suspended'
    readonly currentTime = 0
    readonly destination = destination
    constructor() {
      super()
      window.openAudioContexts! += 1
    }
    createGain() {
      return new FakeGain()
    }
    createOscillator() {
      return new FakeOscillator()
    }
    createBuffer(_channels: number, length: number, sampleRate: number) {
      return { duration: length / sampleRate, copyToChannel() {} }
    }
    createBufferSource() {
      return new FakeBufferSource()
    }
    async suspend() {
      this.state = 'suspended'
      this.dispatchEvent(new Event('statechange'))
    }
    async resume() {
      this.state = 'running'
      this.dispatchEvent(new Event('statechange'))
    }
    async close() {
      this.state = 'closed'
      window.openAudioContexts! -= 1
    }
  }

  window.AudioContext = FakeAudioContext as unknown as typeof AudioContext
}

const SOUNDS_BY_TONES: Record<string, string> = {
  sawtooth: 'buzzer',
  'square sine': 'roundStart',
  'sine sine': 'points',
  'triangle triangle triangle triangle': 'fanfare',
}

export function namesOf(playedSounds: string[][] | undefined) {
  return (playedSounds ?? []).map((tones) => SOUNDS_BY_TONES[tones.join(' ')] ?? tones.join(' '))
}
