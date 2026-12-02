export type Sound = 'buzzer' | 'roundStart' | 'points' | 'fanfare'

type Tone = {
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
  fanfare: [
    { type: 'triangle', frequency: 523, delay: 0, duration: 0.2 },
    { type: 'triangle', frequency: 659, delay: 0.15, duration: 0.2 },
    { type: 'triangle', frequency: 784, delay: 0.3, duration: 0.2 },
    { type: 'triangle', frequency: 1047, delay: 0.45, duration: 1.2 },
  ],
}

export class SoundBoard {
  private readonly context = new AudioContext()

  get unlocked() {
    return this.context.state === 'running'
  }

  unlock() {
    void this.context.resume()
  }

  onUnlockChange = (listener: () => void) => {
    this.context.addEventListener('statechange', listener)
    return () => this.context.removeEventListener('statechange', listener)
  }

  play(sound: Sound) {
    const voice = this.context.createGain()
    voice.gain.value = VOLUME
    voice.connect(this.context.destination)
    for (const tone of TONES[sound]) {
      this.playInto(voice, tone)
    }
  }

  private playInto(voice: GainNode, { type, frequency, endFrequency, delay, duration }: Tone) {
    const start = this.context.currentTime + delay
    const end = start + duration
    const oscillator = this.context.createOscillator()
    oscillator.type = type
    oscillator.frequency.setValueAtTime(frequency, start)
    oscillator.frequency.exponentialRampToValueAtTime(endFrequency ?? frequency, end)
    const envelope = this.context.createGain()
    envelope.gain.setValueAtTime(1, start)
    envelope.gain.exponentialRampToValueAtTime(SILENCE, end)
    oscillator.connect(envelope).connect(voice)
    oscillator.start(start)
    oscillator.stop(end)
  }
}
