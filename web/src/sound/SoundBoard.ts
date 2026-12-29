export type Sound = 'buzzer' | 'roundStart' | 'points' | 'fanfare' | 'signal' | 'plop'

export type Tone = {
  type: OscillatorType
  frequency: number
  endFrequency?: number
  delay: number
  duration: number
}

const VOLUME = 0.3
const SILENCE = 0.001
const MUSIC_VOLUME = 0.25
const MUSIC_FADE_SECONDS = 1.5
/** The music steps back while the host speaks. */
const MUSIC_VOLUME_BELOW_VOICE = 0.07
const DUCK_SECONDS = 0.3
const VOICE_VOLUME = 0.8

/** Recorded sounds under public/sounds, see docs/betrieb.md for where they come from. */
export type Recording =
  | MusicTrack
  | 'applause'
  | 'ooh'
  | 'cameraMove'
  | 'cameraClick'
  | 'arrivalCheer'
  | 'arrivalApplause'

/** What runs in a loop: the talk show corner has its music, and so has the red carpet. */
export type MusicTrack = 'talkShowMusic' | 'arrivalMusic'

const RECORDINGS: Record<Recording, string> = {
  talkShowMusic: '/sounds/talk-show-music.mp3',
  applause: '/sounds/applause.mp3',
  ooh: '/sounds/ooh.mp3',
  cameraMove: '/sounds/camera-move.mp3',
  arrivalMusic: '/sounds/arrival-music.mp3',
  cameraClick: '/sounds/camera-click.mp3',
  arrivalCheer: '/sounds/arrival-cheer.mp3',
  arrivalApplause: '/sounds/arrival-applause.mp3',
}

const TONES: Record<Sound, Tone[]> = {
  plop: [
    { type: 'triangle', frequency: 420, delay: 0, duration: 0.05 },
    { type: 'triangle', frequency: 640, delay: 0.05, duration: 0.06 },
  ],
  buzzer: [{ type: 'sawtooth', frequency: 140, delay: 0, duration: 0.4 }],
  roundStart: [
    { type: 'square', frequency: 220, endFrequency: 880, delay: 0, duration: 0.35 },
    { type: 'sine', frequency: 90, delay: 0.35, duration: 0.3 },
  ],
  points: [
    { type: 'sine', frequency: 1320, delay: 0, duration: 0.6 },
    { type: 'sine', frequency: 1760, delay: 0.08, duration: 0.6 },
  ],
  signal: [
    { type: 'square', frequency: 1568, delay: 0, duration: 0.12 },
    { type: 'square', frequency: 2093, delay: 0.1, duration: 0.25 },
  ],
  fanfare: [
    { type: 'triangle', frequency: 523, delay: 0, duration: 0.2 },
    { type: 'triangle', frequency: 659, delay: 0.15, duration: 0.2 },
    { type: 'triangle', frequency: 784, delay: 0.3, duration: 0.2 },
    { type: 'triangle', frequency: 1047, delay: 0.45, duration: 1.2 },
  ],
}

export class SoundBoard {
  private context?: AudioContext
  private readonly recordings = new Map<Recording, AudioBuffer>()
  private music?: { track: MusicTrack; source: AudioBufferSourceNode; gain: GainNode }
  private readonly hostLines = new Map<string, AudioBuffer>()
  private hostSpeaks?: { source?: AudioBufferSourceNode }
  private loadedFor?: AudioContext
  private musicWanted?: MusicTrack
  private readonly listeners = new Set<() => void>()

  get unlocked() {
    return this.context && this.context.state === 'running'
  }

  open() {
    this.context = new AudioContext()
    this.context.addEventListener('statechange', this.tellListeners)
    this.tellListeners()
  }

  close() {
    void this.context?.close()
    this.context = undefined
    this.music = undefined
    this.hostSpeaks = undefined
    this.tellListeners()
  }

  unlock() {
    void this.context?.resume()
  }

  onUnlockChange = (listener: () => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  private readonly tellListeners = () => {
    for (const listener of this.listeners) {
      listener()
    }
  }

  play(sound: Sound) {
    this.playTones(TONES[sound])
  }

  /** Loads the recordings still missing; until one has arrived, playing it does nothing. */
  async load() {
    const context = this.context
    if (!context || typeof fetch !== 'function' || this.loadedFor === context) {
      return
    }
    this.loadedFor = context
    const missing = (Object.keys(RECORDINGS) as Recording[]).filter(
      (recording) => !this.recordings.has(recording),
    )
    await Promise.all(
      missing.map(async (recording) => {
        try {
          const response = await fetch(RECORDINGS[recording])
          if (!response.ok) {
            return
          }
          this.recordings.set(
            recording,
            await context.decodeAudioData(await response.arrayBuffer()),
          )
        } catch {
          // A missing recording leaves the board with its tones.
        }
      }),
    )
    if (this.musicWanted) {
      this.startMusic(this.musicWanted)
    }
  }

  /** Plays a recording once, after a delay if one is given; says whether it could. */
  playRecording(recording: Recording, delaySeconds = 0, { volume = VOLUME, speed = 1 } = {}) {
    const buffer = this.recordings.get(recording)
    if (!this.context || !buffer) {
      return false
    }
    const source = this.context.createBufferSource()
    source.buffer = buffer
    if (speed !== 1) {
      source.playbackRate.value = speed
    }
    const voice = this.context.createGain()
    voice.gain.value = volume
    source.connect(voice).connect(this.context.destination)
    source.start(this.context.currentTime + delaySeconds)
    return true
  }

  /** Lets music run quietly in a loop, fading in; other music that still runs fades out. */
  startMusic(track: MusicTrack) {
    if (this.music && this.music.track !== track) {
      this.stopMusic()
    }
    this.musicWanted = track
    const buffer = this.recordings.get(track)
    if (!this.context || !buffer || this.music) {
      return
    }
    const source = this.context.createBufferSource()
    source.buffer = buffer
    source.loop = true
    const gain = this.context.createGain()
    const now = this.context.currentTime
    gain.gain.setValueAtTime(SILENCE, now)
    gain.gain.exponentialRampToValueAtTime(
      this.hostSpeaks ? MUSIC_VOLUME_BELOW_VOICE : MUSIC_VOLUME,
      now + MUSIC_FADE_SECONDS,
    )
    source.connect(gain).connect(this.context.destination)
    source.start()
    this.music = { track, source, gain }
  }

  /** Fades the music out. */
  stopMusic() {
    this.musicWanted = undefined
    if (!this.context || !this.music) {
      return
    }
    const { source, gain } = this.music
    const now = this.context.currentTime
    gain.gain.cancelScheduledValues(now)
    gain.gain.setValueAtTime(Math.max(gain.gain.value, SILENCE), now)
    gain.gain.exponentialRampToValueAtTime(SILENCE, now + MUSIC_FADE_SECONDS)
    source.stop(now + MUSIC_FADE_SECONDS)
    this.music = undefined
  }

  get hostIsSpeaking() {
    return this.hostSpeaks !== undefined
  }

  /** Lets the host say a line of HOST_LINES; a line he is still saying ends. */
  async speak(line: string) {
    const context = this.context
    if (!context) {
      return
    }
    this.hushHost()
    const speaking: { source?: AudioBufferSourceNode } = {}
    this.hostSpeaks = speaking
    const buffer = await this.loadHostLine(context, line)
    // Another line may have come up meanwhile, or the sound may have been switched off.
    if (this.hostSpeaks !== speaking) {
      return
    }
    if (!buffer) {
      this.hostSpeaks = undefined
      return
    }
    const source = context.createBufferSource()
    source.buffer = buffer
    const voice = context.createGain()
    voice.gain.value = VOICE_VOLUME
    source.connect(voice).connect(context.destination)
    source.onended = () => {
      if (this.hostSpeaks === speaking) {
        this.hostSpeaks = undefined
        this.fadeMusicTo(MUSIC_VOLUME)
      }
    }
    speaking.source = source
    this.fadeMusicTo(MUSIC_VOLUME_BELOW_VOICE)
    source.start()
  }

  /** Ends what the host is saying. */
  hushHost() {
    const speaking = this.hostSpeaks
    if (!speaking) {
      return
    }
    this.hostSpeaks = undefined
    speaking.source?.stop()
    this.fadeMusicTo(MUSIC_VOLUME)
  }

  // Each line is loaded when it is first due: an evening needs only a few of them.
  private async loadHostLine(context: AudioContext, line: string) {
    const known = this.hostLines.get(line)
    if (known || typeof fetch !== 'function') {
      return known
    }
    try {
      const response = await fetch(`/sounds/host/${line}.mp3`)
      if (!response.ok) {
        return undefined
      }
      const buffer = await context.decodeAudioData(await response.arrayBuffer())
      this.hostLines.set(line, buffer)
      return buffer
    } catch {
      // Without its recording the line stands in the speech bubble only.
      return undefined
    }
  }

  private fadeMusicTo(volume: number) {
    if (!this.context || !this.music) {
      return
    }
    const { gain } = this.music.gain
    const now = this.context.currentTime
    gain.cancelScheduledValues(now)
    gain.setValueAtTime(Math.max(gain.value, SILENCE), now)
    gain.exponentialRampToValueAtTime(volume, now + DUCK_SECONDS)
  }

  /** Free tones, such as the sound of a round type's field. */
  playTones(tones: Tone[]) {
    if (!this.context) {
      return
    }
    const voice = this.context.createGain()
    voice.gain.value = VOLUME
    voice.connect(this.context.destination)
    for (const tone of tones) {
      playTone(this.context, voice, tone)
    }
  }
}

function playTone(
  context: AudioContext,
  voice: GainNode,
  { type, frequency, endFrequency, delay, duration }: Tone,
) {
  const start = context.currentTime + delay
  const end = start + duration
  const oscillator = context.createOscillator()
  oscillator.type = type
  oscillator.frequency.setValueAtTime(frequency, start)
  oscillator.frequency.exponentialRampToValueAtTime(endFrequency ?? frequency, end)
  const envelope = context.createGain()
  envelope.gain.setValueAtTime(1, start)
  envelope.gain.exponentialRampToValueAtTime(SILENCE, end)
  oscillator.connect(envelope).connect(voice)
  oscillator.start(start)
  oscillator.stop(end)
}
