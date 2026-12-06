import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function LitPanel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div data-testid="lit-panel" className={cn('panel-lit relative rounded-2xl', className)}>
      {children}
    </div>
  )
}
