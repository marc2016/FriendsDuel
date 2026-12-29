import { createContext, useContext } from 'react'
import type { CatalogGame } from '@/generated/messages'

export type GameChange = {
  /** Undefined until the server has answered. */
  games?: CatalogGame[]
  onShowCatalog: () => void
  onChange: (game: string) => void
}

/** Changes the game of the room at once; null where nobody can, as for spectators. */
export const GameChangeContext = createContext<GameChange | null>(null)

export function useGameChange() {
  return useContext(GameChangeContext)
}
