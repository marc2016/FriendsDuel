import { useCallback, useEffect, useRef, useState } from 'react'
import { prepareToListen, startRecording, type Recording } from './recorder'
import { textOf } from './spokenAnswers'
import { rememberSpeaking, speaksAnswers } from './voiceHabit'

export type SpokenAnswerState = 'idle' | 'opening' | 'listening' | 'understanding'

type Options = {
  onAnswer: (text: string) => void
  /** Whether a player who speaks their answers has just buzzed: then the microphone opens at once. */
  atOnce: () => boolean
  /** Names the turn to answer, so that what was said in one never counts in the next. */
  turn: string
  /** How long a recording may take at most, so that it is understood within the time limit. */
  longestMillis: () => number
}

const NOT_ALLOWED = 'Das Mikrofon ist nicht freigegeben. Tipp deine Antwort.'
const NOT_AVAILABLE = 'Das Mikrofon lässt sich gerade nicht öffnen. Tipp deine Antwort.'
const NOT_UNDERSTOOD = 'Das war nicht zu verstehen. Sag es noch einmal oder tipp es.'

export function useSpokenAnswer({ onAnswer, atOnce, turn, longestMillis }: Options) {
  const [state, setState] = useState<SpokenAnswerState>('idle')
  const [failure, setFailure] = useState<string>()
  // Counts the attempts, so that one called off no longer changes anything.
  const attempt = useRef(0)
  const recording = useRef<Recording | null>(null)
  const latest = useRef({ onAnswer, turn, longestMillis })
  useEffect(() => {
    latest.current = { onAnswer, turn, longestMillis }
  })

  const giveUp = useCallback(() => {
    attempt.current += 1
    recording.current?.callOff()
    recording.current = null
  }, [])

  const speak = useCallback(async () => {
    giveUp()
    const own = attempt.current
    const current = () => attempt.current === own
    const ownTurn = latest.current.turn
    const turnIsOver = () => {
      if (latest.current.turn === ownTurn) return false
      setState('idle')
      return true
    }
    const fail = (why: string) => {
      if (!current()) return
      setState('idle')
      setFailure(why)
    }
    setFailure(undefined)
    setState('opening')
    let started: Recording
    try {
      started = await startRecording(() => latest.current.longestMillis())
    } catch (failure) {
      const refused = failure instanceof DOMException && failure.name === 'NotAllowedError'
      fail(refused ? NOT_ALLOWED : NOT_AVAILABLE)
      return
    }
    if (!current()) {
      started.callOff()
      return
    }
    recording.current = started
    setState('listening')
    try {
      const wav = await started.finished
      if (!current() || turnIsOver()) return
      if (wav === null) {
        fail(NOT_UNDERSTOOD)
        return
      }
      setState('understanding')
      const text = await textOf(wav)
      if (!current() || turnIsOver()) return
      if (text === '') {
        fail(NOT_UNDERSTOOD)
        return
      }
      setState('idle')
      rememberSpeaking(true)
      latest.current.onAnswer(text)
    } catch {
      fail(NOT_UNDERSTOOD)
    }
  }, [giveUp])

  const typeInstead = useCallback(() => {
    giveUp()
    rememberSpeaking(false)
    setState('idle')
    setFailure(undefined)
  }, [giveUp])

  // A new turn ends the recording of the one before.
  useEffect(() => () => recording.current?.callOff(), [turn])

  const startsAtOnce = useRef(atOnce)
  useEffect(() => {
    if (speaksAnswers() && startsAtOnce.current()) {
      void speak()
    }
    return giveUp
  }, [speak, giveUp])

  const tapToSpeak = () => {
    prepareToListen()
    void speak()
  }

  return {
    state,
    failure,
    speak: tapToSpeak,
    finish: () => recording.current?.finish(),
    typeInstead,
  }
}
