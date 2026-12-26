const QUIETEST_SPEECH = 0.012
const ABOVE_THE_ROOM = 2.5
// This loud, it is speech even if there was no quiet moment to compare it with yet.
const SURELY_SPEECH = 0.06
const SILENCE_AFTER_SPEECH_MILLIS = 1200
const PATIENCE_MILLIS = 6000

type Heard = 'listening' | 'finished' | 'nothing'

/**
 * Tells from the loudness when somebody has finished speaking. What counts as speech follows the
 * quietest moment so far, because at the table a television plays along.
 */
export function listenForTheEnd(startedAt: number) {
  let quietest = Infinity
  let lastSpeech: number | null = null

  return (loudness: number, now: number): Heard => {
    // Perfect silence is a microphone that has not started yet.
    if (loudness > 0) quietest = Math.min(quietest, loudness)
    const aboveTheRoom = Math.max(QUIETEST_SPEECH, quietest * ABOVE_THE_ROOM)
    if (loudness > Math.min(aboveTheRoom, SURELY_SPEECH)) {
      lastSpeech = now
    }
    if (lastSpeech === null) {
      return now - startedAt >= PATIENCE_MILLIS ? 'nothing' : 'listening'
    }
    return now - lastSpeech >= SILENCE_AFTER_SPEECH_MILLIS ? 'finished' : 'listening'
  }
}

export function loudnessOf(samples: Float32Array) {
  const sum = samples.reduce((total, sample) => total + sample * sample, 0)
  return Math.sqrt(sum / samples.length)
}
