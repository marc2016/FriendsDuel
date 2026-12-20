export type Sound = 'buzzer' | 'roundStart' | 'points' | 'fanfare' | 'signal'

export type Tone = {
  type: OscillatorType
  frequency: number
  endFrequency?: number
  delay: number
  duration: number
}

const VOLUME = 0.3
const SILENCE = 0.001

const TONES: Record<Sound, Tone[]> = {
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
