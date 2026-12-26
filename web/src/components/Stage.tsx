import type { ReactNode } from 'react'
import { useLook } from '@/looks/lookContext'
import { LOOKS } from '@/looks/looks'

type StageProps = {
  children: ReactNode
  sweeping?: boolean
  /** The look's backdrop stands still, so that a game keeps all attention and speed. */
  still?: boolean
  /** A backdrop of its own, in place of the look's, such as the studio. */
  backdrop?: ReactNode
}

export function Stage({ children, sweeping = false, still = false, backdrop }: StageProps) {
  const { Backdrop } = LOOKS[useLook()]
  return (
    <div data-testid="stage" className="stage relative isolate min-h-dvh">
      {backdrop ?? <Backdrop sweeping={sweeping} still={still} />}
      {children}
    </div>
  )
}
