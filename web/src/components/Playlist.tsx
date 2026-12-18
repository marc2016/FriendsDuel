import { Badge } from '@/components/Badge'
import type { PlaylistEntryView, RoomView } from '@/generated/messages'
import { nameOfRoundType, ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'

export function Playlist({ room }: { room: RoomView }) {
  const withBots = room.teams.some((team) => team.players.some((player) => player.bot))
  return (
    <section
      aria-label="Playlist"
      className="flex flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground"
    >
      <h2 className="title-band font-display text-2xl uppercase">Playlist</h2>
      {room.playlist.length === 0 && (
        <p className="text-sm text-muted-foreground">Noch keine Runden</p>
      )}
      <ol className="flex flex-col gap-2">
        {room.playlist.map((entry, position) => (
          <li key={position} className="flex flex-wrap items-center gap-2">
            <EntryLabel room={room} entry={entry} position={position} />
            <Badge>{`×${entry.multiplier}`}</Badge>
            {withBots && !botsCanPlay(room, entry.roundType) && (
              <span className="text-sm text-muted-foreground">Bots setzen aus</span>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}

function botsCanPlay(room: RoomView, roundType: string) {
  return room.roundTypes.some((each) => each.id === roundType && each.botsCanPlay)
}

type EntryLabelProps = {
  room: RoomView
  entry: PlaylistEntryView
  position: number
}

export function EntryLabel({ room, entry, position }: EntryLabelProps) {
  return (
    <>
      <span className="font-medium">
        {position + 1}. {nameOfRoundType(room.roundTypes, entry.roundType)}
      </span>
      <span className="text-sm text-muted-foreground">
        {ROUND_TYPE_BLOCKS[entry.roundType]?.summary(entry.settings)}
      </span>
    </>
  )
}
