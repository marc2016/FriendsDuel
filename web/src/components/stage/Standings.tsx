import type { CSSProperties, ReactNode } from 'react'
import { Acceptances, announcedIn } from '@/components/AnnouncementCard'
import { GameIcon } from '@/components/GameIcon'
import { HowOftenItCounts } from '@/components/HowOftenItCounts'
import { NextUp } from '@/components/NextUp'
import { SpeakingHost } from '@/components/stage/SpeakingHost'
import { TeamPodium } from '@/components/stage/TeamPodium'
import type { RoomView } from '@/generated/messages'
import { platformHeights, standingsSentence } from '@/looks/host/standings'
import { nameOfRoundType } from '@/rounds/roundTypes'

/** Between two games: the teams on platforms as high as their points, the next game on the wall. */
export function Standings({ room, corner }: { room: RoomView; corner?: ReactNode }) {
  const match = room.match!
  const announced = announcedIn(match)
  const heights = platformHeights(match.scores)
  return (
    <div data-testid="standings" className="standings">
      <section aria-label="Punktestand" className="contents">
        {room.teams.map((team) => (
          <div
            key={team.id}
            data-testid="platform"
            data-team={team.id}
            data-stage-part={team.id}
            style={{ '--rise': heights[team.id] } as CSSProperties}
            className="platform"
          >
            <TeamPodium
              team={team}
              size="tv"
              score={match.scores.find((score) => score.team === team.id)}
            />
            <div aria-hidden="true" className="platform-base" />
          </div>
        ))}
      </section>
      <div className="standings-middle">
        <section
          aria-label="Als Nächstes"
          data-testid="studio-wall"
          data-stage-part="wall"
          className="studio-wall standings-wall"
        >
          {corner && <div className="programme-corner">{corner}</div>}
          {announced ? (
            <>
              <p className="studio-wall-round">
                Als Nächstes: Runde {announced.number} von {announced.count}
              </p>
              <GameIcon roundType={announced.roundType} size={64} />
              <h2 className="standings-game">
                {nameOfRoundType(room.roundTypes, announced.roundType)}
              </h2>
              <HowOftenItCounts multiplier={announced.multiplier} />
            </>
          ) : (
            <NextUp room={room} />
          )}
          <Acceptances room={room} />
        </section>
        <SpeakingHost testId="standings-host" says={standingsSentence(match.scores)} />
      </div>
    </div>
  )
}
