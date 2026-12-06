import type { ReactNode } from 'react'
import { DEFAULT_LOOK, LOOKS } from '@/looks/looks'

export function Stage({ children, sweeping = false }: { children: ReactNode; sweeping?: boolean }) {
  const { Backdrop } = LOOKS[DEFAULT_LOOK]
  return (
    <div data-testid="stage" className="stage relative isolate min-h-dvh">
      <Backdrop sweeping={sweeping} />
      {children}
    </div>
  )
}
