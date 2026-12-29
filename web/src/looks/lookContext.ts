import { createContext, useContext } from 'react'
import { DEFAULT_LOOK, LOOKS, type DrawnLook } from '@/looks/looks'

export const LookContext = createContext<DrawnLook>(LOOKS[DEFAULT_LOOK].drawnAs)

/** How the page draws; 3D-Show counts as Trickfilm here. */
export function useLook() {
  return useContext(LookContext)
}
