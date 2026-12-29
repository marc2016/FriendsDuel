import type { ComponentType } from 'react'
import type { RoomLook } from '@/generated/messages'
import { AnimatedBackdrop } from '@/looks/AnimatedBackdrop'
import { PixelBackdrop } from '@/looks/PixelBackdrop'

export type LookId = RoomLook
/** The looks the page itself draws; 3D-Show is Trickfilm with the scenes of Godot behind it. */
export type DrawnLook = Exclude<LookId, 'show3d'>

export type Look = {
  id: LookId
  name: string
  drawnAs: DrawnLook
  Backdrop: ComponentType<{ sweeping?: boolean; still?: boolean }>
}

export const LOOKS: Record<LookId, Look> = {
  pixel: { id: 'pixel', name: 'Pixel', drawnAs: 'pixel', Backdrop: PixelBackdrop },
  animated: { id: 'animated', name: 'Trickfilm', drawnAs: 'animated', Backdrop: AnimatedBackdrop },
  show3d: { id: 'show3d', name: '3D-Show', drawnAs: 'animated', Backdrop: AnimatedBackdrop },
}

export const DEFAULT_LOOK: LookId = 'pixel'
