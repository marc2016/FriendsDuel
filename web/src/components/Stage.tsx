import type { ReactNode } from 'react'
import { useLook } from '@/looks/lookContext'
import { LOOKS } from '@/looks/looks'

export function Stage({ children, sweeping = false }: { children: ReactNode; sweeping?: boolean }) {
  const { Backdrop } = LOOKS[useLook()]
  return (
    <div data-testid="stage" className="stage relative isolate min-h-dvh">
      <Backdrop sweeping={sweeping} />
      {children}
    </div>
  )
}
