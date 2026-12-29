import { useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import {
  ShowMomentsContext,
  type NumberedShowMoment,
  type ShowMoment,
} from '@/connection/showMoments'
import type { RoomView } from '@/generated/messages'
import { strongestReaction, type AudienceReaction } from '@/rounds/audience'
import { ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'
import { SoundBoard, type Recording, type Sound, type Tone } from './SoundBoard'

const NOTHING_TO_SUBSCRIBE = () => () => {}

// When the recordings of the applause start, in seconds: one after the other for a longer cheer.
const APPLAUSE_AT: Record<Exclude<AudienceReaction, 'ooh'>, number[]> = {
  applause: [0],
  cheer: [0, 2.6],
  finale: [0, 2.6, 5.2],
}
// The winners of the evening are cheered only after the fanfare.
const FANFARE_SECONDS = 1.7
// Mistakes in quick succession are one "Oooh".
const SECONDS_BETWEEN_OOHS = 3
// The result of a question and the points of its round arrive one after the other; the audience
// waits this long, so that it cheers for both at once.
const COLLECTING_MILLIS = 150

/**
 * Plays the sounds of the show while `open`: the television and, once switched on, the device of a
 * player. Closed, it holds no audio of the browser and drops what it would have played.
 */
export function useShowSound(
  phase: RoomView['phase'] | undefined,
  {
    open,
    muted = false,
    guestsArrive = false,
  }: { open: boolean; muted?: boolean; guestsArrive?: boolean },
) {
  const [board] = useState(() => ('AudioContext' in window ? new SoundBoard() : undefined))
  const unlocked = useSyncExternalStore(
    board?.onUnlockChange ?? NOTHING_TO_SUBSCRIBE,
    () => board?.unlocked,
  )
  const showMoments = useContext(ShowMomentsContext)
  const lastHandled = useRef(0)
  const lastOoh = useRef(-SECONDS_BETWEEN_OOHS)
  const collected = useRef<NumberedShowMoment[]>([])

  useEffect(() => {
    if (!board || !open) {
      return
    }
    board.open()
    return () => board.close()
  }, [board, open])

  // The recordings are only worth their download and decoding once the device may sound.
  const audible = unlocked === true && !muted
  useEffect(() => {
    if (board && audible) {
      void board.load()
    }
  }, [board, audible])

  // Quiet talk show music while the guests sit in the talk show corner between two rounds, and while
  // the players vote for the games. The red carpet has music of its own.
  const musicRuns = (phase === 'ROUND_BREAK' || phase === 'VOTE') && audible
  useEffect(() => {
    if (!board || !musicRuns) {
      return
    }
    board.startMusic(guestsArrive ? 'arrivalMusic' : 'talkShowMusic')
    return () => board.stopMusic()
  }, [board, musicRuns, guestsArrive])

  // The camera moves between the talk show corner and the game area when a round starts or ends.
  const shot = phase === 'ROUND' ? 'game' : 'talk'
  const lastShot = useRef(shot)
  useEffect(() => {
    if (lastShot.current === shot) {
      return
    }
    lastShot.current = shot
    if (board?.unlocked && !muted) {
      board.playRecording('cameraMove')
    }
  }, [board, muted, shot])

  useEffect(() => {
    const latest = showMoments.filter(({ id }) => id > lastHandled.current)
    if (latest.length === 0) {
      return
    }
    lastHandled.current = latest.at(-1)!.id
    if (!board?.unlocked || muted) {
      return
    }
    for (const { moment } of latest) {
      const sound = soundOf(moment)
      if (sound) {
        board.play(sound)
      }
      const tones = tonesOf(moment)
      if (tones) {
        board.playTones(tones)
      }
    }
    // The result is shown before its moments arrive. From then on the audience cheers only for the
    // winners, also on a slow television that gets the last points long before the end.
    const cheered = latest.filter(
      ({ moment }) => phase !== 'RESULT' || moment.type === 'eveningFinished',
    )
    const alreadyCollecting = collected.current.length > 0
    collected.current.push(...cheered)
    if (alreadyCollecting || cheered.length === 0) {
      return
    }
    setTimeout(() => {
      const strongest = strongestReaction(collected.current)
      collected.current = []
      if (!board.unlocked || !strongest) {
        return
      }
      const { reaction, delayMillis } = strongest
      if (reaction !== 'ooh') {
        const start = Math.max(delayMillis / 1000, reaction === 'finale' ? FANFARE_SECONDS : 0)
        const applauded = APPLAUSE_AT[reaction].map((at) =>
          board.playRecording('applause', start + at),
        )
        if (reaction !== 'finale' && !applauded[0]) {
          board.play('points')
        }
        return
      }
      const now = performance.now() / 1000
      if (now - lastOoh.current >= SECONDS_BETWEEN_OOHS) {
        lastOoh.current = now
        board.playRecording('ooh')
      }
    }, COLLECTING_MILLIS)
  }, [board, muted, phase, showMoments])

  useEffect(() => {
    if (!board || unlocked !== false) {
      return
    }
    const unlock = () => board.unlock()
    document.addEventListener('click', unlock)
    return () => document.removeEventListener('click', unlock)
  }, [board, unlocked])

  const speak = useCallback(
    (line: string) => {
      if (board?.unlocked && !muted) {
        void board.speak(line)
      }
    },
    [board, muted],
  )
  useEffect(() => {
    if (muted) {
      board?.hushHost()
    }
  }, [board, muted])

  const play = useCallback(
    (sound: Sound) => {
      if (board?.unlocked && !muted) {
        board.play(sound)
      }
    },
    [board, muted],
  )

  const playRecording = useCallback(
    (recording: Recording, options?: { volume?: number; speed?: number }) => {
      if (board?.unlocked && !muted) {
        board.playRecording(recording, 0, options)
      }
    },
    [board, muted],
  )

  return {
    available: board !== undefined,
    play,
    playRecording,
    speak,
    hostIsSpeaking: useCallback(() => board?.hostIsSpeaking ?? false, [board]),
    unlocked,
  }
}

/** The tones a round type gives to one of its effects, such as the sound of a lit field. */
function tonesOf(moment: ShowMoment): Tone[] | undefined {
  return moment.type === 'roundEffect'
    ? ROUND_TYPE_BLOCKS[moment.roundType]?.sounds?.(moment.effect)
    : undefined
}

function soundOf(moment: ShowMoment): Sound | undefined {
  switch (moment.type) {
    case 'roundEffect':
      return moment.effect.type === 'buzzed' ? 'buzzer' : undefined
    case 'roundStarted':
      return 'roundStart'
    case 'eveningFinished':
      return 'fanfare'
  }
}
