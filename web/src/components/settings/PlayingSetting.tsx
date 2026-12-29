import { useState } from 'react'
import type { SignedInPlayer } from '@/account/account'
import { PlayAlongSwitch } from '@/components/PlayAlongSwitch'
import { SeatForm } from '@/components/SeatForm'
import type { Avatar, RoomView, Team } from '@/generated/messages'
import { directorIn } from '@/lib/viewer'

export type PlayingControls = {
  account?: SignedInPlayer
  onStopPlaying: () => void
  onStartPlaying: (nickname: string, team: Team, avatar: Avatar) => void
}

/** Whether the room admin plays as well. A place needs a nickname, a figure and a team first. */
export function PlayingSetting({ room, controls }: { room: RoomView; controls: PlayingControls }) {
  const playing = !directorIn(room)
  const [choosingPlace, setChoosingPlace] = useState(false)
  return (
    <section aria-label="Mitspielen" className="panel flex flex-col gap-3 p-4">
      <PlayAlongSwitch
        playing={playing || choosingPlace}
        onChange={(next) => {
          if (playing) controls.onStopPlaying()
          else setChoosingPlace(next)
        }}
      />
      {!playing && choosingPlace && (
        <SeatForm
          submitLabel="Mitspielen"
          onSubmit={controls.onStartPlaying}
          account={controls.account}
        />
      )}
    </section>
  )
}
