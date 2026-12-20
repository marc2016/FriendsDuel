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

type AnnouncementCardProps = {
  room: RoomView
  announced: AnnouncedRound
  /** On the main screen the card is large, on a phone compact. */
  large?: boolean
  /** On the TV studio the card lies low and wide, so the guests on the sofas stay in view. */
  inStudio?: boolean
}

/** The card of the next game: what it is, an example, how it goes and how it is set. */
export function AnnouncementCard({ room, announced, large, inStudio }: AnnouncementCardProps) {
  const presentation = roundTypeOf(room.roundTypes, announced.roundType)
  const blocks = ROUND_TYPE_BLOCKS[announced.roundType]
  return (
    <section
      aria-label="Als Nächstes"
      data-size={inStudio ? 'studio' : large ? 'large' : 'compact'}
      className="announcement-card"
    >
      <p className="announcement-card-kicker">
        {large && 'Als Nächstes · '}Runde {announced.number} von {announced.count}
      </p>
      <h2 className="announcement-card-name">
        <GameIcon roundType={announced.roundType} size={large ? 64 : 32} />
        <span>{nameOfRoundType(room.roundTypes, announced.roundType)}</span>
      </h2>
      <div className="announcement-card-body">
        <div className="announcement-card-example">
          {blocks && (
            <div className="announcement-card-clip">
              <blocks.ExampleClip />
            </div>
          )}
          <p>{presentation?.description}</p>
        </div>
        <div>
          <h3 className="text-gold">So geht’s</h3>
          <ol aria-label="So geht’s" className="announcement-card-steps">
            {presentation?.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      </div>
      <p className="announcement-card-settings">
        {announced.settings && blocks?.summary(announced.settings)}{' '}
        <HowOftenItCounts multiplier={announced.multiplier} />
      </p>
      <Acceptances room={room} />
    </section>
  )
}

// Like the server, the card waits only for connected players and never for a bot.
function Acceptances({ room }: { room: RoomView }) {
  const accepted = room.match!.accepted
  const awaited = room.teams
    .flatMap((team) => team.players)
    .filter((player) => player.connected && player.bot === null)
  return (
    <ul aria-label="Zusagen" className="announcement-card-acceptances">
      {awaited.map(({ nickname }) => {
        const ready = accepted.includes(nickname)
        return (
          <li key={nickname} data-accepted={ready} className="announcement-card-acceptance">
            {nickname}
            <span className="sr-only">{ready ? ' bereit' : ' ausstehend'}</span>
          </li>
        )
      })}
    </ul>
  )
}
