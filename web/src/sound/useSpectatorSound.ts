import { useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { ShowMomentsContext, type ShowMoment } from '@/connection/showMoments'
import { ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'
import { SoundBoard, type Sound, type Tone } from './SoundBoard'
import { rememberedSpectatorMuted, rememberSpectatorMuted } from './spectatorMuted'

const NOTHING_TO_SUBSCRIBE = () => () => {}

export function useSpectatorSound() {
  const [board] = useState(() => ('AudioContext' in window ? new SoundBoard() : undefined))
  const unlocked = useSyncExternalStore(
    board?.onUnlockChange ?? NOTHING_TO_SUBSCRIBE,
    () => board?.unlocked,
  )
  const [muted, setMuted] = useState(rememberedSpectatorMuted)
  const showMoments = useContext(ShowMomentsContext)
  const lastHandled = useRef(0)
  const asksToUnlock = unlocked === false && !muted

  useEffect(() => {
    board?.open()
    return () => board?.close()
  }, [board])

  useEffect(() => {
    for (const { id, moment } of showMoments) {
      if (id <= lastHandled.current) {
        continue
      }
      lastHandled.current = id
      const sound = soundOf(moment)
      if (board?.unlocked && !muted && sound) {
        board.play(sound)
      }
      const tones = tonesOf(moment)
      if (board?.unlocked && !muted && tones) {
        board.playTones(tones)
      }
    }
  }, [board, muted, showMoments])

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
