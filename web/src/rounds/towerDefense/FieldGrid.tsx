import { memo, type CSSProperties } from 'react'
import type {
  TowerDefenseBuildingKind,
  TowerDefenseField,
  TowerDefenseMonster,
} from '@/generated/messages'
import { cn } from '@/lib/utils'
import { monsterColour, shade, TOWER_DEFENSE_PALETTE as P } from '@/looks/towerDefensePalette'
import { gateOf, goalOf, placeName, ROWS } from '@/rounds/towerDefense/paths'
import { BARRIER, CANNON, MONSTER, runsOf } from '@/rounds/towerDefense/sprites'

const TILE = 12

export type BuildPreview = {
  place: number
  kind: TowerDefenseBuildingKind
  way: number[] | null
}

type FieldGridProps = {
  field: TowerDefenseField
  colours: Record<string, string>
  monsterHealth: number
  size: 'large' | 'small'
  preview?: BuildPreview
  onPick?: (place: number) => void
  flash?: number
  className?: string
  style?: CSSProperties
}

function Sprite({
  sprite,
  x,
  y,
  colours,
  opacity,
}: {
  sprite: string[]
  x: number
  y: number
  colours: Record<string, string>
  opacity?: number
}) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      {runsOf(sprite).map(({ x: left, y: top, width, role }) => (
        <rect
          key={`${left}-${top}`}
          x={left}
          y={top}
          width={width}
          height={1}
          fill={colours[role]}
        />
      ))}
    </g>
  )
}

const BARRIER_COLOURS = {
  k: P.ink,
  L: P.barrierLight,
  E: P.barrierEdge,
  y: P.barrier,
  s: P.barrierStripe,
  D: P.barrierShadow,
}

function cannonColours(team: TowerDefenseField['team']) {
  return {
    k: P.ink,
    G: P.metalLight,
    g: P.metal,
    d: P.metalDark,
    b: P.barrel,
    t: team === 'RED' ? 'var(--team-red)' : 'var(--team-blue)',
  }
}

function monsterColours(name: string, hurt: boolean) {
  const body = monsterColour(name)
  return {
    k: P.ink,
    C: hurt ? shade(body, 0.3) : body,
    L: shade(body, 0.55),
    D: shade(body, -0.4),
    W: P.eye,
    K: P.ink,
  }
}

function Floor({ width }: { width: number }) {
  const tiles = []
  for (let row = 0; row < ROWS; row++) {
    for (let column = 0; column < width; column++) {
      tiles.push(
        <rect
          key={`${row}-${column}`}
          x={column * TILE}
          y={row * TILE}
          width={TILE}
          height={TILE}
          fill={(row + column) % 2 ? P.floor : P.floorAlternate}
        />,
      )
    }
  }
  return (
    <g>
      {tiles}
      {Array.from({ length: width }, (_, column) => (
        <rect
          key={`v${column}`}
          x={column * TILE}
          y={0}
          width={1}
          height={ROWS * TILE}
          fill={P.floorSeam}
        />
      ))}
      {Array.from({ length: ROWS }, (_, row) => (
        <rect
          key={`h${row}`}
          x={0}
          y={row * TILE}
          width={width * TILE}
          height={1}
          fill={P.floorSeam}
        />
      ))}
    </g>
  )
}

function WayMarks({ way, width, colour }: { way: number[]; width: number; colour: string }) {
  return (
    <g data-testid="way">
      {way.map((place) => (
        <rect
          key={place}
          x={(place % width) * TILE + 5}
          y={Math.floor(place / width) * TILE + 5}
          width={2}
          height={2}
          fill={colour}
        />
      ))}
    </g>
  )
}

function Monsters({
  monsters,
  width,
  colours,
  monsterHealth,
}: {
  monsters: TowerDefenseMonster[]
  width: number
  colours: Record<string, string>
  monsterHealth: number
}) {
  const byPlace = new Map<number, TowerDefenseMonster[]>()
  for (const monster of monsters) {
    byPlace.set(monster.place, [...(byPlace.get(monster.place) ?? []), monster])
  }
  return (
    <g>
      {[...byPlace.entries()].map(([place, here]) => {
        const front = here[0]
        const x = (place % width) * TILE + 1
        const y = Math.floor(place / width) * TILE + 1
        const health = Math.min(...here.map((monster) => monster.health)) / monsterHealth
        return (
          <g key={place} data-testid="monster" data-sender={front.sender}>
            <Sprite
              sprite={MONSTER}
              x={x}
              y={y}
              colours={monsterColours(colours[front.sender] ?? 'pink', health < 1)}
            />
            {health < 1 && (
              <g>
                <rect x={x + 1} y={y - 2} width={8} height={2} fill={P.ink} />
                <rect
                  x={x + 1}
                  y={y - 2}
                  width={Math.max(1, Math.round(8 * health))}
                  height={2}
                  fill={health > 0.4 ? P.healthGood : P.healthLow}
                />
              </g>
            )}
            {here.length > 1 && (
              <g>
                <rect x={x + 6} y={y + 6} width={6} height={6} fill={P.ink} />
                <text
                  x={x + 9}
                  y={y + 11}
                  fontSize={6}
                  textAnchor="middle"
                  fill={P.gold}
                  fontFamily="monospace"
                >
                  {here.length}
                </text>
              </g>
            )}
          </g>
        )
      })}
    </g>
  )
}

function Building({
  kind,
  place,
  width,
  team,
  opacity,
}: {
  kind: TowerDefenseBuildingKind
  place: number
  width: number
  team: TowerDefenseField['team']
  opacity?: number
}) {
  return (
    <Sprite
      sprite={kind === 'CANNON' ? CANNON : BARRIER}
      x={(place % width) * TILE}
      y={Math.floor(place / width) * TILE}
      colours={kind === 'CANNON' ? cannonColours(team) : BARRIER_COLOURS}
      opacity={opacity}
    />
  )
}

function PreviewMark({
  preview,
  width,
  team,
}: {
  preview: BuildPreview
  width: number
  team: TowerDefenseField['team']
}) {
  const x = (preview.place % width) * TILE
  const y = Math.floor(preview.place / width) * TILE
  const colour = preview.way ? P.gold : P.blocked
  return (
    <g data-testid="preview" data-open={preview.way !== null}>
      <Building kind={preview.kind} place={preview.place} width={width} team={team} opacity={0.6} />
      <rect x={x} y={y} width={TILE} height={1} fill={colour} />
      <rect x={x} y={y + TILE - 1} width={TILE} height={1} fill={colour} />
      <rect x={x} y={y} width={1} height={TILE} fill={colour} />
      <rect x={x + TILE - 1} y={y} width={1} height={TILE} fill={colour} />
      {!preview.way &&
        Array.from({ length: 8 }, (_, step) => (
          <g key={step}>
            <rect x={x + 2 + step} y={y + 2 + step} width={1} height={1} fill={colour} />
            <rect x={x + 9 - step} y={y + 2 + step} width={1} height={1} fill={colour} />
          </g>
        ))}
    </g>
  )
}

function describe(field: TowerDefenseField) {
  const cannons = field.buildings.filter((building) => building.kind === 'CANNON').length
  const barriers = field.buildings.length - cannons
  return `Feld von ${field.owner}: ${cannons} Kanonen, ${barriers} Barrieren, ${field.monsters.length} Monster`
}

export const FieldGrid = memo(function FieldGrid({
  field,
  colours,
  monsterHealth,
  size,
  preview,
  onPick,
  flash,
  className,
  style,
}: FieldGridProps) {
  const { width } = field
  const gate = gateOf(width)
  const goal = goalOf(width)
  return (
    <div
      className={cn('relative', className)}
      style={style}
      data-testid={`field-${field.id}`}
      data-size={size}
    >
      <svg
        viewBox={`0 0 ${width * TILE} ${ROWS * TILE}`}
        shapeRendering="crispEdges"
        role="img"
        aria-label={describe(field)}
        className="block h-full w-full"
      >
        <Floor width={width} />
        <rect x={gate * TILE + 1} y={0} width={TILE - 2} height={4} fill={P.ink} />
        <rect x={gate * TILE + 3} y={1} width={TILE - 6} height={2} fill={P.gold} />
        {Array.from({ length: TILE / 2 }, (_, step) => (
          <rect
            key={step}
            x={(goal % width) * TILE + step * 2}
            y={ROWS * TILE - 2}
            width={1}
            height={2}
            fill={step % 2 ? P.gold : P.ink}
          />
        ))}
        {preview ? (
          <>
            <WayMarks way={field.path} width={width} colour={shade(P.floorSpeck, 0.3)} />
            {preview.way && <WayMarks way={preview.way} width={width} colour={P.gold} />}
          </>
        ) : (
          <WayMarks way={field.path} width={width} colour={P.gold} />
        )}
        {field.buildings.map((building) => (
          <Building
            key={building.place}
            kind={building.kind}
            place={building.place}
            width={width}
            team={field.team}
          />
        ))}
        {preview && <PreviewMark preview={preview} width={width} team={field.team} />}
        <Monsters
          monsters={field.monsters}
          width={width}
          colours={colours}
          monsterHealth={monsterHealth}
        />
      </svg>
      {flash !== undefined && (
        <span
          key={flash}
          aria-hidden
          data-testid="goal-flash"
          className="pointer-events-none absolute bottom-0 h-[8%] bg-gold opacity-0 motion-safe:animate-strike-flash"
          style={{ left: `${(gate / width) * 100}%`, width: `${100 / width}%` }}
        />
      )}
      {onPick && (
        <div
          className="absolute inset-0 grid"
          style={{
            gridTemplateColumns: `repeat(${width}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${ROWS}, minmax(0, 1fr))`,
          }}
        >
          {Array.from({ length: width * ROWS }, (_, place) => (
            <button
              key={place}
              type="button"
              aria-label={placeName(width, place)}
              aria-pressed={preview?.place === place}
              className="min-h-0 min-w-0 focus-visible:outline-2 focus-visible:outline-gold"
              onClick={() => onPick(place)}
            />
          ))}
        </div>
      )}
    </div>
  )
})
