import type { CSSProperties, ReactNode } from 'react'
import { GameCover } from '@/components/GameCover'
import { GameIcon } from '@/components/GameIcon'
import { FaceDownCard } from '@/components/Playlist'
import type { RoomView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { voteLine, votesText } from '@/rounds/gameChoice'
import { nameOfRoundType, roundTypeOf } from '@/rounds/roundTypes'
import { factsLine } from '@/rounds/presentation'

/** The own votes of a player and how to change them. */
export type Votes = {
  own: string[]
  left: number
  /** With a single vote, a tap moves it to the game, or takes it back. */
  onToggle: (game: string) => void
  onAdd: (game: string) => void
  onRemove: (game: string) => void
}

type VoteWallProps = {
  room: RoomView
  /** Without them the wall only shows the count, for the TV. */
  votes?: Votes
  /** Stands at the right of the heading. */
  corner?: ReactNode
}

/** The wall of the studio during the vote: every game with its votes, then the games that won. */
export function VoteWall({ room, votes, corner }: VoteWallProps) {
  const vote = room.vote!
  return (
    <div data-testid="studio-wall" data-stage-part="wall" className="studio-wall vote-wall">
      <header className="vote-head">
        <h1 className="programme-title">{vote.closed ? 'Das spielen wir' : 'Was spielen wir?'}</h1>
        <p className="vote-rule">{voteLine(room.choice)}</p>
        {corner && <div className="vote-corner">{corner}</div>}
      </header>
      {vote.closed ? <Winners room={room} /> : <Candidates room={room} votes={votes} />}
    </div>
  )
}

function Candidates({ room, votes }: { room: RoomView; votes?: Votes }) {
  const vote = room.vote!
  const most = Math.max(1, ...vote.candidates.map((candidate) => candidate.votes ?? 0))
  return (
    <ul aria-label="Spiele zur Wahl" className="vote-games" data-with-controls={Boolean(votes)}>
      {vote.candidates.map(({ roundType, votes: count }) => (
        <li
          key={roundType}
          aria-label={nameOfRoundType(room.roundTypes, roundType)}
          className="vote-game"
          data-own={votes?.own.includes(roundType) || undefined}
          data-leads={(count !== null && count > 0 && count === most) || undefined}
        >
          <Candidate room={room} game={roundType} count={count} votes={votes} />
          {count !== null && (
            <span
              aria-hidden="true"
              className="vote-bar"
              style={{ '--share': count / most } as CSSProperties}
            />
          )}
        </li>
      ))}
    </ul>
  )
}

type CandidateProps = { room: RoomView; game: string; count: number | null; votes?: Votes }

function Candidate({ room, game, count, votes }: CandidateProps) {
  const roundType = roundTypeOf(room.roundTypes, game)
  const name = nameOfRoundType(room.roundTypes, game)
  const facts = (
    <>
      <GameIcon roundType={game} className="vote-icon" />
      <span className="flex min-w-0 flex-1 flex-col text-left">
        <span className="vote-name">{name}</span>
        {votes && roundType && <span className="vote-facts">{factsLine(roundType)}</span>}
      </span>
      {count !== null && (
        <span
          key={count}
          className={cn('vote-count', count > 0 && 'motion-safe:animate-pop')}
          aria-label={votesText(count, room.choice.method)}
          role="img"
        >
          {count}
        </span>
      )}
    </>
  )
  if (!votes) return <div className="vote-choice">{facts}</div>
  const own = votes.own.filter((each) => each === game).length
  if (room.vote!.votesPerPlayer === 1) {
    return (
      <button
        type="button"
        aria-pressed={own > 0}
        aria-label={`Für ${name} stimmen`}
        className="vote-choice"
        onClick={() => votes.onToggle(game)}
      >
        {facts}
      </button>
    )
  }
  return (
    <>
      <button
        type="button"
        aria-label={`Stimme für ${name}`}
        disabled={votes.left === 0}
        className="vote-choice"
        onClick={() => votes.onAdd(game)}
      >
        {facts}
      </button>
      {own > 0 && (
        <button
          type="button"
          aria-label={`Stimme für ${name} zurücknehmen`}
          className="vote-back"
          onClick={() => votes.onRemove(game)}
        >
          <span aria-hidden="true">−</span>
          <span>{own}</span>
        </button>
      )}
    </>
  )
}

// The covers shrink with their number until a wish of every player fits the wall.
function sizeOf(winners: number) {
  if (winners <= 4) return 'few'
  return winners <= 6 ? 'some' : 'many'
}

function Winners({ room }: { room: RoomView }) {
  const { winners, candidates } = room.vote!
  if (!winners) {
    return (
      <div className="vote-secret">
        <FaceDownCard className="w-24 lg:w-40" />
        <p>Die Auswahl bleibt eine Überraschung.</p>
      </div>
    )
  }
  return (
    <ol aria-label="Gewählte Spiele" className="vote-winners" data-count={sizeOf(winners.length)}>
      {winners.map((game, place) => {
        const count = candidates.find((candidate) => candidate.roundType === game)?.votes
        return (
          <li key={game} className="vote-winner" style={{ '--line': place } as CSSProperties}>
            <GameCover
              roundType={game}
              name={nameOfRoundType(room.roundTypes, game)}
              form="card"
              className="vote-winner-cover"
            />
            {Boolean(count) && <span>{votesText(count!, room.choice.method)}</span>}
          </li>
        )
      })}
    </ol>
  )
}
