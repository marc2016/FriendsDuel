import { createContext, useContext } from 'react'

/** How many devices watch the room of the player. */
export const SpectatorsContext = createContext(0)

export function useSpectators() {
  return useContext(SpectatorsContext)
}
