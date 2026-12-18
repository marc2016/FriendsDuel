import type { ComponentType } from 'react'
import type { RoomLook } from '@/generated/messages'
import { ComicPopBackdrop } from '@/looks/ComicPopBackdrop'
import { PixelBackdrop } from '@/looks/PixelBackdrop'
import { PrimetimeBackdrop } from '@/looks/PrimetimeBackdrop'

export type LookId = RoomLook

export type Look = {
  id: LookId
  name: string
  Backdrop: ComponentType<{ sweeping?: boolean }>
}

export const LOOKS: Record<LookId, Look> = {
  pixel: { id: 'pixel', name: 'Pixel', Backdrop: PixelBackdrop },
  primetime: { id: 'primetime', name: 'Primetime', Backdrop: PrimetimeBackdrop },
  'comic-pop': { id: 'comic-pop', name: 'Comic-Pop', Backdrop: ComicPopBackdrop },
}

export const DEFAULT_LOOK: LookId = 'pixel'

// The looks that show the television as a broadcast: a head bar with the round and the room code,
// and the room code on plates in the lobby.
export function showsABroadcast(look: LookId) {
  return look !== 'comic-pop'
}
