import type { CSSProperties } from 'react'
import { Badge } from '@/components/Badge'
import { GameCover } from '@/components/GameCover'
import { GameIcon } from '@/components/GameIcon'
import type { PlaylistEntryView, RoomView } from '@/generated/messages'
import { thinks } from '@/lib/botLevels'
import { viewerIn } from '@/lib/viewer'
import { useLook } from '@/looks/lookContext'
import { eveningLine } from '@/rounds/evening'
import { voteLine } from '@/rounds/gameChoice'
import { nameOfRoundType, ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'

// More games than this do not fit the wall of the TV; the last line tells how many follow.
const MOST_ON_THE_TV = 12
const ONE_COLUMN = 5

type PlaylistProps = {
  room: RoomView
  /** Only the names and multipliers of the games, for the TV. */
  brief?: boolean
}

/** The games of the evening on the wall of the studio, which light up line by line. */
export function Playlist({ room, brief = false }: PlaylistProps) {
  const surpriseForOthers = !brief && room.preview === 'SURPRISE' && viewerIn(room)?.admin
  const tooMany = brief && room.playlist.length > MOST_ON_THE_TV
  const shown = tooMany ? room.playlist.slice(0, MOST_ON_THE_TV - 1) : room.playlist
  const withVote = room.phase === 'LOBBY' && room.choice.chooser === 'PLAYERS'
  const lines = shown.length + (tooMany ? 1 : 0)
  return (
    <section aria-label="Playlist" className="programme" data-brief={brief || undefined}>
      <h2 className="programme-title">Heute Abend</h2>
      {!brief && (
        <p className="text-sm text-muted-foreground">
          So läuft der Abend: {eveningLine(room.order, room.preview)}
        </p>
      )}
      {surpriseForOthers && (
        <p className="text-sm text-muted-foreground">
          Die anderen sehen nur verdeckte Karten, bis ein Spiel beginnt.
        </p>
      )}
      {room.playlist.length === 0 && !withVote && (
        <p className="programme-empty">Noch keine Runden</p>
      )}
      <ol
        className="programme-games"
        data-columns={lines > ONE_COLUMN ? 2 : 1}
        style={{ '--lines': Math.ceil(lines / 2) } as CSSProperties}
      >
        {shown.map((entry, position) => (
          <li
            key={position}
            className="programme-game"
            style={{ '--line': position } as CSSProperties}
          >
            <Game room={room} entry={entry} position={position} brief={brief} />
            {/* The multiplier ends every row, so that all of them stand below each other. */}
            <span className="ml-auto flex shrink-0 items-center gap-3">
              {!brief && someBotSitsOut(room, entry) && (
                <span className="text-sm text-muted-foreground">Bots setzen aus</span>
              )}
              {(!brief || entry.multiplier > 1) && <Badge>{`×${entry.multiplier}`}</Badge>}
            </span>
          </li>
        ))}
        {tooMany && (
          <li className="programme-game" style={{ '--line': shown.length } as CSSProperties}>
            … und {room.playlist.length - shown.length} weitere
          </li>
        )}
      </ol>
      {withVote && (
        <div className="programme-vote">
          <p className="programme-name">
            {room.playlist.length === 0 ? 'Ihr stimmt über die Spiele ab' : 'Dazu eure Wahl'}
          </p>
          <p className="programme-summary">{voteLine(room.choice)}</p>
        </div>
      )}
    </section>
  )
}

function Game({ room, entry, position, brief }: EntryLabelProps & { brief: boolean }) {
  const known = !entry.hidden && entry.roundType !== null
  const summary =
    known && entry.settings && ROUND_TYPE_BLOCKS[entry.roundType!]?.summary(entry.settings)
  return (
    <>
      {known ? (
        <GameIcon roundType={entry.roundType!} className="programme-icon" />
      ) : (
        <FaceDownCard className="programme-icon" />
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="programme-name">
          {position + 1}.{' '}
          {known ? nameOfRoundType(room.roundTypes, entry.roundType!) : 'Verdecktes Spiel'}
        </span>
        {!brief && summary && <span className="programme-summary">{summary}</span>}
      </span>
    </>
  )
}

function someBotSitsOut(room: RoomView, { roundType, settings }: PlaylistEntryView) {
  const game = room.roundTypes.find((each) => each.id === roundType)
  if (!game) {
    return false
  }
  const thinkingBotsPlay =
    game.thinkingBotsCanPlay &&
    !(settings && ROUND_TYPE_BLOCKS[game.id]?.thinkingBotsSitOut?.(settings))
  return room.teams
    .flatMap((team) => team.players)
    .some(({ bot }) => bot && !(thinks(bot) ? thinkingBotsPlay : game.botsCanPlay))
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
  if (useLook() === 'animated') return <SoftCardBack className={className} />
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

function SoftCardBack({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 800" aria-hidden data-face-down className={className}>
      <rect width="600" height="800" rx="64" fill="var(--cover-frame)" />
      <rect x="30" y="30" width="540" height="740" rx="44" fill="var(--cover-empty)" />
      <rect
        x="62"
        y="62"
        width="476"
        height="676"
        rx="28"
        fill="none"
        stroke="var(--cover-frame-light)"
        strokeWidth="12"
      />
      <path
        d="M215 320q0-95 88-95t88 88q0 62-88 100v55"
        fill="none"
        stroke="var(--cover-lettering)"
        strokeWidth="58"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="303" cy="575" r="38" fill="var(--cover-lettering)" />
    </svg>
  )
}
