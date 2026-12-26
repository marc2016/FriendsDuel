import type { ReactNode } from 'react'
import type { RoomView } from '@/generated/messages'
import { OwnShowSoundContext, useOwnShowSound } from './useOwnShowSound'

/** Lets the pages of a player sound like the television, once the player switches that on. */
export function OwnShowSound({
  room,
  standings,
  serverClockOffset,
  children,
}: {
  room: RoomView
  standings: boolean
  serverClockOffset: number
  children: ReactNode
}) {
  return (
    <OwnShowSoundContext value={useOwnShowSound(room, standings, serverClockOffset)}>
      {children}
    </OwnShowSoundContext>
  )
}
