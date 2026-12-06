import { createContext, useContext } from 'react'
import { DEFAULT_LOOK, type LookId } from '@/looks/looks'

export const LookContext = createContext<LookId>(DEFAULT_LOOK)

export function useLook() {
  return useContext(LookContext)
}
