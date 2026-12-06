import type { ComponentType } from 'react'
import type { RoomLook } from '@/generated/messages'
import { ComicPopBackdrop } from '@/looks/ComicPopBackdrop'
import { PrimetimeBackdrop } from '@/looks/PrimetimeBackdrop'

export type LookId = RoomLook

export type Look = {
  id: LookId
  name: string
  Backdrop: ComponentType<{ sweeping?: boolean }>
}

export const LOOKS: Record<LookId, Look> = {
  primetime: { id: 'primetime', name: 'Primetime', Backdrop: PrimetimeBackdrop },
  'comic-pop': { id: 'comic-pop', name: 'Comic-Pop', Backdrop: ComicPopBackdrop },
}

export const DEFAULT_LOOK: LookId = 'primetime'
