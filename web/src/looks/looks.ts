import type { ComponentType } from 'react'
import type { RoomLook } from '@/generated/messages'
import { PixelBackdrop } from '@/looks/PixelBackdrop'

export type LookId = RoomLook

export type Look = {
  id: LookId
  name: string
  Backdrop: ComponentType<{ sweeping?: boolean }>
}

export const LOOKS: Record<LookId, Look> = {
  pixel: { id: 'pixel', name: 'Pixel', Backdrop: PixelBackdrop },
}

export const DEFAULT_LOOK: LookId = 'pixel'
