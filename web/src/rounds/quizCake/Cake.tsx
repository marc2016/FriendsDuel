import { useMemo } from 'react'
import type { QuizCakeView, Team } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { useLook } from '@/looks/lookContext'
import { CAKE_GRID, cakePaths, PIECE_COLOURS, roundCakePaths } from '@/rounds/quizCake/cakeShape'
import { TEAM_NAMES } from '@/rounds/quizCake/quizCakeText'

/** The cake of a team; its text names the pieces, so that colours are not the only sign. */
export function Cake({
  view,
  team,
  className,
}: {
  view: QuizCakeView
  team: Team
  className?: string
}) {
  const { topics, cakes, reveal, phase, teamAtTurn } = view
  const owned = useMemo(() => cakes[team] ?? [], [cakes, team])
  const current = team === teamAtTurn && phase === 'answering' ? view.topic : null
  const round = useLook() === 'animated'
  const paths = useMemo(
    () => (round ? roundCakePaths : cakePaths)({ pieces: topics.length, owned, current }),
    [round, topics.length, owned, current],
  )
  const names = owned.map((piece) => topics[piece])
  return (
    <svg
      role="img"
      aria-label={`Torte von Team ${TEAM_NAMES[team]}: ${names.length === 0 ? 'noch leer' : names.join(', ')}`}
      viewBox={`0 0 ${CAKE_GRID} ${CAKE_GRID}`}
      shapeRendering={round ? undefined : 'crispEdges'}
      className={cn('block', reveal?.pieceFor === team && 'motion-safe:animate-pop', className)}
    >
      {paths.map(([colour, path], index) => (
        <path key={index} d={path} fill={colour} />
      ))}
    </svg>
  )
}

/** The colour of a topic in the cakes, beside its name. */
export function PieceColour({ piece }: { piece: number }) {
  return (
    <span
      aria-hidden
      className="inline-block size-[0.75em] shrink-0"
      style={{ backgroundColor: PIECE_COLOURS[piece] }}
    />
  )
}
