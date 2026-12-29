import { useState } from 'react'
import type { RoomView } from '@/generated/messages'
import { rememberedSpectatorMuted, rememberSpectatorMuted } from './spectatorMuted'
import { useShowSound } from './useShowSound'

/** The sounds of the television: on from the start, with a switch to mute them. */
export function useSpectatorSound(phase?: RoomView['phase'], guestsArrive = false) {
  const [muted, setMuted] = useState(rememberedSpectatorMuted)
  const { unlocked, ...sound } = useShowSound(phase, { open: true, muted, guestsArrive })
  const asksToUnlock = unlocked === false && !muted
  return {
    ...sound,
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
