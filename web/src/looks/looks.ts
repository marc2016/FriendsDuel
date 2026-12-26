import type { ComponentType } from 'react'
import type { RoomLook } from '@/generated/messages'
import { AnimatedBackdrop } from '@/looks/AnimatedBackdrop'
import { PixelBackdrop } from '@/looks/PixelBackdrop'

export type LookId = RoomLook

export type Look = {
  id: LookId
  name: string
  Backdrop: ComponentType<{ sweeping?: boolean; still?: boolean }>
}

export const LOOKS: Record<LookId, Look> = {
  pixel: { id: 'pixel', name: 'Pixel', Backdrop: PixelBackdrop },
  animated: { id: 'animated', name: 'Trickfilm', Backdrop: AnimatedBackdrop },
}

export const DEFAULT_LOOK: LookId = 'pixel'
