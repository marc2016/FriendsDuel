import type { ReactNode } from 'react'
import { outcomeFor } from '@/avatar/moods'
import { Logo } from '@/components/Logo'
import { SpeakingHost } from '@/components/stage/SpeakingHost'
import { TeamPodium } from '@/components/stage/TeamPodium'
import type { RoomView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { farewellSentence } from '@/looks/host/standings'

/**
 * The end of the evening: the result on the wall, the winners in the middle on a golden stage, the
 * other team on its own side and the host opposite. After a tie both teams stand at their sides.
 */
export function Ceremony({ room, corner }: { room: RoomView; corner?: ReactNode }) {
  const { scores, winner } = room.match!
  const winning = scores.find((score) => score.team === winner)
  return (
    <div data-testid="ceremony" data-winner={winner ?? undefined} className="ceremony">
      <section
        aria-label="Ergebnis"
        data-testid="studio-wall"
        className="studio-wall ceremony-wall"
      >
        {corner && <div className="programme-corner">{corner}</div>}
        <Logo className="ceremony-crest" />
        <div className="ceremony-result">
          <p className="studio-wall-round">
            {winning ? 'Gewinner des Abends' : 'Das Ende des Abends'}
          </p>
          <h1 className="ceremony-winner">
            {winning ? `${winning.name} gewinnt` : 'Unentschieden'}
          </h1>
          <p className="ceremony-score">
            Endstand:{' '}
            {scores.map((score, place) => (
              <span key={score.team}>
                {place > 0 && ' · '}
                <span className={TEAM_COLOURS[score.team].name}>
                  {score.name} {score.points}
                </span>
              </span>
            ))}
          </p>
        </div>
        <Logo className="ceremony-crest ceremony-crest-second" />
      </section>
      <section aria-label="Punktestand" className="contents">
        {room.teams.map((team) => {
          const won = team.id === winner
          return (
            <div key={team.id} data-team={team.id} data-won={won} className="ceremony-place">
              <TeamPodium
                team={team}
                size={won ? 'desk' : 'tv'}
                score={scores.find((score) => score.team === team.id)}
                winner={won}
                outcome={outcomeFor(winner, team.id)}
              />
              {won && <div aria-hidden="true" className="ceremony-stage" />}
            </div>
          )
        })}
      </section>
      <SpeakingHost testId="farewell" says={farewellSentence(winning?.name)} />
    </div>
  )
}
