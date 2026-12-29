import { AnnouncementCard, readinessIn, type AnnouncedRound } from '@/components/AnnouncementCard'
import { ScoreSign } from '@/components/stage/ScoreSign'
import { SpeakingHost } from '@/components/stage/SpeakingHost'
import { TeamPodium } from '@/components/stage/TeamPodium'
import type { RoomView } from '@/generated/messages'
import { useMediaQuery } from '@/lib/useWideScreen'
import { announcementSentence } from '@/looks/host/announcements'
import { nameOfRoundType } from '@/rounds/roundTypes'

/** The next game on the TV: its card on the wall, a lamp at the desk of everyone who accepted it. */
export function StudioAnnouncement({
  room,
  announced,
}: {
  room: RoomView
  announced: AnnouncedRound
}) {
  const wide = useMediaQuery('(min-width: 100rem)')
  const readiness = readinessIn(room)
  return (
    <div
      data-testid="studio-announcement"
      data-camera={wide ? 'wide' : 'close'}
      className="studio-round"
    >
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
              {!wide && score && <ScoreSign score={score} />}
              <TeamPodium
                team={team}
                size={wide ? 'desk' : 'tv'}
                score={wide ? score : undefined}
                finished={readiness}
              />
            </div>
          )
        })}
      </section>
      {wide && (
        <div className="studio-host">
          <SpeakingHost
            testId="host-announcement"
            says={announcementSentence(
              announced.number,
              nameOfRoundType(room.roundTypes, announced.roundType),
            )}
          />
        </div>
      )}
      <div className="studio-middle">
        <AnnouncementCard room={room} announced={announced} />
      </div>
    </div>
  )
}
