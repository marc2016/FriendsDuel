import type { ComponentType } from 'react'
import { PrimetimeBackdrop } from '@/looks/PrimetimeBackdrop'

export type LookId = 'primetime'

export type Look = {
  id: LookId
  name: string
  Backdrop: ComponentType<{ sweeping?: boolean }>
}

export const LOOKS: Record<LookId, Look> = {
  primetime: { id: 'primetime', name: 'Primetime', Backdrop: PrimetimeBackdrop },
}

export const DEFAULT_LOOK: LookId = 'primetime'
