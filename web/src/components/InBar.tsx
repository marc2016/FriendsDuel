import { createContext, useContext, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

const Slot = createContext<HTMLElement | null>(null)

/** Tells the phone view of a round where its controls stand: an element of the platform. */
export const ControlsSlot = Slot.Provider

/**
 * Controls that belong to the state of a phone view but stand outside the wall: in the bar at the
 * bottom of a large screen, below the points on a phone (issue 215). Without such a place they
 * stay where they are.
 */
export function InBar({ children }: { children: ReactNode }) {
  const slot = useContext(Slot)
  return slot ? createPortal(children, slot) : children
}
