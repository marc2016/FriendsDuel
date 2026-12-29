import { memo, type CSSProperties } from 'react'
import type {
  TowerDefenseBuildingKind,
  TowerDefenseField,
  TowerDefenseMonster,
} from '@/generated/messages'
import { cn } from '@/lib/utils'
import { useLook } from '@/looks/lookContext'
import { monsterColour, shade, TOWER_DEFENSE_PALETTE as P } from '@/looks/towerDefensePalette'
import { gateOf, goalOf, placeName, ROWS } from '@/rounds/towerDefense/paths'
import { SpriteShapes } from '@/rounds/towerDefense/SpriteShapes'
import { BARRIER, CANNON, MONSTER } from '@/rounds/towerDefense/sprites'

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
  /** How many times wider than high a place is; what stands on it keeps its shape. */
  spread?: number
  preview?: BuildPreview
  onPick?: (place: number) => void
  flash?: number
  /** Lets the 3D show draw the field at this place. */
  onStage?: boolean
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
      <SpriteShapes sprite={sprite} colours={colours} />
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

function Floor({ width, tile }: { width: number; tile: number }) {
  const soft = useLook() === 'animated'
  const tiles = []
  for (let row = 0; row < ROWS; row++) {
    for (let column = 0; column < width; column++) {
      tiles.push(
        <rect
          key={`${row}-${column}`}
          x={column * tile}
          y={row * TILE}
          width={tile}
          height={TILE}
          fill={(row + column) % 2 ? P.floor : P.floorAlternate}
        />,
      )
    }
  }
  if (soft) {
    return (
      <g>
        <rect width={width * tile} height={ROWS * TILE} fill={P.floor} />
        {Array.from({ length: width * ROWS }, (_, place) => (
          <rect
            key={place}
            x={(place % width) * tile + 0.5}
            y={Math.floor(place / width) * TILE + 0.5}
            width={tile - 1}
            height={TILE - 1}
            rx={2.5}
            fill={P.floorSeam}
          />
        ))}
      </g>
    )
  }
  return (
    <g>
      {tiles}
      {Array.from({ length: width }, (_, column) => (
        <rect
          key={`v${column}`}
          x={column * tile}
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
          width={width * tile}
          height={1}
          fill={P.floorSeam}
        />
      ))}
    </g>
  )
}

function WayMarks({
  way,
  width,
  tile,
  colour,
}: {
  way: number[]
  width: number
  tile: number
  colour: string
}) {
  const round = useLook() === 'animated' ? 1 : 0
  return (
    <g data-testid="way">
      {way.map((place) => (
        <rect
          key={place}
          x={(place % width) * tile + tile / 2 - 1}
          y={Math.floor(place / width) * TILE + 5}
          width={2}
          height={2}
          rx={round}
          fill={colour}
        />
      ))}
    </g>
  )
}

function Monsters({
  monsters,
  width,
  tile,
  colours,
  monsterHealth,
}: {
  monsters: TowerDefenseMonster[]
  width: number
  tile: number
  colours: Record<string, string>
  monsterHealth: number
}) {
  const round = useLook() === 'animated' ? 1 : 0
  const byPlace = new Map<number, TowerDefenseMonster[]>()
  for (const monster of monsters) {
    byPlace.set(monster.place, [...(byPlace.get(monster.place) ?? []), monster])
  }
  return (
    <g>
      {[...byPlace.entries()].map(([place, here]) => {
        const front = here[0]
        const x = (place % width) * tile + (tile - TILE) / 2 + 1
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
                <rect x={x + 1} y={y - 2} width={8} height={2} rx={round} fill={P.ink} />
                <rect
                  x={x + 1}
                  y={y - 2}
                  width={Math.max(1, Math.round(8 * health))}
                  height={2}
                  rx={round}
                  fill={health > 0.4 ? P.healthGood : P.healthLow}
                />
              </g>
            )}
            {here.length > 1 && (
              <g>
                <rect x={x + 6} y={y + 6} width={6} height={6} rx={round * 3} fill={P.ink} />
                <text
                  x={x + 9}
                  y={y + 11}
                  fontSize={6}
                  textAnchor="middle"
                  fill={P.gold}
                  fontFamily={round ? 'var(--font-display)' : 'monospace'}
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
  tile,
  team,
  opacity,
}: {
  kind: TowerDefenseBuildingKind
  place: number
  width: number
  tile: number
  team: TowerDefenseField['team']
  opacity?: number
}) {
  return (
    <Sprite
      sprite={kind === 'CANNON' ? CANNON : BARRIER}
      x={(place % width) * tile + (tile - TILE) / 2}
      y={Math.floor(place / width) * TILE}
      colours={kind === 'CANNON' ? cannonColours(team) : BARRIER_COLOURS}
      opacity={opacity}
    />
  )
}

function PreviewMark({
  preview,
  width,
  tile,
  team,
}: {
  preview: BuildPreview
  width: number
  tile: number
  team: TowerDefenseField['team']
}) {
  const left = (preview.place % width) * tile
  const x = left + (tile - TILE) / 2
  const y = Math.floor(preview.place / width) * TILE
  const colour = preview.way ? P.gold : P.blocked
  const soft = useLook() === 'animated'
  return (
    <g data-testid="preview" data-open={preview.way !== null}>
      <Building
        kind={preview.kind}
        place={preview.place}
        width={width}
        tile={tile}
        team={team}
        opacity={0.6}
      />
      <rect
        x={left + 0.5}
        y={y + 0.5}
        width={tile - 1}
        height={TILE - 1}
        rx={soft ? 2.5 : 0}
        fill="none"
        stroke={colour}
        strokeWidth={1}
      />
      {!preview.way && soft && (
        <path
          d={`M${x + 3} ${y + 3}l6 6m0-6l-6 6`}
          stroke={colour}
          strokeWidth={1.5}
          strokeLinecap="round"
        />
      )}
      {!preview.way &&
        !soft &&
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
  spread = 1,
  preview,
  onPick,
  flash,
  onStage = false,
  className,
  style,
}: FieldGridProps) {
  const soft = useLook() === 'animated'
  const { width } = field
  const tile = TILE * spread
  const gate = gateOf(width)
  const goal = goalOf(width)
  return (
    <div
      className={cn('relative', className)}
      style={style}
      data-testid={`field-${field.id}`}
      data-size={size}
      data-stage-spot={onStage ? `field-${field.id}` : undefined}
    >
      <svg
        viewBox={`0 0 ${width * tile} ${ROWS * TILE}`}
        shapeRendering={soft ? undefined : 'crispEdges'}
        role="img"
        aria-label={describe(field)}
        className="block h-full w-full"
      >
        <Floor width={width} tile={tile} />
        <rect
          x={gate * tile + 1}
          y={0}
          width={tile - 2}
          height={4}
          rx={soft ? 2 : 0}
          fill={P.ink}
        />
        <rect
          x={gate * tile + 3}
          y={1}
          width={tile - 6}
          height={2}
          rx={soft ? 1 : 0}
          fill={P.gold}
        />
        {Array.from({ length: Math.round(tile / 2) }, (_, step) => (
          <rect
            key={step}
            x={(goal % width) * tile + step * 2}
            y={ROWS * TILE - 2}
            width={1}
            height={2}
            fill={step % 2 ? P.gold : P.ink}
          />
        ))}
        {preview ? (
          <>
            <WayMarks
              way={field.path}
              width={width}
              tile={tile}
              colour={shade(P.floorSpeck, 0.3)}
            />
            {preview.way && (
              <WayMarks way={preview.way} width={width} tile={tile} colour={P.gold} />
            )}
          </>
        ) : (
          <WayMarks way={field.path} width={width} tile={tile} colour={P.gold} />
        )}
        {field.buildings.map((building) => (
          <Building
            key={building.place}
            kind={building.kind}
            place={building.place}
            width={width}
            tile={tile}
            team={field.team}
          />
        ))}
        {preview && <PreviewMark preview={preview} width={width} tile={tile} team={field.team} />}
        <Monsters
          monsters={field.monsters}
          width={width}
          tile={tile}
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
