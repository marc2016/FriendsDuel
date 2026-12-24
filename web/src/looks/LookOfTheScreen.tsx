import { useLayoutEffect, type ReactNode } from 'react'
import { useCrtFilter } from '@/looks/crtFilter'
import { LookContext } from '@/looks/lookContext'
import type { LookId } from '@/looks/looks'

export function LookOfTheScreen({ look, children }: { look: LookId; children: ReactNode }) {
  const crtFilter = useCrtFilter()
  useLayoutEffect(() => {
    document.documentElement.dataset.look = look
  }, [look])
  // index.css draws the filter, and only over Pixel.
  useLayoutEffect(() => {
    document.documentElement.dataset.crt = crtFilter ? 'on' : 'off'
  }, [crtFilter])
  return <LookContext value={look}>{children}</LookContext>
}
