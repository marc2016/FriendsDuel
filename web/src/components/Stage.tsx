import type { ReactNode } from 'react'
import { useLook } from '@/looks/lookContext'
import { LOOKS } from '@/looks/looks'

type StageProps = {
  children: ReactNode
  sweeping?: boolean
  /** A backdrop of its own, in place of the look's, such as the studio on the TV. */
  backdrop?: ReactNode
}

export function Stage({ children, sweeping = false, backdrop }: StageProps) {
  const { Backdrop } = LOOKS[useLook()]
  return (
    <div data-testid="stage" className="stage relative isolate min-h-dvh">
      {backdrop ?? <Backdrop sweeping={sweeping} />}
      {children}
    </div>
  )
}
