import { useLayoutEffect, type ReactNode } from 'react'
import { LookContext } from '@/looks/lookContext'
import type { LookId } from '@/looks/looks'

export function LookOfTheScreen({ look, children }: { look: LookId; children: ReactNode }) {
  useLayoutEffect(() => {
    document.documentElement.dataset.look = look
  }, [look])
  return <LookContext value={look}>{children}</LookContext>
}
