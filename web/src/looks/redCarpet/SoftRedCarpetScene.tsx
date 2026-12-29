// The red carpet intro in Trickfilm: the same choreography as Pixel, drawn like a 3D animated film.
// Only this scene knows its colours.
import { useId, useMemo, type ReactNode } from 'react'
import type { AvatarMood } from '@/avatar/AvatarFigure'
import { GRID_HEIGHT, GRID_WIDTH } from '@/avatar/pixel/grid'
import { pixelFigure } from '@/avatar/pixel/pixelFigure'
import { SoftFigureFilters, SoftLayers } from '@/avatar/SoftFigure'
import { SoftCrest } from '@/components/crest/SoftCrest'
import {
  BUILDING_TOP,
  CARPET_FLOOR,
  CARPET_START,
  DOOR_X,
  DRIVE_IN,
  FLASH_MILLIS,
  GO_IN,
  NAME_TAG,
  PHOTOGRAPHER_XS,
  SCENE_HEIGHT,
  SCENE_WIDTH,
  STEP_OUT,
  WALK,
  WAVE,
  activeFlash,
  between,
  easeOut,
  limousineDoorOpen,
  limousineDriving,
  limousineX,
  progress,
  starRising,
  starX,
} from './choreography'
import type { Arrival, IntroMoment } from './introTimeline'
import { INTRO_CLOSING_MILLIS } from './introTimeline'

// A warm evening in the valley of Trickfilm: the sun has just set behind round hills, the sky glows
// from peach to deep blue, and a plump, friendly show palace waits at the end of a soft red carpet.
// Everything is round and lit from the top left; nothing moves in steps.

export const SOFT_INTRO_BACKGROUND = '#1d2163'

const DISPLAY = "'Trickfilm Display', 'Trickfilm Text', ui-rounded, sans-serif"
const TEXT = "'Trickfilm Text', ui-rounded, sans-serif"

const INK = '#15174a'
const GOLD = '#ffc94a'
const GOLD_DEEP = '#d98a1a'
const CREAM = '#fff8ec'
const CARPET = '#e0344a'
const CARPET_LIGHT = '#ff7a86'
const CARPET_DEEP = '#9b1f33'

const PHOTOGRAPHERS = [
  { x: PHOTOGRAPHER_XS[0], coat: '#4f8fc0', hair: '#5a3524', hat: false },
  { x: PHOTOGRAPHER_XS[1], coat: '#9a6ad6', hair: '#f0b84a', hat: true },
  { x: PHOTOGRAPHER_XS[2], coat: '#5fae6a', hair: '#2b2238', hat: false },
  { x: PHOTOGRAPHER_XS[3], coat: '#e08a4f', hair: '#8a4a26', hat: true },
]

type SceneProps = {
  moment: IntroMoment
  elapsed: number
  arrivals: Arrival[]
  flashesLightTheScreen: boolean
}

export function SoftRedCarpetScene({
  moment,
  elapsed,
  arrivals,
  flashesLightTheScreen,
}: SceneProps) {
  const id = useId().replaceAll(':', '')
  const ref = (name: string) => `url(#${id}-${name})`
  const arrival = moment.part === 'arrival' ? arrivals[moment.index] : undefined
  const t = moment.at
  const flash = activeFlash(moment)

  return (
    <svg
      data-testid="red-carpet-scene"
      data-scene="soft"
      viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
      preserveAspectRatio="xMidYMid meet"
      shapeRendering="geometricPrecision"
      className="size-full overflow-hidden"
      aria-hidden
    >
      <SceneDefs id={id} />
      <g clipPath={ref('frame')}>
        <Sky elapsed={elapsed} paint={ref} />
        <Palace elapsed={elapsed} doorGlow={moment.part === 'closing'} paint={ref} />
        <Sidewalk paint={ref} />
        {PHOTOGRAPHERS.map((photographer, index) => (
          <Photographer
            key={photographer.x}
            {...photographer}
            flashing={flash?.by === index}
            paint={ref}
          />
        ))}
        <Ropes />
        {arrival && <ArrivingStar arrival={arrival} t={t} />}
        <Street />
        {arrival && <Limousine t={t} paint={ref} />}
        {arrival && <LowerThird arrival={arrival} t={t} />}
        {moment.part === 'opening' && <OpeningTitle t={t} />}
        {moment.part === 'closing' && <ClosingTitle t={t} />}
        {flash && flashesLightTheScreen && (
          <rect
            data-testid="screen-flash"
            width={SCENE_WIDTH}
            height={SCENE_HEIGHT}
            fill="#fffbe8"
            opacity={0.28 * (1 - flash.since / FLASH_MILLIS)}
          />
        )}
        {moment.part === 'closing' && t > INTRO_CLOSING_MILLIS - 600 && (
          <rect
            width={SCENE_WIDTH}
            height={SCENE_HEIGHT}
            fill={SOFT_INTRO_BACKGROUND}
            opacity={progress(t, INTRO_CLOSING_MILLIS - 600, INTRO_CLOSING_MILLIS)}
          />
        )}
      </g>
    </svg>
  )
}

type Paint = (name: string) => string

function SceneDefs({ id }: { id: string }) {
  return (
    <defs>
      {/* Searchlights and clouds stay inside the picture, also on a tall phone. */}
      <clipPath id={`${id}-frame`}>
        <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} />
      </clipPath>
      <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1d2163" />
        <stop offset="0.38" stopColor="#4b3f9e" />
        <stop offset="0.62" stopColor="#c0628f" />
        <stop offset="0.78" stopColor="#ff9e7a" />
      </linearGradient>
      <radialGradient id={`${id}-glow`} cx="0.5" cy="1" r="0.6">
        <stop offset="0" stopColor="#ffd59a" stopOpacity="0.9" />
        <stop offset="1" stopColor="#ffd59a" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${id}-beam`} x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#fff6d8" stopOpacity="0.45" />
        <stop offset="1" stopColor="#fff6d8" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${id}-palace`} x1="0" y1="0" x2="0.3" y2="1">
        <stop offset="0" stopColor="#ff8fa0" />
        <stop offset="0.5" stopColor="#e05a78" />
        <stop offset="1" stopColor="#a8355e" />
      </linearGradient>
      <linearGradient id={`${id}-roof`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffe08a" />
        <stop offset="1" stopColor={GOLD_DEEP} />
      </linearGradient>
      <radialGradient id={`${id}-door`} cx="0.5" cy="0.35" r="0.75">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.5" stopColor="#ffe6a8" />
        <stop offset="1" stopColor="#ffb347" />
      </radialGradient>
      <radialGradient id={`${id}-spill`} cx="0.5" cy="0" r="0.8">
        <stop offset="0" stopColor="#fff0c0" stopOpacity="0.7" />
        <stop offset="1" stopColor="#fff0c0" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${id}-carpet`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={CARPET_LIGHT} />
        <stop offset="0.35" stopColor={CARPET} />
        <stop offset="1" stopColor={CARPET_DEEP} />
      </linearGradient>
      <linearGradient id={`${id}-car`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6c6aa8" />
        <stop offset="0.3" stopColor="#2e2b5e" />
        <stop offset="1" stopColor="#14122e" />
      </linearGradient>
      <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#c8e4ff" />
        <stop offset="1" stopColor="#5a7ab8" />
      </linearGradient>
      <radialGradient id={`${id}-headlight`} cx="0" cy="0.5" r="1">
        <stop offset="0" stopColor="#fff6c8" stopOpacity="0.85" />
        <stop offset="1" stopColor="#fff6c8" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-flash`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.4" stopColor="#fffbd0" stopOpacity="0.8" />
        <stop offset="1" stopColor="#fffbd0" stopOpacity="0" />
      </radialGradient>
      <filter id={`${id}-soft`} x="-20%" y="-50%" width="140%" height="200%">
        <feGaussianBlur stdDeviation="2" />
      </filter>
    </defs>
  )
}

// ---- sky and hills -------------------------------------------------------------------------------

const STARS = Array.from({ length: 22 }, (_, index) => ({
  x: (index * 97 + 13) % SCENE_WIDTH,
  y: (index * 53 + 7) % 64,
  phase: index * 0.9,
}))

const CLOUDS = [
  { x: 34, y: 60, size: 1 },
  { x: 170, y: 30, size: 0.8 },
]

function Sky({ elapsed, paint }: { elapsed: number; paint: Paint }) {
  return (
    <g>
      <rect width={SCENE_WIDTH} height={182} fill={paint('sky')} />
      <ellipse cx={150} cy={150} rx={210} ry={70} fill={paint('glow')} />
      {STARS.map(({ x, y, phase }) => (
        <circle
          key={`${x},${y}`}
          cx={x}
          cy={y}
          r={0.9}
          fill={CREAM}
          opacity={0.45 + 0.45 * Math.sin(elapsed / 500 + phase)}
        />
      ))}
      <circle cx={52} cy={26} r={9} fill="#fff2c8" />
      <circle cx={49} cy={23} r={3.5} fill="#ffffff" opacity={0.6} />
      {CLOUDS.map(({ x, y, size }) => (
        <Cloud key={x} x={x + Math.sin(elapsed / 3_000 + x) * 4} y={y} size={size} />
      ))}
      <Searchlight originX={272} elapsed={elapsed} offset={0} paint={paint} />
      <Searchlight originX={388} elapsed={elapsed} offset={Math.PI} paint={paint} />
      <path
        d="M-10 160 Q40 112 110 132 Q170 148 230 124 Q262 112 290 118 L290 182 L-10 182 Z"
        fill="#6a4fb0"
      />
      <path d="M-10 170 Q60 138 140 152 Q200 162 260 146 L260 182 L-10 182 Z" fill="#4a3a96" />
      <path
        d="M-10 160 Q40 112 110 132 Q170 148 230 124"
        fill="none"
        stroke="#9a86e8"
        strokeWidth={2}
        strokeLinecap="round"
        opacity={0.6}
      />
      {[24, 60, 118, 196, 238].map((x, index) => (
        <Tree key={x} x={x} y={154 - (index % 2) * 6} size={0.8 + (index % 3) * 0.15} />
      ))}
    </g>
  )
}

function Cloud({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={0.85}>
      <ellipse cx={0} cy={4} rx={26} ry={8} fill="#ffc4b0" />
      <circle cx={-10} cy={0} r={9} fill="#ffd8c8" />
      <circle cx={4} cy={-4} r={12} fill="#ffe4d6" />
      <circle cx={16} cy={2} r={8} fill="#ffd8c8" />
    </g>
  )
}

function Tree({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <rect x={-1.5} y={4} width={3} height={10} rx={1.5} fill="#5a3a5e" />
      <circle cx={0} cy={0} r={8} fill="#3f8a6a" />
      <circle cx={-3} cy={-3} r={3.5} fill="#6cc08e" opacity={0.8} />
    </g>
  )
}

function Searchlight({
  originX,
  elapsed,
  offset,
  paint,
}: {
  originX: number
  elapsed: number
  offset: number
  paint: Paint
}) {
  const degrees = Math.sin(elapsed / 1_600 + offset) * 0.55 * (180 / Math.PI)
  return (
    <polygon
      points={`${originX - 3},${BUILDING_TOP} ${originX + 3},${BUILDING_TOP} ${originX + 26},${BUILDING_TOP - 130} ${originX - 26},${BUILDING_TOP - 130}`}
      fill={paint('beam')}
      transform={`rotate(${degrees} ${originX} ${BUILDING_TOP})`}
    />
  )
}

// ---- the show palace -----------------------------------------------------------------------------

function Palace({
  elapsed,
  doorGlow,
  paint,
}: {
  elapsed: number
  doorGlow: boolean
  paint: Paint
}) {
  const chase = elapsed / 160
  const centre = DOOR_X + 16
  const bulbs = Array.from({ length: 11 }, (_, index) => centre - 40 + index * 8)
  const windows = [
    [272, 44],
    [272, 74],
    [388, 44],
    [388, 74],
  ]
  return (
    <g>
      <rect x={256} y={BUILDING_TOP + 6} width={150} height={150} rx={18} fill={paint('palace')} />
      <rect
        x={262}
        y={BUILDING_TOP + 10}
        width={60}
        height={6}
        rx={3}
        fill="#ffffff"
        opacity={0.35}
      />
      <path
        d={`M${centre - 50} ${BUILDING_TOP + 10} Q${centre} ${BUILDING_TOP - 22} ${centre + 50} ${BUILDING_TOP + 10} Z`}
        fill={paint('roof')}
      />
      {windows.map(([x, y]) => (
        <g key={`${x},${y}`}>
          <circle cx={x} cy={y} r={7} fill="#ffd27a" />
          <circle cx={x - 2} cy={y - 2} r={2.5} fill="#fff6d8" />
        </g>
      ))}
      <svg x={centre - 34} y={BUILDING_TOP - 6} width={68} height={70} overflow="visible">
        <SoftCrest shape="full" className="size-full" />
      </svg>
      <rect x={centre - 46} y={92} width={92} height={18} rx={9} fill={INK} />
      {bulbs.map((x, index) => (
        <circle
          key={x}
          cx={x}
          cy={101}
          r={1.8}
          fill={GOLD}
          opacity={0.35 + 0.65 * Math.max(0, Math.cos((index - chase) * 2.1))}
        />
      ))}
      <text
        x={centre}
        y={104.5}
        textAnchor="middle"
        fontFamily={DISPLAY}
        fontSize={8}
        fontWeight={700}
        fill="#7ff0ff"
      >
        LIVE-SHOW
      </text>
      {/* the round entrance, its light spilling onto the carpet */}
      <path
        d={`M${DOOR_X - 6} 170 L${DOOR_X - 6} 134 A22 22 0 0 1 ${DOOR_X + 38} 134 L${DOOR_X + 38} 170 Z`}
        fill={GOLD}
      />
      <path
        d={`M${DOOR_X - 2} 170 L${DOOR_X - 2} 135 A18 18 0 0 1 ${DOOR_X + 34} 135 L${DOOR_X + 34} 170 Z`}
        fill={paint('door')}
        opacity={doorGlow ? 1 : 0.85}
      />
      <ellipse cx={centre} cy={174} rx={doorGlow ? 40 : 30} ry={8} fill={paint('spill')} />
    </g>
  )
}

function Sidewalk({ paint }: { paint: Paint }) {
  const length = DOOR_X + 16 - CARPET_START
  return (
    <g>
      <rect x={-10} y={166} width={SCENE_WIDTH + 20} height={18} rx={6} fill="#8a7fc8" />
      <rect x={-10} y={166} width={SCENE_WIDTH + 20} height={3} rx={1.5} fill="#b8aef0" />
      <rect x={CARPET_START} y={168} width={length} height={12} rx={6} fill={paint('carpet')} />
      <rect
        x={CARPET_START + 4}
        y={169.5}
        width={length - 8}
        height={2}
        rx={1}
        fill="#ffffff"
        opacity={0.35}
      />
    </g>
  )
}

function Ropes() {
  const posts = [104, 152, 200, 248, 296]
  return (
    <g>
      {posts.slice(0, -1).map((x) => (
        <path
          key={x}
          d={`M${x + 2} 157 Q${x + 26} 168 ${x + 50} 157`}
          fill="none"
          stroke="#c42a50"
          strokeWidth={2.4}
          strokeLinecap="round"
        />
      ))}
      {posts.map((x) => (
        <g key={x}>
          <rect x={x} y={156} width={4} height={13} rx={2} fill={GOLD_DEEP} />
          <rect x={x + 0.8} y={157} width={1.2} height={10} rx={0.6} fill="#ffe8a0" />
          <circle cx={x + 2} cy={155} r={3} fill={GOLD} />
          <circle cx={x + 1} cy={154} r={1} fill="#ffffff" opacity={0.8} />
          <ellipse cx={x + 2} cy={169} rx={4} ry={1.5} fill={GOLD_DEEP} />
        </g>
      ))}
    </g>
  )
}

function Photographer({
  x,
  coat,
  hair,
  hat,
  flashing,
  paint,
}: {
  x: number
  coat: string
  hair: string
  hat: boolean
  flashing: boolean
  paint: Paint
}) {
  return (
    <g data-testid="photographer">
      <rect x={x + 1.5} y={158} width={3} height={10} rx={1.5} fill="#2e2b5e" />
      <rect x={x + 5.5} y={158} width={3} height={10} rx={1.5} fill="#2e2b5e" />
      <rect x={x - 0.5} y={147} width={11} height={14} rx={5} fill={coat} />
      <circle cx={x + 5} cy={143} r={5} fill="#f2b48a" />
      <path d={`M${x} 142 Q${x + 5} 135 ${x + 10} 142 Q${x + 5} 139 ${x} 142 Z`} fill={hair} />
      {hat && (
        <>
          <ellipse cx={x + 5} cy={139.5} rx={7} ry={1.6} fill="#3a3560" />
          <rect x={x + 1.5} y={135} width={7} height={5} rx={2.5} fill="#3a3560" />
        </>
      )}
      <circle cx={x + 3.3} cy={143} r={0.8} fill={INK} />
      {/* the camera held to the side of the face, its flash on top */}
      <rect x={x + 5} y={142} width={8} height={5.5} rx={1.8} fill="#2b2840" />
      <circle cx={x + 11} cy={144.8} r={1.6} fill="#8fb0e8" />
      <rect
        x={x + 6}
        y={139.5}
        width={4}
        height={2.5}
        rx={1}
        fill={flashing ? '#ffffff' : '#a8a2c8'}
      />
      {flashing && (
        <circle data-testid="camera-flash" cx={x + 8} cy={140} r={9} fill={paint('flash')} />
      )}
    </g>
  )
}

function ArrivingStar({ arrival, t }: { arrival: Arrival; t: number }) {
  const id = useId().replaceAll(':', '')
  const mood: AvatarMood = between(t, ...WAVE) ? 'happy' : 'idle'
  const layers = useMemo(
    () => pixelFigure(arrival.avatar, mood, arrival.team),
    [arrival.avatar, arrival.team, mood],
  )
  if (t < STEP_OUT[0] || t >= GO_IN[1]) {
    return null
  }
  const x = starX(t)
  const walking = between(t, ...WALK)
  const bob = walking ? -Math.abs(Math.sin(t / 150)) * 1.5 : 0
  const y = CARPET_FLOOR - GRID_HEIGHT + starRising(t) + bob
  const fading = 1 - progress(t, ...GO_IN)
  return (
    <g data-testid="arriving-star" data-nickname={arrival.nickname} opacity={fading}>
      <g transform={`translate(${x} ${y})`}>
        <SoftFigureFilters id={id} />
        <SoftLayers layers={layers} id={id} />
      </g>
      {between(t, ...NAME_TAG) && (
        <NameTag name={arrival.nickname} centre={x + GRID_WIDTH / 2} top={y - 15} />
      )}
    </g>
  )
}

function NameTag({ name, centre, top }: { name: string; centre: number; top: number }) {
  const shown = name.slice(0, 14)
  const width = shown.length * 5.6 + 14
  return (
    <g data-testid="name-tag">
      <rect x={centre - width / 2} y={top} width={width} height={12} rx={6} fill={GOLD} />
      <rect
        x={centre - width / 2 + 1.2}
        y={top + 1.2}
        width={width - 2.4}
        height={9.6}
        rx={4.8}
        fill={INK}
      />
      <path
        d={`M${centre - 3} ${top + 11.5} L${centre + 3} ${top + 11.5} L${centre} ${top + 15} Z`}
        fill={GOLD}
      />
      <text
        x={centre}
        y={top + 8.6}
        textAnchor="middle"
        fontFamily={TEXT}
        fontSize={7}
        fontWeight={700}
        fill={CREAM}
      >
        {shown}
      </text>
    </g>
  )
}

function Street() {
  return (
    <g>
      <rect x={-10} y={182} width={SCENE_WIDTH + 20} height={50} fill="#2e2b5e" />
      <rect x={-10} y={182} width={SCENE_WIDTH + 20} height={3} fill="#4a4690" />
      {Array.from({ length: 14 }, (_, index) => (
        <rect
          key={index}
          x={index * 30 + 6}
          y={205}
          width={14}
          height={3}
          rx={1.5}
          fill="#ffd98a"
        />
      ))}
    </g>
  )
}

// ---- the limousine -------------------------------------------------------------------------------

function Wheel({ x, turn }: { x: number; turn: number }) {
  return (
    <g transform={`translate(${x} 182)`}>
      <circle r={9} fill="#1a1830" />
      <circle r={5.5} fill="#c9c4e8" />
      <circle r={2} fill="#8a84b8" />
      <g transform={`rotate(${turn})`}>
        <rect x={-0.8} y={-5} width={1.6} height={10} rx={0.8} fill="#8a84b8" />
        <rect x={-5} y={-0.8} width={10} height={1.6} rx={0.8} fill="#8a84b8" />
      </g>
      <circle cx={-2} cy={-2.5} r={1.4} fill="#ffffff" opacity={0.7} />
    </g>
  )
}

function Limousine({ t, paint }: { t: number; paint: Paint }) {
  const x = limousineX(t)
  if (x >= SCENE_WIDTH || x <= -160) {
    return null
  }
  const doorOpen = limousineDoorOpen(t)
  const driving = limousineDriving(t)
  // The wheels roll as far as the car has come.
  const turn = (x / (2 * Math.PI * 9)) * 360
  return (
    <g data-testid="limousine" transform={`translate(${x} 0)`}>
      <ellipse cx={76} cy={191} rx={80} ry={4} fill={INK} opacity={0.5} filter={paint('soft')} />
      <path
        d="M4 180 Q-2 180 -2 172 Q-2 162 10 161 L30 160 Q36 148 48 148 L112 148 Q124 148 130 160 L144 161 Q156 162 156 172 Q156 180 150 180 Z"
        fill={paint('car')}
      />
      <path
        d="M10 163 L144 163"
        stroke="#ffffff"
        strokeOpacity={0.35}
        strokeWidth={1.5}
        strokeLinecap="round"
      />
      <path d="M2 171 L152 171" stroke="#d8d4f0" strokeWidth={1.6} strokeLinecap="round" />
      <rect x={36} y={151} width={24} height={9} rx={4} fill={paint('glass')} />
      <rect x={64} y={151} width={28} height={9} rx={4} fill={paint('glass')} />
      <rect x={96} y={151} width={24} height={9} rx={4} fill={paint('glass')} />
      <rect x={38} y={152} width={8} height={2} rx={1} fill="#ffffff" opacity={0.7} />
      <rect x={66} y={152} width={8} height={2} rx={1} fill="#ffffff" opacity={0.7} />
      {doorOpen ? (
        <>
          <rect x={95} y={150} width={22} height={28} rx={4} fill="#7a2a4a" />
          <rect x={98} y={163} width={16} height={7} rx={3} fill="#b0406a" />
          <rect x={116} y={150} width={6} height={28} rx={3} fill="#3a3560" />
        </>
      ) : (
        <>
          <path d="M94 150 L94 178 M116 150 L116 178" stroke="#14122e" strokeWidth={1} />
          <rect x={108} y={165} width={5} height={1.6} rx={0.8} fill="#d8d4f0" />
        </>
      )}
      <ellipse cx={154} cy={166} rx={3} ry={2.4} fill="#fff4c0" />
      {driving && <ellipse cx={170} cy={168} rx={22} ry={7} fill={paint('headlight')} />}
      <ellipse cx={0} cy={166} rx={2.4} ry={2} fill="#ff5a6a" />
      <Wheel x={26} turn={turn} />
      <Wheel x={128} turn={turn} />
      {driving && t < DRIVE_IN[1] && (
        <g opacity={0.5}>
          <circle cx={-10} cy={184} r={3} fill="#c8c0f0" />
          <circle cx={-18} cy={181} r={2} fill="#c8c0f0" />
        </g>
      )}
    </g>
  )
}

// ---- texts on the scene --------------------------------------------------------------------------

export function LowerThird({ arrival, t }: { arrival: Arrival; t: number }) {
  const slide = -170 * (1 - easeOut(progress(t, 200, 600)))
  const name = arrival.nickname.slice(0, 14)
  const width = Math.max(110, name.length * 9 + 26)
  const teamColour = arrival.team === 'RED' ? 'var(--team-red)' : 'var(--team-blue)'
  return (
    <g data-testid="lower-third" transform={`translate(${slide} 0)`}>
      <rect x={8} y={9} width={width + 4} height={34} rx={11} fill={GOLD} />
      <rect x={10} y={11} width={width} height={30} rx={9} fill={INK} />
      <rect x={14} y={16} width={4} height={20} rx={2} fill={teamColour} />
      <text x={24} y={22.5} fontFamily={TEXT} fontSize={6} fontWeight={700} fill={teamColour}>
        {`Team ${arrival.teamName}`}
      </text>
      <text x={24} y={35.5} fontFamily={DISPLAY} fontSize={11} fontWeight={700} fill={CREAM}>
        {name}
      </text>
    </g>
  )
}

function BigText({
  children,
  y,
  size,
  fill,
}: {
  children: ReactNode
  y: number
  size: number
  fill: string
}) {
  return (
    <text
      x={SCENE_WIDTH / 2}
      y={y}
      textAnchor="middle"
      fontFamily={DISPLAY}
      fontWeight={700}
      fontSize={size}
      fill={fill}
      stroke={INK}
      strokeWidth={size / 5}
      strokeLinejoin="round"
      paintOrder="stroke"
    >
      {children}
    </text>
  )
}

// A title pops in a little too big and settles, like a toy that lands softly.
function pop(t: number, from: number, size: number) {
  const p = progress(t, from, from + 300)
  return size * (1 + 0.25 * Math.sin(p * Math.PI) * (1 - p))
}

export function OpeningTitle({ t }: { t: number }) {
  return (
    <g data-testid="intro-title">
      {t > 250 && (
        <BigText y={120} size={pop(t, 250, 17)} fill={GOLD}>
          DER ABEND BEGINNT
        </BigText>
      )}
      {t > 1_200 && (
        <BigText y={140} size={8} fill="#9ff0ff">
          DIE GÄSTE TREFFEN EIN …
        </BigText>
      )}
    </g>
  )
}

export function ClosingTitle({ t }: { t: number }) {
  return (
    <g data-testid="intro-title">
      {t > 150 && (
        <BigText y={128} size={pop(t, 150, 21)} fill="#ff8fc8">
          BÜHNE FREI!
        </BigText>
      )}
    </g>
  )
}
