import type { ReactNode } from 'react'
import { useAvatarMood } from '@/avatar/moods'
import { announcedIn } from '@/components/AnnouncementCard'
import { Logo } from '@/components/Logo'
import { Ceremony } from '@/components/stage/Ceremony'
import { ScoreSign } from '@/components/stage/ScoreSign'
import { Standings } from '@/components/stage/Standings'
import { StudioAnnouncement } from '@/components/stage/StudioAnnouncement'
import { TeamPodium } from '@/components/stage/TeamPodium'
import type { RoomView, RoundView, Team, TeamView } from '@/generated/messages'
import { useFullGameArea } from '@/lib/fullGameArea'
import { spotlitIn } from '@/lib/atTurn'
import { useMediaQuery } from '@/lib/useWideScreen'
import { cn } from '@/lib/utils'
import { HostFigure } from '@/looks/host/HostFigure'
import { ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'

/** The television from the first round on; the lobby is a stage of its own, StudioLobby. */
export function SpectatorStage({
  room,
  standings = false,
  children,
}: {
  room: RoomView
  standings?: boolean
  children: ReactNode
}) {
  const match = room.match!
  if (room.phase === 'ROUND_BREAK' && standings) {
    return (
      <>
        <BroadcastBar code={room.code} besideTheWall />
        {children}
        <Standings room={room} />
      </>
    )
  }
  // Before a known game the teams stand at their desks below its card. While they are greeted, or
  // while the wheel or a surprise keeps the game open, the guests sit in the talk show corner of the studio behind, so only their
  // scores stand in front, on plates at the top, and the card and the host have the bottom.
  if (room.phase === 'ROUND_BREAK') {
    const announced = announcedIn(match)
    if (announced && !match.pause?.intro) {
      return (
        <>
          <BroadcastBar code={room.code} besideTheWall />
          {children}
          <StudioAnnouncement room={room} announced={announced} />
        </>
      )
    }
    return (
      <>
        <BroadcastBar code={room.code} />
        <section
          aria-label="Punktestand"
          data-testid="score-plates"
          className="grid grid-cols-2 gap-4 lg:gap-[40%]"
        >
          {room.teams.map((team) => (
            <ScorePlate
              key={team.id}
              team={team}
              points={match.scores.find((score) => score.team === team.id)?.points ?? 0}
            />
          ))}
        </section>
        <div className="relative flex min-h-0 flex-1 flex-col justify-end gap-4">{children}</div>
      </>
    )
  }
  if (match.round && room.phase === 'ROUND') {
    return (
      <StudioRound room={room} round={match.round}>
        {children}
      </StudioRound>
    )
  }
  // The result shows the evening, not what the last round left behind.
  return (
    <>
      <BroadcastBar code={room.code} besideTheWall />
      {children}
      <Ceremony room={room} />
    </>
  )
}

// A round in the studio, seen by one of two cameras: from afar with a broad wall above both teams at
// their desks, or from close by with a tall wall between the teams and their scores on signs. In full
// screen the wall stands there alone (issue 338).
function StudioRound({
  room,
  round,
  children,
}: {
  room: RoomView
  round: RoundView
  children: ReactNode
}) {
  const blocks = ROUND_TYPE_BLOCKS[round.roundType]
  const roomForTheWideCamera = useMediaQuery('(min-width: 100rem)')
  const chosen =
    typeof blocks?.camera === 'function' ? blocks.camera(round.content) : blocks?.camera
  const camera = roomForTheWideCamera ? (chosen ?? 'close') : 'close'
  const finished = blocks?.taskPanel?.finished?.(round.content) ?? undefined
  const spotlit = spotlitIn(room)
  const full = useFullGameArea()
  if (full) {
    return (
      <div data-testid="studio-round" data-full className="studio-round">
        <div className="studio-middle">{children}</div>
      </div>
    )
  }
  return (
    <>
      <BroadcastBar code={room.code} besideTheWall />
      <div data-testid="studio-round" data-camera={camera} className="studio-round">
        <section aria-label="Punktestand" className="studio-teams">
          {room.teams.map((team) => {
            const score = room.match!.scores.find((each) => each.team === team.id)
            return (
              <div
                key={team.id}
                data-side={team.id}
                data-stage-part={team.id}
                className="studio-team"
              >
                {camera === 'close' && score && <ScoreSign score={score} />}
                <TeamPodium
                  team={team}
                  size={camera === 'wide' ? 'desk' : 'tv'}
                  score={camera === 'wide' ? score : undefined}
                  spotlit={spotlit}
                  finished={finished}
                />
              </div>
            )
          })}
        </section>
        {camera === 'wide' && (
          <div
            aria-hidden="true"
            data-testid="studio-host"
            data-stage-part="host"
            className="studio-host"
          >
            <HostFigure />
          </div>
        )}
        <div className="studio-middle">{children}</div>
      </div>
    </>
  )
}

export function BroadcastBar({
  code,
  besideTheWall = false,
}: {
  code: string
  besideTheWall?: boolean
}) {
  return (
    <header
      data-testid="broadcast-bar"
      className={cn(
        'flex flex-wrap items-center justify-between gap-x-4 gap-y-1',
        besideTheWall && 'broadcast-bar-beside',
      )}
    >
      <Logo className="text-xl lg:text-2xl" />
      <section aria-label="Raum-Code" className="broadcast-code">
        <p className="broadcast-code-label text-xs lg:text-lg">Raum</p>
        <p className="broadcast-code-value text-2xl leading-none lg:text-4xl">{code}</p>
      </section>
    </header>
  )
}

function ScorePlate({ team, points }: { team: TeamView; points: number }) {
  return (
    <section
      aria-label={`Team ${team.name}`}
      data-testid="score-plate"
      data-team={team.id}
      className="pixel-score-plate flex items-center justify-between gap-4 rounded-2xl px-5 py-2 lg:px-8 lg:py-3"
    >
      <p className="min-w-0 truncate text-xl font-semibold lg:text-4xl">{team.name}</p>
      <p
        data-testid="team-points"
        className="font-display text-3xl leading-none tabular-nums lg:text-6xl"
      >
        {points}
      </p>
      {/* The figures sit on the sofa of the studio behind; screen readers hear who sits there. */}
      <ul className="sr-only">
        {team.players.map((player) => (
          <SeatedGuest key={player.nickname} nickname={player.nickname} team={team.id} />
        ))}
      </ul>
    </section>
  )
}

function SeatedGuest({ nickname, team }: { nickname: string; team: Team }) {
  const mood = useAvatarMood(nickname, team)
  return (
    <li role="img" aria-label={nickname} data-mood={mood}>
      {nickname}
    </li>
  )
}
