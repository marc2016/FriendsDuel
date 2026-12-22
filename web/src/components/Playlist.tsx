import { Badge } from '@/components/Badge'
import { GameCover } from '@/components/GameCover'
import { GameIcon } from '@/components/GameIcon'
import type { PlaylistEntryView, RoomView } from '@/generated/messages'
import { viewerIn } from '@/lib/viewer'
import { eveningLine } from '@/rounds/evening'
import { nameOfRoundType, ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'

export function Playlist({ room }: { room: RoomView }) {
  const surpriseForOthers = room.preview === 'SURPRISE' && viewerIn(room)?.admin
  const withBots = room.teams.some((team) => team.players.some((player) => player.bot))
  return (
    <section
      aria-label="Playlist"
      className="flex flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground"
    >
      <h2 className="title-band font-display text-2xl uppercase">Playlist</h2>
      <p className="text-sm text-muted-foreground">
        So läuft der Abend: {eveningLine(room.order, room.preview)}
      </p>
      {surpriseForOthers && (
        <p className="text-sm text-muted-foreground">
          Die anderen sehen nur verdeckte Karten, bis ein Spiel beginnt.
        </p>
      )}
      {room.playlist.length === 0 && (
        <p className="text-sm text-muted-foreground">Noch keine Runden</p>
      )}
      <ol className="flex flex-col gap-2">
        {room.playlist.map((entry, position) => (
          <li key={position} className="flex flex-wrap items-center gap-3">
            <EntryLabel room={room} entry={entry} position={position} />
            {/* The multiplier ends every row, so that all of them stand below each other. */}
            <span className="ml-auto flex shrink-0 items-center gap-3">
              {withBots && entry.roundType !== null && !botsCanPlay(room, entry.roundType) && (
                <span className="text-sm text-muted-foreground">Bots setzen aus</span>
              )}
              <Badge>{`×${entry.multiplier}`}</Badge>
            </span>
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
  if (entry.hidden || entry.roundType === null) {
    return (
      <>
        <FaceDownCard className="w-12 shrink-0" />
        <span className="font-medium">{position + 1}. Verdecktes Spiel</span>
      </>
    )
  }
  const name = nameOfRoundType(room.roundTypes, entry.roundType)
  return (
    <>
      <GameCover
        roundType={entry.roundType}
        name={name}
        form="card"
        decorative
        className="w-12 shrink-0"
      />
      {/* Beside the cover also when the text is long; it wraps instead of moving below. */}
      <span className="flex min-w-0 flex-1 basis-40 flex-col">
        <span className="flex items-center gap-2 font-medium">
          <GameIcon roundType={entry.roundType} size={16} />
          <span>
            {position + 1}. {name}
          </span>
        </span>
        <span className="text-sm text-muted-foreground">
          {entry.settings && ROUND_TYPE_BLOCKS[entry.roundType]?.summary(entry.settings)}
        </span>
      </span>
    </>
  )
}

/** The back of a game card: a game that stays a surprise until it starts. */
export function FaceDownCard({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 600 800"
      aria-hidden
      data-face-down
      shapeRendering="crispEdges"
      className={className}
    >
      <rect width="600" height="800" fill="var(--cover-frame)" />
      <rect x="30" y="30" width="540" height="740" fill="var(--cover-empty)" />
      <path
        fill="var(--cover-frame-light)"
        d="M60 60h480v20H60zM60 720h480v20H60zM60 80h20v640H60zM520 80h20v640h-20z"
      />
      <path
        fill="var(--cover-lettering)"
        d="M220 240h160v40h40v120h-40v40h-40v40h-80v-80h40v-40h40v-80h-80v40h-80v-80h40zm40 320h80v80h-80z"
      />
    </svg>
  )
}
