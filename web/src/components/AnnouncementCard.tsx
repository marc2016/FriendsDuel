import type { CSSProperties, ReactNode } from 'react'
import { GameIcon } from '@/components/GameIcon'
import { HowOftenItCounts } from '@/components/HowOftenItCounts'
import type { MatchView, RoomView, UpcomingRoundView } from '@/generated/messages'
import { nameOfRoundType, ROUND_TYPE_BLOCKS, roundTypeOf } from '@/rounds/roundTypes'

export type AnnouncedRound = UpcomingRoundView & { roundType: string }

/** The next round, when every screen may know its game; a wheel or a surprise hides it. */
export function announcedIn(match: MatchView): AnnouncedRound | null {
  const upcoming = match.upcoming
  return upcoming && !upcoming.hidden && upcoming.roundType !== null
    ? { ...upcoming, roundType: upcoming.roundType }
    : null
}

/** Who has accepted the next game. Like the server, the card waits only for connected players and never for a bot. */
export function readinessIn(room: RoomView): Record<string, boolean> {
  return Object.fromEntries(
    room.teams
      .flatMap((team) => team.players)
      .filter((player) => player.connected && player.bot === null)
      .map(({ nickname }) => [nickname, room.match!.accepted.includes(nickname)]),
  )
}

type AnnouncementCardProps = {
  room: RoomView
  announced: AnnouncedRound
  /** Stands in the upper right corner of the wall. */
  corner?: ReactNode
}

/** The next game on the wall of the studio: what it is, an example, how it goes and how it is set. */
export function AnnouncementCard({ room, announced, corner }: AnnouncementCardProps) {
  const presentation = roundTypeOf(room.roundTypes, announced.roundType)
  const blocks = ROUND_TYPE_BLOCKS[announced.roundType]
  return (
    <section
      aria-label="Als Nächstes"
      data-testid="studio-wall"
      data-stage-part="wall"
      className="studio-wall announcement-wall"
    >
      <header className="studio-wall-head">
        <p className="studio-wall-round">
          Als Nächstes: Runde {announced.number} von {announced.count}
        </p>
        <div className="studio-wall-counts">
          <HowOftenItCounts multiplier={announced.multiplier} />
          {corner}
        </div>
      </header>
      <div className="announcement-body">
        <div className="announcement-example">
          {blocks && (
            <div className="announcement-clip">
              <blocks.ExampleClip />
            </div>
          )}
          <p>{presentation?.description}</p>
        </div>
        <div className="announcement-text">
          <h2 className="announcement-name">
            <GameIcon roundType={announced.roundType} size={32} />
            <span>{nameOfRoundType(room.roundTypes, announced.roundType)}</span>
          </h2>
          <ol aria-label="So geht’s" className="announcement-steps">
            {presentation?.steps.map((step, line) => (
              <li key={step} style={{ '--line': line } as CSSProperties}>
                {step}
              </li>
            ))}
          </ol>
          <p className="announcement-settings">
            {announced.settings && blocks?.summary(announced.settings)}
          </p>
          <p aria-hidden="true" className="announcement-lamps">
            Grüne Lampe am Pult: bereit
          </p>
        </div>
      </div>
      <Acceptances room={room} />
    </section>
  )
}

/** Who has accepted the next game; on a large screen the lamps at the desks tell it instead. */
export function Acceptances({ room }: { room: RoomView }) {
  const readiness = Object.entries(readinessIn(room))
  return (
    <ul aria-label="Zusagen" className="announcement-acceptances">
      {readiness.map(([nickname, ready]) => (
        <li key={nickname} data-accepted={ready} className="announcement-acceptance">
          {nickname}
          <span className="sr-only">{ready ? ' bereit' : ' ausstehend'}</span>
        </li>
      ))}
    </ul>
  )
}
