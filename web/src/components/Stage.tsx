import type { ReactNode } from 'react'
import { useLook } from '@/looks/lookContext'
import { LOOKS } from '@/looks/looks'

type StageProps = {
  children: ReactNode
  sweeping?: boolean
  /** A backdrop of its own, in place of the look's, such as the studio. Only Pixel shows it. */
  backdrop?: ReactNode
}

export function Stage({ children, sweeping = false, backdrop }: StageProps) {
  const look = useLook()
  const { Backdrop } = LOOKS[look]
  // The studio is drawn in pixels; other looks keep their own backdrop.
  const own = look === 'pixel' ? backdrop : undefined
  return (
    <div data-testid="stage" className="stage relative isolate min-h-dvh">
      {own ?? <Backdrop sweeping={sweeping} />}
      {children}
    </div>
  )
}
