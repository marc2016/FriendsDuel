import { useLayoutEffect, type ReactNode } from 'react'
import { useCrtFilter } from '@/looks/crtFilter'
import { LookContext } from '@/looks/lookContext'
import { LOOKS, type LookId } from '@/looks/looks'
import { LoadingCard } from '@/looks/stage3d/LoadingCard'
import { Stage3dChosenContext } from '@/looks/stage3d/stage3dContext'

export function LookOfTheScreen({ look, children }: { look: LookId; children: ReactNode }) {
  const crtFilter = useCrtFilter()
  const { drawnAs } = LOOKS[look]
  useLayoutEffect(() => {
    document.documentElement.dataset.look = drawnAs
  }, [drawnAs])
  // index.css draws the filter, and only over Pixel.
  useLayoutEffect(() => {
    document.documentElement.dataset.crt = crtFilter ? 'on' : 'off'
  }, [crtFilter])
  return (
    <Stage3dChosenContext value={look === 'show3d'}>
      <LookContext value={drawnAs}>{children}</LookContext>
      {look === 'show3d' && <LoadingCard />}
    </Stage3dChosenContext>
  )
}
