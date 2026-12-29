import { useRef, type ReactNode } from 'react'
import { outcomeFor } from '@/avatar/moods'
import { Logo } from '@/components/Logo'
import { SpeakingHost } from '@/components/stage/SpeakingHost'
import { TeamPodium } from '@/components/stage/TeamPodium'
import { useTrophyFlight, useTrophyRound } from '@/components/stage/useTrophyRound'
import type { RoomView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { farewellSentence, trophySentence } from '@/looks/host/standings'
import { TrophyPicture } from '@/looks/trophy/Trophy'

/**
 * The end of the evening: the result on the wall, the winners in the middle on a golden stage, the
 * other team on its own side and the host opposite. He brings the trophy, and then every winner lifts
 * it once. After a tie both teams stand at their sides and the trophy between them.
 */
export function Ceremony({ room, corner }: { room: RoomView; corner?: ReactNode }) {
  const { scores, winner } = room.match!
  const winning = scores.find((score) => score.team === winner)
  const winners = room.teams.find((team) => team.id === winner)?.players.length ?? 0
  const trophyAt = useTrophyRound(winners)
  const ceremony = useRef<HTMLDivElement>(null)
  useTrophyFlight(ceremony, winner ? trophyAt : undefined)
  const handedOver = trophyAt !== 'host'
  return (
    <div
      ref={ceremony}
      data-testid="ceremony"
      data-winner={winner ?? undefined}
      className="ceremony"
    >
      <section
        aria-label="Ergebnis"
        data-testid="studio-wall"
        data-stage-part="wall"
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
          {/* A phone has no room for the host, so the wall shows the trophy he brings. */}
          {winner && winning && !handedOver && (
            <p className="ceremony-handover">
              <TrophyPicture of={winner} className="ceremony-handover-trophy" />
              {trophySentence(winning.name)}
            </p>
          )}
        </div>
        <Logo className="ceremony-crest ceremony-crest-second" />
      </section>
      <section aria-label="Punktestand" className="contents">
        {room.teams.map((team) => {
          const won = team.id === winner
          return (
            <div
              key={team.id}
              data-team={team.id}
              data-stage-part={team.id}
              data-won={won}
              className="ceremony-place"
            >
              <TeamPodium
                team={team}
                size={won ? 'desk' : 'tv'}
                score={scores.find((score) => score.team === team.id)}
                winner={won}
                outcome={outcomeFor(winner, team.id)}
                trophyAt={won && handedOver ? trophyAt : undefined}
              />
              {won && <div aria-hidden="true" className="ceremony-stage" />}
            </div>
          )
        })}
      </section>
      {!winner && (
        <div data-stage-part="trophy" className="ceremony-shared-trophy">
          <TrophyPicture of="BOTH" className="ceremony-shared-trophy-cup" />
          <div aria-hidden="true" className="ceremony-stage" />
        </div>
      )}
      <SpeakingHost
        testId="farewell"
        says={
          winning && !handedOver ? trophySentence(winning.name) : farewellSentence(winning?.name)
        }
        trophy={(!handedOver && winner) || undefined}
      />
    </div>
  )
}
