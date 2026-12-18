export type LoadStatus = 'none' | 'loading' | 'ready' | 'failed'

type Playing = { url: string; startedAt: number }

const VOLUME = 0.8

/**
 * Plays the snippets of the music quiz with Web Audio. Every device loads a snippet during the
 * lead-in and starts it when the server says so; a device that is late, or switches its sound on
 * later, starts at the place where the others are, and plays nothing once the snippet is over.
 */
export class SnippetPlayer {
  private context?: AudioContext
  private readonly buffers = new Map<string, AudioBuffer | 'loading' | 'failed'>()
  private readonly listeners = new Set<() => void>()
  private playing?: Playing
  private source?: AudioBufferSourceNode
  private soundOn = true
  private version = 0

  constructor(
    private readonly createContext: () => AudioContext,
    private readonly load: (url: string) => Promise<ArrayBuffer> = loadOverHttp,
    private readonly now: () => number = () => performance.now(),
  ) {}

  open() {
    const context = this.createContext()
    context.addEventListener('statechange', () => {
      this.changed()
      this.playFromWhereTheOthersAre()
    })
    this.context = context
    this.changed()
  }

  close() {
    this.silence()
    void this.context?.close()
    this.context = undefined
    this.changed()
  }

  get locked() {
    return this.context?.state !== 'running'
  }

  get snapshot() {
    return this.version
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  statusOf(url: string | null | undefined): LoadStatus {
    if (!url) {
      return 'none'
    }
    const buffer = this.buffers.get(url)
    if (buffer === undefined) {
      return 'none'
    }
    return typeof buffer === 'string' ? buffer : 'ready'
  }

  prepare(url: string) {
    if (this.buffers.has(url)) {
      return
    }
    this.buffers.set(url, 'loading')
    this.changed()
    this.load(url)
      .then((bytes) => decoderOf(this.context).decodeAudioData(bytes))
      .then(
        (buffer) => this.buffers.set(url, buffer),
        () => this.buffers.set(url, 'failed'),
      )
      .finally(() => {
        this.changed()
        if (this.playing?.url === url) {
          this.playFromWhereTheOthersAre()
        }
      })
  }

  start(url: string, startedAt = this.now()) {
    this.prepare(url)
    this.playing = { url, startedAt }
    this.playFromWhereTheOthersAre()
  }

  isPlaying(url: string) {
    return this.playing?.url === url
  }

  stop() {
    this.playing = undefined
    this.silence()
  }

  setSoundOn(on: boolean) {
    if (on === this.soundOn) {
      return
    }
    this.soundOn = on
    if (on) {
      this.playFromWhereTheOthersAre()
    } else {
      this.silence()
    }
  }

  unlock() {
    void this.context?.resume()
  }

  private playFromWhereTheOthersAre() {
    this.silence()
    const playing = this.playing
    const context = this.context
    if (!playing || !this.soundOn || context?.state !== 'running') {
      return
    }
    const buffer = this.buffers.get(playing.url)
    if (buffer === undefined || typeof buffer === 'string') {
      return
    }
    const offset = Math.max(0, (this.now() - playing.startedAt) / 1000)
    if (offset >= buffer.duration) {
      return
    }
    const voice = context.createGain()
    voice.gain.value = VOLUME
    voice.connect(context.destination)
    const source = context.createBufferSource()
    source.buffer = buffer
    source.connect(voice)
    source.start(0, offset)
    this.source = source
  }

  private silence() {
    try {
      this.source?.stop()
    } catch {
      // A source that has not started or has ended may refuse to stop; it is silent anyway.
    }
    this.source?.disconnect()
    this.source = undefined
  }

  private changed() {
    this.version++
    for (const listener of this.listeners) {
      listener()
    }
  }
}

function decoderOf(context: AudioContext | undefined) {
  if (!context) {
    throw new Error('The player is closed')
  }
  return context
}

async function loadOverHttp(url: string) {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Snippet answered ${response.status}`)
  }
  return response.arrayBuffer()
}
