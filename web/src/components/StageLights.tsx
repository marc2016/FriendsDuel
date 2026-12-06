import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function StageLights({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      data-testid="stage-lights"
      className={cn('panel relative rounded-2xl shadow-stage-lights', className)}
    >
      {children}
    </div>
  )
}
