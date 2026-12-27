import { useState } from 'react'
import type { GolfPlayer } from '@/generated/messages'
import { BALLS, CARD_GOLF_PALETTE as COLOURS } from '@/looks/cardGolfPalette'
import { useLook } from '@/looks/lookContext'
import { cn } from '@/lib/utils'
import { COLUMNS, isSame, placeOf, ROWS } from '@/rounds/cardGolf/course'

/** Balls on one field lie beside each other, in shares of the field. */
const BESIDE = [
  [0, 0],
  [0.22, -0.14],
  [-0.22, -0.14],
  [0.22, 0.18],
  [-0.22, 0.18],
]

/** Every ball that is still on its way, the own one on top. Balls in the cup are gone. */
export function Balls({ players, self }: { players: GolfPlayer[]; self?: string }) {
  const lying = players.filter(({ state }) => state !== 'HOLED')
  return lying.map((player) => {
    const together = lying.filter(({ ball }) => isSame(ball, player.ball))
    const named = together.find(({ nickname }) => nickname === self) ?? together[0]
    return (
      <Ball
        key={player.nickname}
        player={player}
        place={together.indexOf(player)}
        name={player === named ? nameOf(together, self) : undefined}
        own={player.nickname === self}
      />
    )
  })
}

/** A field has room for one name only. */
function nameOf(together: GolfPlayer[], self?: string) {
  const own = together.some(({ nickname }) => nickname === self)
  const name = own ? 'Du' : together[0].nickname
  return together.length === 1 ? name : `${name} +${together.length - 1}`
}

function Ball({
  player: { nickname, team, ball, strokes },
  place,
  name,
  own,
}: {
  player: GolfPlayer
  place: number
  name?: string
  own: boolean
}) {
  // A device that has just joined shows the balls where they lie; only later strokes are seen flying.
  const [strokesAtFirst] = useState(strokes)
  const soft = useLook() === 'animated'
  const [x, y] = BESIDE[place % BESIDE.length]
  const { left, top, width, height } = placeOf({ column: ball.column + x, row: ball.row + y })
  return (
    <span
      data-testid={`ball-${nickname}`}
      className={cn(
        'pointer-events-none absolute motion-safe:transition-[left,top] motion-safe:duration-700',
        own ? 'z-50' : 'z-40',
      )}
      style={{ left, top, width, height }}
    >
      <span
        key={strokes}
        className={cn(
          'flex h-full w-full items-center justify-center',
          strokes !== strokesAtFirst && 'motion-safe:animate-golf-flight',
        )}
      >
        <svg viewBox="0 0 8 8" shapeRendering={soft ? undefined : 'crispEdges'} className="h-3/4">
          {soft ? (
            <>
              <circle cx={4} cy={4} r={3.6} fill={COLOURS.outline} />
              <circle cx={4} cy={4} r={2.9} fill={own ? COLOURS.own : BALLS[team]} />
              <circle cx={3} cy={3} r={0.8} fill={COLOURS.shine} />
            </>
          ) : (
            <>
              <path
                d="M2 0h4v1h1v1h1v4h-1v1h-1v1h-4v-1h-1v-1h-1v-4h1v-1h1z"
                fill={COLOURS.outline}
              />
              <path d="M2 1h4v1h1v4h-1v1h-4v-1h-1v-4h1z" fill={own ? COLOURS.own : BALLS[team]} />
              <path d="M2 2h2v1h-1v1h-1z" fill={COLOURS.shine} />
            </>
          )}
        </svg>
      </span>
      {name && (
        <span
          className={cn(
            'golf-name absolute left-1/2 -translate-x-1/2 truncate',
            ball.row === 0 ? 'top-full' : 'bottom-[95%]',
            ball.column === 0 && 'left-0 translate-x-0',
            ball.column === COLUMNS - 1 && 'right-0 left-auto translate-x-0',
          )}
          style={{ maxWidth: `${(COLUMNS / ROWS) * 300}%` }}
        >
          {name}
        </span>
      )}
    </span>
  )
}
