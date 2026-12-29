import type { ReactNode } from 'react'
import { Logo } from '@/components/Logo'
import { Playlist } from '@/components/Playlist'
import type { RoomView } from '@/generated/messages'

type ProgrammeWallProps = {
  room: RoomView
  /** The TV shows only the games, without their settings, since nobody can scroll there. */
  brief?: boolean
  /** Stands in the upper right corner of the wall. */
  corner?: ReactNode
}

/** The LED wall in the lobby: the crest and the games of the evening. */
export function ProgrammeWall({ room, brief, corner }: ProgrammeWallProps) {
  return (
    <div data-testid="studio-wall" data-stage-part="wall" className="studio-wall programme-wall">
      <Logo className="programme-crest" />
      {corner && <div className="programme-corner">{corner}</div>}
      <Playlist room={room} brief={brief} />
    </div>
  )
}
