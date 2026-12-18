import { Badge } from '@/components/Badge'
import { GameCover } from '@/components/GameCover'
import type { PlaylistEntryView, RoomView } from '@/generated/messages'
import { nameOfRoundType, ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'

export function Playlist({ room }: { room: RoomView }) {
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
          </li>
        ))}
      </ol>
    </section>
  )
}

type EntryLabelProps = {
  room: RoomView
  entry: PlaylistEntryView
  position: number
}

export function EntryLabel({ room, entry, position }: EntryLabelProps) {
  const name = nameOfRoundType(room.roundTypes, entry.roundType)
  return (
    <>
      <GameCover
        roundType={entry.roundType}
        name={name}
        form="card"
        decorative
        className="w-16 shrink-0"
      />
      <span className="font-medium">
        {position + 1}. {name}
      </span>
      <span className="text-sm text-muted-foreground">
        {ROUND_TYPE_BLOCKS[entry.roundType]?.summary(entry.settings)}
      </span>
    </>
  )
}
