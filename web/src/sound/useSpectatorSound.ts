import { useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import {
  ShowMomentsContext,
  useShowMomentKeptAcrossViews,
  type ShowMoment,
} from '@/connection/showMoments'
import type { RoomView } from '@/generated/messages'
import { celebrationDelay } from '@/looks/trophy/handover'
import { ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'
import { SoundBoard, type Sound, type Tone } from './SoundBoard'
import { rememberedSpectatorMuted, rememberSpectatorMuted } from './spectatorMuted'

const NOTHING_TO_SUBSCRIBE = () => () => {}

export function useSpectatorSound(phase?: RoomView['phase']) {
  const [board] = useState(() => ('AudioContext' in window ? new SoundBoard() : undefined))
  const unlocked = useSyncExternalStore(
    board?.onUnlockChange ?? NOTHING_TO_SUBSCRIBE,
    () => board?.unlocked,
  )
  const [muted, setMuted] = useState(rememberedSpectatorMuted)
  const showMoments = useContext(ShowMomentsContext)
  const lastHandled = useRef(0)
  const lastApplauded = useRef(0)
  const asksToUnlock = unlocked === false && !muted

  useEffect(() => {
    board?.open()
    return () => board?.close()
  }, [board])

  // The recordings are only worth their download and decoding once the television may sound.
  const audible = unlocked === true && !muted
  useEffect(() => {
    if (board && audible) {
      void board.load()
    }
  }, [board, audible])

  // Quiet talk show music while the guests sit in the talk show corner between two rounds, and while
  // the players vote for the games.
  const musicRuns = (phase === 'ROUND_BREAK' || phase === 'VOTE') && audible
  useEffect(() => {
    if (!board || !musicRuns) {
      return
    }
    board.startMusic()
    return () => board.stopMusic()
  }, [board, musicRuns])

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
    for (const { id, moment } of showMoments) {
      if (id <= lastHandled.current) {
        continue
      }
      lastHandled.current = id
      const sound = soundOf(moment)
      const applauded =
        sound === 'points' && board?.unlocked && !muted && board.playRecording('applause')
      if (board?.unlocked && !muted && sound && !applauded) {
        board.play(sound)
      }
      const tones = tonesOf(moment)
      if (board?.unlocked && !muted && tones) {
        board.playTones(tones)
      }
    }
  }, [board, muted, showMoments])

  // The audience claps when the winners lift the trophy, a moment after the fanfare.
  const finish = useShowMomentKeptAcrossViews(({ type }) => type === 'eveningFinished')
  const showsResult = phase === 'RESULT'
  useEffect(() => {
    if (!board || !audible || !showsResult || finish?.moment.type !== 'eveningFinished') {
      return
    }
    if (finish.id <= lastApplauded.current) {
      return
    }
    const applause = setTimeout(() => {
      lastApplauded.current = finish.id
      board.playRecording('applause')
    }, celebrationDelay(finish.moment))
    return () => clearTimeout(applause)
  }, [board, audible, showsResult, finish])

  useEffect(() => {
    if (!board || unlocked !== false) {
      return
    }
    const unlock = () => board.unlock()
    document.addEventListener('click', unlock)
    return () => document.removeEventListener('click', unlock)
  }, [board, unlocked])

  const play = useCallback(
    (sound: Sound) => {
      if (board?.unlocked && !muted) {
        board.play(sound)
      }
    },
    [board, muted],
  )

  return {
    available: board !== undefined,
    play,
    asksToUnlock,
    muted,
    // The click that switches the sound on reaches the whole view, the mute switch included.
    toggleMuted: () => {
      if (asksToUnlock) {
        return
      }
      rememberSpectatorMuted(!muted)
      setMuted(!muted)
    },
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
    case 'scoreChanged':
      return 'points'
    case 'eveningFinished':
      return 'fanfare'
  }
}
