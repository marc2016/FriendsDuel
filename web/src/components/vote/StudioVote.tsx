import { RemainingTime } from '@/components/RemainingTime'
import { SpeakingHost } from '@/components/stage/SpeakingHost'
import { TeamPodium } from '@/components/stage/TeamPodium'
import type { RoomView } from '@/generated/messages'
import { useMediaQuery } from '@/lib/useWideScreen'
import { hostLine, votersIn } from '@/rounds/gameChoice'
import { voteLamps } from './voteLamps'
import { VoteWall } from './VoteWall'

/** The vote on the TV: all games with the count on the wall, and a lamp for everyone who is done. */
export function StudioVote({
  room,
  serverClockOffset,
}: {
  room: RoomView
  serverClockOffset: number
}) {
  const vote = room.vote!
  const wide = useMediaQuery('(min-width: 100rem)')
  const voters = votersIn(room)
  const done = voters.filter((player) => vote.done.includes(player.nickname)).length
  return (
    <div
      data-testid="studio-vote"
      data-camera={wide ? 'wide' : 'close'}
      className="studio-round studio-vote"
    >
      <div className="studio-teams">
        {room.teams.map((team) => (
          <div key={team.id} data-side={team.id} data-stage-part={team.id} className="studio-team">
            <TeamPodium team={team} size={wide ? 'desk' : 'tv'} finished={voteLamps(room, team)} />
          </div>
        ))}
      </div>
      {wide && (
        <div className="studio-host">
          <SpeakingHost says={hostLine(room)} />
        </div>
      )}
      <div className="studio-middle">
        <VoteWall room={room} />
        <div className="light-strip-row panel-quiet grid items-center gap-2 rounded-full px-6 py-2 lg:grid-cols-[auto_minmax(10rem,1fr)] lg:gap-10 lg:px-8 lg:text-2xl">
          <p>{vote.closed ? 'Gleich geht es los' : `${done} von ${voters.length} fertig`}</p>
          {!vote.closed && (
            <RemainingTime
              timeLimitStart={vote.startedAt}
              deadline={vote.endsAt}
              serverClockOffset={serverClockOffset}
              strip
            />
          )}
        </div>
      </div>
    </div>
  )
}
