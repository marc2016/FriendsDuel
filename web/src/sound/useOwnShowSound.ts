import { createContext, useCallback, useMemo, useState, useSyncExternalStore } from 'react'
import type { RoomView } from '@/generated/messages'
import { breakIn } from '@/looks/studioBreak/breakTimeline'
import { useMicrophoneOpen } from '@/speech/microphone'
import { rememberedOwnShowSound, rememberOwnShowSound } from './ownShowSoundChoice'
import { useArrivalSound, useGuestsArrive } from './useArrivalSound'
import { useHostVoice } from './useHostVoice'
import { useShowSound } from './useShowSound'

type OwnShowSound = {
  /** Undefined where the device cannot play sound, so that there is nothing to switch either. */
  on: boolean | undefined
  toggle: () => void
}

/** What the switch for the show sounds needs, wherever on the page it stands. */
export const OwnShowSoundContext = createContext<OwnShowSound>({ on: undefined, toggle: () => {} })

/**
 * The sounds of the television on the device of a player who wants them (issue 386): off at first,
 * so that a table with a television does not hear everything several times.
 */
export function useOwnShowSound(
  room: RoomView,
  standings: boolean,
  serverClockOffset: number,
): OwnShowSound {
  const [on, setOn] = useState(rememberedOwnShowSound)
  const inBackground = useInBackground()
  const speaking = useMicrophoneOpen()
  const sound = useShowSound(breakIn(room.match) ? 'ROUND_BREAK' : room.phase, {
    open: on && !inBackground && !speaking,
    guestsArrive: useGuestsArrive(room, serverClockOffset),
  })
  useHostVoice(room, standings, serverClockOffset, sound.speak, sound.hostIsSpeaking)
  useArrivalSound(room, serverClockOffset, sound.playRecording)

  const toggle = useCallback(() => {
    rememberOwnShowSound(!on)
    setOn(!on)
  }, [on])
  const shownOn = sound.available ? on : undefined
  return useMemo(() => ({ on: shownOn, toggle }), [shownOn, toggle])
}

function subscribeToVisibility(listener: () => void) {
  document.addEventListener('visibilitychange', listener)
  return () => document.removeEventListener('visibilitychange', listener)
}

function useInBackground() {
  return useSyncExternalStore(subscribeToVisibility, () => document.hidden)
}
