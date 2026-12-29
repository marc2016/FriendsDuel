import type {
  BrickDropped,
  BrickExpired,
  StackingTowerRulesView,
  StackingTowerTower,
} from '@/generated/messages'
import { cn } from '@/lib/utils'

type TowerColumnProps = {
  tower: StackingTowerTower
  rules: StackingTowerRulesView
  /** Where the swinging brick is drawn now, null without one. */
  swingX: number | null
  size: 'large' | 'small'
  /** The latest drop or expiry of this team, to show the falling piece and "Perfekt!". */
  moment?: { id: number; effect: BrickDropped | BrickExpired }
}

/** Rows a column shows; a higher tower reaches down out of the picture. */
const ROWS = { large: 16, small: 11 }

/**
 * A tower of bricks in the team's colour on its base, with the swinging brick above
 * the top one. A high tower is shifted down so that the top and the swinging brick stay in view.
 */
export function TowerColumn({ tower, rules, swingX, size, moment }: TowerColumnProps) {
  const rows = ROWS[size]
  const shownCount = Math.min(tower.bricks.length, rows - 3)
  const hidden = tower.bricks.length - shownCount
  const withBase = hidden === 0
  const shown = tower.bricks.slice(hidden)
  const rowOf = (index: number) => index + (withBase ? 1 : 0)
  const topRow = rowOf(shown.length - 1)
  const row = 100 / rows
  const colour = tower.team === 'RED' ? 'bg-team-red' : 'bg-team-blue'
  const edge = tower.team === 'RED' ? 'border-team-red-soft' : 'border-team-blue-soft'
  const place = (position: number, width: number, at: number) => ({
    left: `${(position / rules.field) * 100}%`,
    width: `${(width / rules.field) * 100}%`,
    bottom: `${at * row}%`,
    height: `${row}%`,
  })
  const dropped = moment?.effect.type === 'dropped' ? moment.effect : undefined

  return (
    <div
      role="img"
      aria-label={`Turm ${tower.team === 'RED' ? 'Rot' : 'Blau'}: ${tower.height} Steine`}
      data-testid={`tower-${tower.team}`}
      className={cn(
        'relative w-full overflow-hidden border-b-4 border-muted-foreground/60',
        size === 'large'
          ? 'h-full'
          : 'h-56 sideways:h-[calc(var(--field-room)-4.5rem)] md:h-[calc(var(--field-room,20rem)-6rem)]',
      )}
    >
      {withBase && (
        <span
          data-testid="base"
          className="tower-brick absolute border-t-4 border-muted-foreground bg-muted-foreground/50"
          style={place(rules.basePosition, rules.baseWidth, 0)}
        />
      )}
      {shown.map((brick, index) => (
        <span
          key={hidden + index}
          data-testid="brick"
          data-perfect={brick.perfect}
          className={cn('tower-brick absolute border-t-4', colour, edge)}
          style={place(brick.position, brick.width, rowOf(index))}
        />
      ))}
      {tower.swing && swingX !== null && (
        <>
          <span
            aria-hidden="true"
            className="absolute top-0 w-0.5 bg-gold/70"
            style={{
              left: `${((swingX + tower.swing.width / 2) / rules.field) * 100}%`,
              bottom: `${(topRow + 2.5) * row}%`,
            }}
          />
          <span
            data-testid="swing"
            className="tower-brick absolute border-t-4 border-ink/40 bg-gold"
            style={place(swingX, tower.swing.width, topRow + 1.5)}
          />
        </>
      )}
      {dropped && dropped.cutWidth > 0 && (
        <span
          key={moment?.id}
          data-testid="falling"
          className={cn('tower-brick absolute motion-safe:animate-brick-fall', colour)}
          style={place(
            dropped.cutPosition,
            dropped.cutWidth,
            dropped.outcome === 'miss' ? topRow + 1 : topRow,
          )}
        />
      )}
      {moment && (
        <p
          key={`text-${moment.id}`}
          className="absolute inset-x-0 top-[8%] text-center font-display text-gold motion-safe:animate-pop"
        >
          {moment.effect.type === 'expired'
            ? 'Zu spät'
            : dropped?.outcome === 'perfect'
              ? 'Perfekt!'
              : dropped?.outcome === 'miss'
                ? 'Daneben'
                : null}
        </p>
      )}
    </div>
  )
}
