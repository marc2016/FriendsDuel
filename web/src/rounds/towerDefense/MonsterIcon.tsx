import { monsterColour, shade, TOWER_DEFENSE_PALETTE as P } from '@/looks/towerDefensePalette'
import { BARRIER, CANNON, MONSTER, runsOf } from '@/rounds/towerDefense/sprites'

function Icon({
  sprite,
  colours,
  className,
}: {
  sprite: string[]
  colours: Record<string, string>
  className?: string
}) {
  return (
    <svg
      viewBox={`0 0 ${sprite[0].length} ${sprite.length}`}
      shapeRendering="crispEdges"
      aria-hidden
      className={className}
    >
      {runsOf(sprite).map(({ x, y, width, role }) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={width} height={1} fill={colours[role]} />
      ))}
    </svg>
  )
}

export function MonsterIcon({ colour, className }: { colour: string; className?: string }) {
  const body = monsterColour(colour)
  return (
    <Icon
      sprite={MONSTER}
      className={className}
      colours={{
        k: P.ink,
        C: body,
        L: shade(body, 0.55),
        D: shade(body, -0.4),
        W: P.eye,
        K: P.ink,
      }}
    />
  )
}

export function CannonIcon({ team, className }: { team: 'RED' | 'BLUE'; className?: string }) {
  return (
    <Icon
      sprite={CANNON}
      className={className}
      colours={{
        k: P.ink,
        G: P.metalLight,
        g: P.metal,
        d: P.metalDark,
        b: P.barrel,
        t: team === 'RED' ? 'var(--team-red)' : 'var(--team-blue)',
      }}
    />
  )
}

export function BarrierIcon({ className }: { className?: string }) {
  return (
    <Icon
      sprite={BARRIER}
      className={className}
      colours={{
        k: P.ink,
        L: P.barrierLight,
        E: P.barrierEdge,
        y: P.barrier,
        s: P.barrierStripe,
        D: P.barrierShadow,
      }}
    />
  )
}
