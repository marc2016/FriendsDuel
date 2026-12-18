import { createContext, useContext } from 'react'
import type { Sound } from './SoundBoard'

/**
 * Plays a sound on the spectator view at a moment a round decides itself, such as the frame that
 * shows its signal; sounds for show moments play by themselves. Elsewhere it plays nothing, so the
 * players' phones stay silent.
 */
export type PlaySound = (sound: Sound) => void

export const PlaySoundContext = createContext<PlaySound>(() => {})

export function usePlaySound() {
  return useContext(PlaySoundContext)
}
