import { listenForTheEnd, loudnessOf } from './endOfSpeech'
import { microphoneOpens } from './microphone'
import { SAMPLE_RATE, wavOf } from './wav'

const LONGEST_MILLIS = 8000
const LISTEN_EVERY_MILLIS = 50

export type Recording = {
  /** The WAV file once the player has finished, null if nobody spoke or it was called off. */
  finished: Promise<ArrayBuffer | null>
  finish: () => void
  callOff: () => void
}

/** Browsers open the microphone only on pages served through HTTPS or from localhost. */
export function canRecord() {
  return (
    window.isSecureContext &&
    navigator.mediaDevices?.getUserMedia !== undefined &&
    typeof MediaRecorder !== 'undefined'
  )
}

let prepared: AudioContext | null = null

/**
 * Has to run while the player taps: Safari on the iPhone keeps an audio context silent that was
 * started at any other time, and then nobody notices when the player has finished.
 */
export function prepareToListen() {
  if (!canRecord()) return
  prepared ??= new AudioContext()
  void prepared.resume()
}

/**
 * Opens the microphone; fails if the player does not allow it. How long the recording may take is
 * asked only then, because the browser may have asked the player first.
 */
export async function startRecording(longestMillis: () => number): Promise<Recording> {
  const microphoneCloses = microphoneOpens()
  try {
    const microphone = await navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true },
    })
    try {
      return record(microphone, Math.min(longestMillis(), LONGEST_MILLIS), microphoneCloses)
    } catch (failure) {
      release(microphone)
      throw failure
    }
  } catch (failure) {
    microphoneCloses()
    throw failure
  }
}

function release(microphone: MediaStream) {
  microphone.getTracks().forEach((track) => track.stop())
}

function record(microphone: MediaStream, longestMillis: number, onClosed: () => void): Recording {
  const context = prepared ?? new AudioContext()
  prepared = null
  void context.resume()
  const analyser = context.createAnalyser()
  context.createMediaStreamSource(microphone).connect(analyser)
  const samples = new Float32Array(analyser.fftSize)

  const recorder = new MediaRecorder(microphone)
  const parts: Blob[] = []
  recorder.ondataavailable = ({ data }) => parts.push(data)
  let usable = true

  const finish = () => {
    if (recorder.state !== 'inactive') recorder.stop()
  }
  const callOff = () => {
    usable = false
    finish()
  }

  recorder.start()

  const startedAt = performance.now()
  const hear = listenForTheEnd(startedAt)
  const listening = setInterval(() => {
    const now = performance.now()
    // A paused context hears nothing, which says nothing about the player.
    if (context.state === 'running') {
      analyser.getFloatTimeDomainData(samples)
      const heard = hear(loudnessOf(samples), now)
      if (heard === 'finished') finish()
      if (heard === 'nothing') callOff()
    }
    if (now - startedAt >= longestMillis) finish()
  }, LISTEN_EVERY_MILLIS)

  const finished = new Promise<ArrayBuffer | null>((resolve, reject) => {
    recorder.onstop = () => {
      clearInterval(listening)
      release(microphone)
      onClosed()
      const recorded = usable
        ? new Blob(parts, { type: recorder.mimeType })
            .arrayBuffer()
            .then((file) => context.decodeAudioData(file))
            .then(asWav)
        : Promise.resolve(null)
      recorded.then(resolve, reject).finally(() => void context.close())
    }
  })
  return { finished, finish, callOff }
}

async function asWav(audio: AudioBuffer) {
  const length = Math.max(1, Math.ceil(audio.duration * SAMPLE_RATE))
  const offline = new OfflineAudioContext(1, length, SAMPLE_RATE)
  const source = offline.createBufferSource()
  source.buffer = audio
  source.connect(offline.destination)
  source.start()
  return wavOf((await offline.startRendering()).getChannelData(0))
}
