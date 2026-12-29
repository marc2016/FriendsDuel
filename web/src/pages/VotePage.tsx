import { useState, type ReactNode } from 'react'
import { FooterBar } from '@/components/FooterBar'
import { LeaveRoomButton } from '@/components/LeaveRoom'
import { ReportFlag, ReportMenu } from '@/components/ReportProblem'
import { Problem } from '@/components/Problem'
import { RemainingTime } from '@/components/RemainingTime'
import { ShowSoundSwitch } from '@/components/ShowSoundSwitch'
import { SpeakingHost } from '@/components/stage/SpeakingHost'
import { TeamPodium } from '@/components/stage/TeamPodium'
import { SpectatorCount } from '@/components/SpectatorCount'
import { Stage } from '@/components/Stage'
import { Button } from '@/components/ui/button'
import { voteLamps } from '@/components/vote/voteLamps'
import { VoteWall } from '@/components/vote/VoteWall'
import type { RoomView } from '@/generated/messages'
import { useWideScreen } from '@/lib/useWideScreen'
import { viewerIn } from '@/lib/viewer'
import { StudioBackdrop } from '@/looks/studioRoom/StudioBackdrop'
import { hostLine, votersIn, votesText } from '@/rounds/gameChoice'

type VotePageProps = {
  room: RoomView
  serverClockOffset: number
  onVote: (games: string[], done: boolean) => void
  onCloseVote: () => void
  onCancelVote: () => void
  onStartMatch: () => void
  accountField?: ReactNode
  problem?: string
}

/**
 * The players vote for the games of the evening (issue 231): the games on the wall, on a large
 * screen with both teams below it. The bar at the bottom ends the own vote.
 */
export function VotePage({
  room,
  serverClockOffset,
  onVote,
  onCloseVote,
  onCancelVote,
  onStartMatch,
  accountField,
  problem,
}: VotePageProps) {
  const vote = room.vote!
  const self = viewerIn(room)
  const wide = useWideScreen()
  // Quick taps build on each other, not on what the server has sent back so far.
  const [own, changeOwn] = useState(vote.own)
  const left = vote.votesPerPlayer - own.length
  const done = vote.done.includes(self.nickname)
  const voters = votersIn(room)

  function cast(games: string[]) {
    changeOwn(games)
    onVote(games, false)
  }

  const votes = {
    own,
    left,
    onToggle: (game: string) => cast(own.includes(game) ? [] : [game]),
    onAdd: (game: string) => left > 0 && cast([...own, game]),
    onRemove: (game: string) => {
      const last = own.lastIndexOf(game)
      cast(own.filter((_, index) => index !== last))
    },
  }

  const start = vote.closed ? (
    <>
      {self.admin ? (
        <>
          <Button onClick={onStartMatch}>Abend beginnen</Button>
          <Button variant="secondary" onClick={onCancelVote}>
            Zurück in die Lobby
          </Button>
        </>
      ) : (
        <p>Gleich geht es los.</p>
      )}
    </>
  ) : (
    <>
      <Button onClick={() => onVote(own, !done)} variant={done ? 'secondary' : 'default'}>
        {done ? 'Doch noch ändern' : own.length > 0 ? 'Fertig' : 'Enthalten'}
      </Button>
      <p role="status">
        {done
          ? `Du bist fertig. ${vote.done.length} von ${voters.length} haben abgestimmt.`
          : left > 0
            ? `Du hast noch ${votesText(left, room.choice.method)}.`
            : 'Alles vergeben.'}
      </p>
      {self.admin && (
        <>
          <Button variant="secondary" onClick={onCloseVote}>
            Abstimmung beenden
          </Button>
          <Button variant="secondary" onClick={onCancelVote}>
            Abbrechen
          </Button>
        </>
      )}
    </>
  )

  return (
    <Stage backdrop={<StudioBackdrop room={room} calm />}>
      <main
        data-testid="own-studio"
        className="own-studio own-vote mx-auto flex w-full max-w-md flex-col gap-3 px-4 py-3 md:max-w-7xl md:px-8 md:py-4"
      >
        <VoteWall
          room={room}
          votes={vote.closed ? undefined : votes}
          corner={
            wide ? (
              accountField
            ) : (
              <div className="flex items-center gap-2">
                {accountField}
                <ReportMenu />
              </div>
            )
          }
        />
        {!vote.closed && (
          <div className="light-strip-row own-vote-time px-4 py-1">
            <RemainingTime
              timeLimitStart={vote.startedAt}
              deadline={vote.endsAt}
              serverClockOffset={serverClockOffset}
              strip
            />
          </div>
        )}
        {problem && <Problem>{problem}</Problem>}
        {!wide && vote.closed && (
          <div className="grid grid-cols-2 gap-3">
            {room.teams.map((team) => (
              <TeamPodium key={team.id} team={team} size="desk" />
            ))}
          </div>
        )}
        {wide && (
          <div className="own-studio-teams">
            {room.teams.map((team) => (
              <TeamPodium key={team.id} team={team} size="desk" finished={voteLamps(room, team)} />
            ))}
            <SpeakingHost says={hostLine(room)} />
          </div>
        )}
      </main>
      <FooterBar
        start={start}
        end={
          <>
            <LeaveRoomButton icon />
            <SpectatorCount />
            <ShowSoundSwitch />
            <ReportFlag />
          </>
        }
      />
    </Stage>
  )
}
