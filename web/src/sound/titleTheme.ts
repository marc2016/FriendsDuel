/**
 * The title theme: an original composition for FriendsDuel (issue 33), written for this project and
 * not modelled on any known tune. It is computed here from its notes, so there is no audio file and
 * no foreign recording. 16 bars at 128 beats per minute are exactly 30 seconds.
 */

const BEATS_PER_MINUTE = 128
const STEPS_PER_BAR = 16
const SECONDS_PER_STEP = 60 / BEATS_PER_MINUTE / 4
/** The browser resamples it; for this sound a higher rate would only cost time and memory. */
export const THEME_SAMPLE_RATE = 24_000

type Bar = {
  /** Root of the bass as a note, and the tones of the chord above it. */
  bass: string
  chord: [string, string, string]
  /** Notes as "name:steps", "-" is a rest; a step is a sixteenth. */
  melody: string
  /** Ends the bar with a roll of the snare. */
  roll?: boolean
}

const C: Pick<Bar, 'bass' | 'chord'> = { bass: 'C2', chord: ['E4', 'G4', 'C5'] }
const AM: Pick<Bar, 'bass' | 'chord'> = { bass: 'A2', chord: ['E4', 'A4', 'C5'] }
const F: Pick<Bar, 'bass' | 'chord'> = { bass: 'F2', chord: ['F4', 'A4', 'C5'] }
const DM: Pick<Bar, 'bass' | 'chord'> = { bass: 'D2', chord: ['F4', 'A4', 'D5'] }
const D7: Pick<Bar, 'bass' | 'chord'> = { bass: 'D2', chord: ['F#4', 'A4', 'C5'] }
const G: Pick<Bar, 'bass' | 'chord'> = { bass: 'G2', chord: ['D4', 'G4', 'B4'] }
const G7: Pick<Bar, 'bass' | 'chord'> = { bass: 'G2', chord: ['F4', 'G4', 'B4'] }

export const TITLE_THEME: Bar[] = [
  // Fanfare
  { ...C, melody: 'C5:3 G4:1 C5:2 E5:2 D5:2 E5:2 G5:4' },
  { ...F, melody: 'A5:3 F5:1 A5:2 G5:2 F5:4 -:4' },
  { ...G, melody: 'G5:3 D5:1 G5:2 F5:2 E5:2 D5:2 B4:4' },
  { ...G7, melody: 'D5:2 E5:2 F5:2 G5:2 A5:2 B5:2 -:4', roll: true },
  // Theme, question and answer
  { ...C, melody: 'E5:2 -:1 E5:1 G5:2 E5:2 C5:3 D5:1 E5:4' },
  { ...AM, melody: 'A4:2 -:1 C5:1 E5:2 D5:2 C5:3 B4:1 A4:4' },
  { ...F, melody: 'F5:2 -:1 F5:1 A5:2 F5:2 C5:3 D5:1 F5:4' },
  { ...G, melody: 'D5:2 -:1 G5:1 F5:2 D5:2 B4:4 -:4' },
  { ...C, melody: 'E5:2 -:1 E5:1 G5:2 E5:2 C6:3 B5:1 G5:4' },
  { ...AM, melody: 'A5:2 -:1 G5:1 E5:2 G5:2 A5:4 E5:4' },
  { ...DM, melody: 'F5:2 E5:2 D5:2 F5:2 A5:3 G5:1 F5:4' },
  { ...G, melody: 'G5:2 F5:2 D5:2 B4:2 G4:4 -:4', roll: true },
  // Bridge back to the start
  { ...AM, melody: 'C5:4 E5:2 A5:2 G5:3 E5:1 C5:4' },
  { ...F, melody: 'A4:4 C5:2 F5:2 E5:3 C5:1 A4:4' },
  { ...D7, melody: 'D5:2 F#5:2 A5:2 C6:2 B5:2 A5:2 F#5:4' },
  { ...G7, melody: 'G5:2 -:2 G5:1 G5:1 G5:2 B4:2 D5:2 -:4', roll: true },
]

export const THEME_SECONDS = TITLE_THEME.length * STEPS_PER_BAR * SECONDS_PER_STEP

const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

function frequencyOf(note: string) {
  const [, name, sharp, octave] = /^([A-G])(#?)(\d)$/.exec(note)!
  const semitone = SEMITONES[name] + (sharp ? 1 : 0) + 12 * (Number(octave) + 1)
  return 440 * 2 ** ((semitone - 69) / 12)
}

/** A melody as its notes, with their start and length in steps. */
export function notesOf(melody: string) {
  let step = 0
  return melody.split(' ').flatMap((token) => {
    const [name, length] = token.split(':')
    const start = step
    step += Number(length)
    return name === '-' ? [] : [{ name, start, steps: Number(length) }]
  })
}

type Voice = (seconds: number, frequency: number) => number

// A hard edge of a square wave contains tones above what the sample rate can hold; they would come
// back as false notes. Rounding the edge over one sample on each side removes them (PolyBLEP).
function edge(phase: number, step: number) {
  if (phase < step) {
    const t = phase / step
    return t + t - t * t - 1
  }
  if (phase > 1 - step) {
    const t = (phase - 1) / step
    return t * t + t + t + 1
  }
  return 0
}

const pulse =
  (width: number): Voice =>
  (seconds, frequency) => {
    const step = frequency / THEME_SAMPLE_RATE
    const phase = (seconds * frequency) % 1
    return (phase < width ? 1 : -1) + edge(phase, step) - edge((phase + 1 - width) % 1, step)
  }

const triangle: Voice = (seconds, frequency) =>
  4 * Math.abs(((seconds * frequency + 0.75) % 1) - 0.5) - 1

/**
 * The samples of one loop. It starts and ends in silence, so it can follow itself without a gap.
 * A slow phone takes a moment for all of them, so the page gets its turn after every bar.
 */
export async function renderTitleTheme() {
  const samples = new Float32Array(Math.round(THEME_SECONDS * THEME_SAMPLE_RATE))
  const lead = pulse(0.5)
  const thin = pulse(0.25)

  function add(step: number, seconds: number, sound: (t: number) => number) {
    const first = Math.round(step * SECONDS_PER_STEP * THEME_SAMPLE_RATE)
    const count = Math.min(Math.round(seconds * THEME_SAMPLE_RATE), samples.length - first)
    for (let i = 0; i < count; i++) {
      const t = i / THEME_SAMPLE_RATE
      const left = (count - i) / THEME_SAMPLE_RATE
      samples[first + i] += sound(t) * Math.min(1, t / 0.003, left / 0.015)
    }
  }
  function tone(voice: Voice, step: number, steps: number, note: string, level: number, fall = 2) {
    const frequency = frequencyOf(note)
    add(step, steps * SECONDS_PER_STEP * 0.92, (t) => {
      return level * Math.exp(-fall * t) * voice(t, frequency)
    })
  }

  // The same noise every time, so that the theme always sounds the same.
  let seed = 1
  const noise = () => {
    seed = (seed * 16_807) % 2_147_483_647
    return (seed / 2_147_483_647) * 2 - 1
  }
  const kick = (step: number) =>
    add(step, 0.14, (t) => {
      return 0.9 * Math.exp(-18 * t) * Math.sin(2 * Math.PI * (50 * t - 4 * Math.exp(-28 * t)))
    })
  const snare = (step: number, level: number) =>
    add(step, 0.11, (t) => level * Math.exp(-28 * t) * noise())
  const hat = (step: number) => add(step, 0.03, (t) => 0.12 * Math.exp(-90 * t) * noise())

  for (const [bar, { bass, chord, melody, roll }] of TITLE_THEME.entries()) {
    const start = bar * STEPS_PER_BAR
    for (const { name, start: at, steps } of notesOf(melody)) {
      tone(lead, start + at, steps, name, 0.34)
      // A quiet echo gives the melody room; it never reaches beyond the end of the loop.
      if (start + at + 3 + steps <= TITLE_THEME.length * STEPS_PER_BAR) {
        tone(thin, start + at + 3, steps, name, 0.08)
      }
    }
    const root = bass
    const octave = bass.replace('2', '3')
    ;[root, root, octave, root, root, octave, root, octave].forEach((note, eighth) =>
      tone(triangle, start + eighth * 2, 2, note, 0.6, 3),
    )
    for (let step = 0; step < STEPS_PER_BAR; step++) {
      tone(thin, start + step, 1, chord[[0, 1, 2, 1][step % 4]], 0.09, 6)
    }
    for (const step of [0, 6, 8]) kick(start + step)
    for (const step of [4, 12]) snare(start + step, 0.4)
    for (let step = 0; step < STEPS_PER_BAR; step += 2) hat(start + step)
    if (roll) {
      for (const step of [13, 14, 15]) snare(start + step, 0.2 + 0.08 * (step - 12))
    }
    await new Promise((resolve) => setTimeout(resolve))
  }

  // Rounds off the peaks, which keeps the whole mix within the range of a sample.
  return samples.map((sample) => Math.tanh(sample))
}
