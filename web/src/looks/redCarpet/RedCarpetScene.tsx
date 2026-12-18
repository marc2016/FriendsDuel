// The red carpet intro belongs to the look Pixel: only this scene knows its colours.
import { useMemo, type ReactNode } from 'react'
import type { AvatarMood } from '@/avatar/AvatarFigure'
import { GRID_HEIGHT, GRID_WIDTH } from '@/avatar/pixel/grid'
import { pixelFigure } from '@/avatar/pixel/pixelFigure'
import type { Arrival, IntroMoment } from './introTimeline'
import { CREST_COLOURS, CREST_ROWS } from './crest'
import { INTRO_CLOSING_MILLIS } from './introTimeline'

// The scene is a picture of 400 × 225 pixels, scaled up without smoothing: the night street in
// front of the show building, its red carpet between velvet ropes and the photographers behind
// them. Every position follows from the time alone, so every screen shows the same frame.
export const SCENE_WIDTH = 400
export const SCENE_HEIGHT = 225

const FONT = "'Press Start 2P', monospace"
const CARPET_FLOOR = 178
const CARPET_START = 96
const DOOR_X = 330
const LIMO_STOP = 10
const FIGURE_OUT_X = 98

// Within one arrival of four seconds.
const DRIVE_IN = [0, 1_100] as const
const STEP_OUT = [1_100, 1_500] as const
const DRIVE_OFF = [1_700, 2_700] as const
const WALK = [1_500, 3_400] as const
const GO_IN = [3_400, 3_900] as const
const NAME_TAG = [1_300, 3_500] as const
const WAVE = [2_500, 3_000] as const
const FLASH_MILLIS = 140
const ARRIVAL_FLASHES = [1_750, 2_000, 2_300, 2_550, 2_800, 3_050, 3_300]
const OPENING_FLASHES: [number, number][] = [
  [900, 1],
  [1_300, 3],
  [1_700, 0],
  [2_000, 2],
  [2_400, 1],
]

const PHOTOGRAPHERS = [
  { x: 140, coat: '#3f6e8c', hair: '#2b1a12', hat: false },
  { x: 186, coat: '#7c4f9e', hair: '#d9a441', hat: true },
  { x: 232, coat: '#4f7d4a', hair: '#1b1b1b', hat: false },
  { x: 290, coat: '#9e5b3a', hair: '#6b3a1f', hat: true },
]

type SceneProps = {
  moment: IntroMoment
  elapsed: number
  arrivals: Arrival[]
  flashesLightTheScreen: boolean
}

export function RedCarpetScene({ moment, elapsed, arrivals, flashesLightTheScreen }: SceneProps) {
  const arrival = moment.part === 'arrival' ? arrivals[moment.index] : undefined
  const t = moment.at
  const flash = activeFlash(moment, arrival ? figureX(t) : undefined)

  return (
    <svg
      data-testid="red-carpet-scene"
      viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
      preserveAspectRatio="xMidYMid meet"
      shapeRendering="crispEdges"
      className="size-full overflow-hidden"
      aria-hidden
    >
      <Sky elapsed={elapsed} />
      <Building elapsed={elapsed} doorGlow={moment.part === 'closing' ? 1 : 0} />
      <Sidewalk />
      {PHOTOGRAPHERS.map((photographer, index) => (
        <Photographer key={photographer.x} {...photographer} flashing={flash?.by === index} />
      ))}
      <Ropes />
      {arrival && <ArrivingStar arrival={arrival} t={t} />}
      <Street />
      {arrival && <Limousine x={limoX(t)} doorOpen={between(t, STEP_OUT[0], DRIVE_OFF[0])} t={t} />}
      {arrival && <LowerThird arrival={arrival} t={t} />}
      {moment.part === 'opening' && <OpeningTitle t={t} />}
      {moment.part === 'closing' && <ClosingTitle t={t} />}
      {flash && flashesLightTheScreen && (
        <rect
          data-testid="screen-flash"
          width={SCENE_WIDTH}
          height={SCENE_HEIGHT}
          fill="#ffffff"
          opacity={0.28 * (1 - flash.since / FLASH_MILLIS)}
        />
      )}
      {moment.part === 'closing' && t > INTRO_CLOSING_MILLIS - 600 && (
        <rect
          width={SCENE_WIDTH}
          height={SCENE_HEIGHT}
          fill="#0b0418"
          opacity={stepped(progress(t, INTRO_CLOSING_MILLIS - 600, INTRO_CLOSING_MILLIS), 6)}
        />
      )}
    </svg>
  )
}

// ---- time helpers -------------------------------------------------------------------------------

function progress(t: number, from: number, to: number) {
  return Math.min(1, Math.max(0, (t - from) / (to - from)))
}

function between(t: number, from: number, to: number) {
  return t >= from && t < to
}

const easeOut = (p: number) => 1 - (1 - p) ** 3
const easeIn = (p: number) => p ** 3

// Pixel art moves in whole pixels and fades in a few hard steps.
const px = (value: number) => Math.round(value)
const stepped = (p: number, steps: number) => Math.round(p * steps) / steps

function limoX(t: number) {
  if (t < DRIVE_OFF[0]) {
    return px(-170 + (LIMO_STOP + 170) * easeOut(progress(t, ...DRIVE_IN)))
  }
  return px(LIMO_STOP + (SCENE_WIDTH + 20 - LIMO_STOP) * easeIn(progress(t, ...DRIVE_OFF)))
}

function figureX(t: number) {
  return px(FIGURE_OUT_X + (DOOR_X - FIGURE_OUT_X) * progress(t, ...WALK))
}

function activeFlash(moment: IntroMoment, starX: number | undefined) {
  const flashes: [number, number][] =
    moment.part === 'opening'
      ? OPENING_FLASHES
      : moment.part === 'arrival' && starX !== undefined
        ? ARRIVAL_FLASHES.map((at) => [at, nearestPhotographer(figureX(at))])
        : []
  const hit = flashes.find(([at]) => between(moment.at, at, at + FLASH_MILLIS))
  return hit && { by: hit[1], since: moment.at - hit[0] }
}

function nearestPhotographer(x: number) {
  const centre = x + GRID_WIDTH / 2
  let nearest = 0
  PHOTOGRAPHERS.forEach((photographer, index) => {
    if (Math.abs(photographer.x + 5 - centre) < Math.abs(PHOTOGRAPHERS[nearest].x + 5 - centre)) {
      nearest = index
    }
  })
  return nearest
}

// ---- pieces of the scene ------------------------------------------------------------------------

function R({
  x,
  y,
  w,
  h,
  fill,
  opacity,
}: {
  x: number
  y: number
  w: number
  h: number
  fill: string
  opacity?: number
}) {
  return <rect x={x} y={y} width={w} height={h} fill={fill} opacity={opacity} />
}

const STARS = Array.from({ length: 46 }, (_, index) => ({
  x: (index * 97 + 13) % SCENE_WIDTH,
  y: (index * 53 + 7) % 108,
  phase: index % 5,
}))

const CITY = [
  [0, 118, 34],
  [36, 104, 26],
  [64, 126, 30],
  [96, 96, 22],
  [120, 114, 36],
  [158, 100, 28],
  [188, 122, 30],
  [220, 108, 38],
] as const

function Sky({ elapsed }: { elapsed: number }) {
  const twinkle = Math.floor(elapsed / 400)
  return (
    <g>
      <R x={0} y={0} w={SCENE_WIDTH} h={56} fill="#12082a" />
      <R x={0} y={56} w={SCENE_WIDTH} h={46} fill="#1d0d3d" />
      <R x={0} y={102} w={SCENE_WIDTH} h={70} fill="#2b1257" />
      {STARS.map(({ x, y, phase }) => (
        <R
          key={`${x},${y}`}
          x={x}
          y={y}
          w={1}
          h={1}
          fill={(twinkle + phase) % 5 === 0 ? '#3a2a66' : '#e9e4ff'}
        />
      ))}
      <Moon />
      <Searchlight originX={270} elapsed={elapsed} offset={0} />
      <Searchlight originX={392} elapsed={elapsed} offset={Math.PI} />
      {CITY.map(([x, top, width]) => (
        <g key={x}>
          <R x={x} y={top} w={width} h={172 - top} fill="#170a30" />
          {Array.from({ length: Math.floor((168 - top) / 10) }, (_, row) =>
            Array.from({ length: Math.floor(width / 8) }, (_, column) =>
              (row * 3 + column + x) % 4 === 0 ? (
                <R
                  key={`${row},${column}`}
                  x={x + 3 + column * 8}
                  y={top + 5 + row * 10}
                  w={3}
                  h={4}
                  fill="#5b3a8a"
                />
              ) : null,
            ),
          )}
        </g>
      ))}
    </g>
  )
}

function Moon() {
  return (
    <g>
      <R x={44} y={18} w={10} h={14} fill="#f6e7b0" />
      <R x={42} y={20} w={14} h={10} fill="#f6e7b0" />
      <R x={47} y={22} w={3} h={3} fill="#d8c588" />
    </g>
  )
}

function Searchlight({
  originX,
  elapsed,
  offset,
}: {
  originX: number
  elapsed: number
  offset: number
}) {
  const angle = Math.sin(elapsed / 1_600 + offset) * 0.55
  const squares = Array.from({ length: 30 }, (_, step) => {
    const distance = 6 + step * 4
    const size = 3 + Math.floor(step * 0.6)
    return {
      x: px(originX + Math.sin(angle) * distance - size / 2),
      y: px(BUILDING_TOP - Math.cos(angle) * distance - size / 2),
      size,
    }
  })
  return (
    <g opacity={0.16}>
      {squares.map(({ x, y, size }) => (
        <R key={`${x},${y}`} x={x} y={y} w={size} h={size} fill="#fff8d8" />
      ))}
    </g>
  )
}

const CREST_RUNS = CREST_ROWS.flatMap((row, y) => {
  const runs: { x: number; y: number; width: number; fill: string }[] = []
  ;[...row].forEach((role, x) => {
    const fill = CREST_COLOURS[role]
    const last = runs.at(-1)
    if (!fill) return
    if (last && last.fill === fill && last.x + last.width === x) {
      last.width += 1
    } else {
      runs.push({ x, y, width: 1, fill })
    }
  })
  return runs
})
const CREST_WIDTH = CREST_ROWS[0].length
const BUILDING_TOP = 20

// The crest of FriendsDuel hangs big on the front of the building, above a small marquee.
function Crest({ left, top }: { left: number; top: number }) {
  return (
    <g data-testid="building-crest" transform={`translate(${left} ${top})`}>
      {CREST_RUNS.map(({ x, y, width, fill }) => (
        <rect key={`${x},${y}`} x={x} y={y} width={width} height={1} fill={fill} />
      ))}
    </g>
  )
}

function Building({ elapsed, doorGlow }: { elapsed: number; doorGlow: number }) {
  const chase = Math.floor(elapsed / 160)
  const crestLeft = DOOR_X + 16 - Math.floor(CREST_WIDTH / 2)
  const bulbs: { x: number; y: number }[] = []
  for (let x = crestLeft; x <= crestLeft + CREST_WIDTH - 2; x += 5) {
    bulbs.push({ x, y: 93 }, { x, y: 105 })
  }
  const windows = [266, 282, 298, 386].flatMap((x) =>
    [30, 46, 62, 78, 94].map((y) => ({ x, y, lit: (x + y * 3) % 7 < 4 })),
  )
  return (
    <g>
      <R x={258} y={BUILDING_TOP} w={142} h={170 - BUILDING_TOP} fill="#3a2160" />
      <R x={258} y={BUILDING_TOP} w={142} h={3} fill="#5a3a8a" />
      <R x={258} y={BUILDING_TOP} w={3} h={170 - BUILDING_TOP} fill="#2a1647" />
      {windows.map(({ x, y, lit }) => (
        <R key={`${x},${y}`} x={x} y={y} w={8} h={8} fill={lit ? '#ffcf6b' : '#2a1b47'} />
      ))}
      <Crest left={crestLeft} top={BUILDING_TOP + 3} />
      {/* a small marquee below the crest with its chasing bulbs */}
      <R x={crestLeft - 2} y={93} w={CREST_WIDTH + 2} h={14} fill="#20093a" />
      {bulbs.map(({ x, y }, index) => (
        <R
          key={`${x},${y}`}
          x={x}
          y={y}
          w={2}
          h={2}
          fill={(index + chase) % 3 === 0 ? '#ffd23f' : '#6b4a14'}
        />
      ))}
      <text
        x={crestLeft + CREST_WIDTH / 2 - 1}
        y={103}
        textAnchor="middle"
        fontFamily={FONT}
        fontSize={6}
        fill="#3ff0ff"
      >
        LIVE-SHOW
      </text>
      {/* the entrance, its light spilling onto the carpet */}
      <R x={DOOR_X - 6} y={116} w={44} h={54} fill="#ffd23f" />
      <R x={DOOR_X - 4} y={118} w={40} h={52} fill="#a8741a" />
      <R x={DOOR_X - 2} y={120} w={36} h={50} fill={doorGlow ? '#fff6d8' : '#ffd27a'} />
      <R x={DOOR_X + 4} y={126} w={24} h={44} fill={doorGlow ? '#ffffff' : '#ffe6a8'} />
      <R x={DOOR_X - 8} y={110} w={48} h={4} fill="#ff4fd8" />
    </g>
  )
}

function Sidewalk() {
  return (
    <g>
      <R x={0} y={168} w={SCENE_WIDTH} h={14} fill="#4b4566" />
      <R x={0} y={168} w={SCENE_WIDTH} h={1} fill="#6a6390" />
      <R x={0} y={180} w={SCENE_WIDTH} h={2} fill="#8a83a8" />
      <R x={CARPET_START} y={169} w={DOOR_X + 16 - CARPET_START} h={11} fill="#c8102e" />
      <R x={CARPET_START} y={169} w={DOOR_X + 16 - CARPET_START} h={1} fill="#ff4d5e" />
      <R x={CARPET_START} y={179} w={DOOR_X + 16 - CARPET_START} h={1} fill="#7d0a1d" />
      <R x={DOOR_X - 10} y={169} w={52} h={2} fill="#ffe6a8" opacity={0.5} />
    </g>
  )
}

function Ropes() {
  const posts = [104, 152, 200, 248, 296]
  return (
    <g>
      {posts.slice(0, -1).map((x) => (
        <g key={x}>
          <R x={x + 3} y={158} w={14} h={2} fill="#9b1030" />
          <R x={x + 17} y={160} w={14} h={2} fill="#9b1030" />
          <R x={x + 31} y={158} w={14} h={2} fill="#9b1030" />
        </g>
      ))}
      {posts.map((x) => (
        <g key={x}>
          <R x={x} y={157} w={3} h={12} fill="#ffd23f" />
          <R x={x - 1} y={155} w={5} h={3} fill="#fff1a8" />
          <R x={x - 1} y={167} w={5} h={2} fill="#a8741a" />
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
}: {
  x: number
  coat: string
  hair: string
  hat: boolean
  flashing: boolean
}) {
  return (
    <g data-testid="photographer">
      <R x={x + 2} y={160} w={2} h={8} fill="#1d1a2b" />
      <R x={x + 6} y={160} w={2} h={8} fill="#1d1a2b" />
      <R x={x} y={149} w={10} h={12} fill={coat} />
      <R x={x + 4} y={149} w={2} h={6} fill="#e8e3f4" />
      <R x={x + 2} y={142} w={6} h={7} fill="#e0a57a" />
      <R x={x + 2} y={141} w={6} h={2} fill={hair} />
      {hat && (
        <>
          <R x={x + 1} y={139} w={8} h={3} fill="#2b2b3a" />
          <R x={x} y={141} w={10} h={1} fill="#2b2b3a" />
        </>
      )}
      <R x={x + 3} y={145} w={1} h={1} fill="#1d1a2b" />
      {/* the camera held to the side of the face, its flash on top */}
      <R x={x + 5} y={144} w={7} h={4} fill="#141018" />
      <R x={x + 10} y={145} w={2} h={2} fill="#5c6a8a" />
      <R x={x + 6} y={142} w={3} h={2} fill={flashing ? '#ffffff' : '#8f8aa6'} />
      <R x={x - 1} y={149} w={2} h={4} fill="#e0a57a" />
      <R x={x + 9} y={149} w={2} h={4} fill="#e0a57a" />
      {flashing && (
        <g data-testid="camera-flash">
          <R x={x + 7} y={133} w={1} h={9} fill="#ffffff" />
          <R x={x + 3} y={137} w={9} h={1} fill="#ffffff" />
          <R x={x + 5} y={136} w={5} h={3} fill="#fff8c4" />
          <R x={x + 6} y={135} w={3} h={5} fill="#fff8c4" />
        </g>
      )}
    </g>
  )
}

function ArrivingStar({ arrival, t }: { arrival: Arrival; t: number }) {
  const mood: AvatarMood = between(t, ...WAVE) ? 'happy' : 'idle'
  const layers = useMemo(
    () => pixelFigure(arrival.avatar, mood, arrival.team),
    [arrival.avatar, arrival.team, mood],
  )
  if (t < STEP_OUT[0] || t >= GO_IN[1]) {
    return null
  }
  const x = figureX(t)
  const rising = px(18 * (1 - easeOut(progress(t, ...STEP_OUT))))
  const walking = between(t, ...WALK)
  const bob = walking && Math.floor(t / 150) % 2 === 1 ? -1 : 0
  const y = CARPET_FLOOR - GRID_HEIGHT + rising + bob
  const fading = 1 - stepped(progress(t, ...GO_IN), 4)
  const showsTag = between(t, ...NAME_TAG)
  return (
    <g data-testid="arriving-star" data-nickname={arrival.nickname} opacity={fading}>
      <g transform={`translate(${x} ${y})`}>
        {layers.map(({ testId, runs }, place) => (
          <g key={`${testId}-${place}`}>
            {runs.map(({ x: rx, y: ry, width, height, fill }) => (
              <rect key={`${rx},${ry}`} x={rx} y={ry} width={width} height={height} fill={fill} />
            ))}
          </g>
        ))}
      </g>
      {showsTag && <NameTag name={arrival.nickname} centre={x + GRID_WIDTH / 2} top={y - 14} />}
    </g>
  )
}

function NameTag({ name, centre, top }: { name: string; centre: number; top: number }) {
  const shown = name.toUpperCase().slice(0, 14)
  const width = shown.length * 6 + 8
  const left = px(centre - width / 2)
  return (
    <g data-testid="name-tag">
      <R x={left - 1} y={top - 1} w={width + 2} h={13} fill="#ffd23f" />
      <R x={left} y={top} w={width} h={11} fill="#1a0b2e" />
      <R x={px(centre) - 1} y={top + 12} w={3} h={2} fill="#ffd23f" />
      <text x={centre} y={top + 8.5} textAnchor="middle" fontFamily={FONT} fontSize={6} fill="#fff">
        {shown}
      </text>
    </g>
  )
}

function Street() {
  return (
    <g>
      <R x={0} y={182} w={SCENE_WIDTH} h={43} fill="#24202f" />
      {Array.from({ length: 14 }, (_, index) => (
        <R key={index} x={index * 30 + 6} y={206} w={14} h={2} fill="#e8d27a" />
      ))}
    </g>
  )
}

function Wheel({ x, turning }: { x: number; turning: boolean }) {
  return (
    <g>
      <R x={x + 2} y={176} w={10} h={14} fill="#0b0a0f" />
      <R x={x} y={178} w={14} h={10} fill="#0b0a0f" />
      {turning ? (
        <R x={x + 3} y={182} w={8} h={2} fill="#8f8aa6" />
      ) : (
        <R x={x + 6} y={179} w={2} h={8} fill="#8f8aa6" />
      )}
      <R x={x + 5} y={181} w={4} h={4} fill="#c9c4dd" />
    </g>
  )
}

function Limousine({ x, doorOpen, t }: { x: number; doorOpen: boolean; t: number }) {
  if (x >= SCENE_WIDTH || x <= -160) {
    return null
  }
  const driving = !between(t, DRIVE_IN[1], DRIVE_OFF[0])
  const turning = driving && Math.floor(t / 90) % 2 === 0
  return (
    <g data-testid="limousine" transform={`translate(${x} 0)`}>
      <R x={6} y={189} w={144} h={3} fill="#0b0a12" opacity={0.6} />
      <R x={30} y={150} w={94} h={12} fill="#141018" />
      <R x={32} y={150} w={90} h={1} fill="#4a4460" />
      <R x={0} y={161} w={152} h={19} fill="#141018" />
      <R x={0} y={162} w={152} h={1} fill="#5c5470" />
      <R x={0} y={171} w={152} h={1} fill="#8f8aa6" />
      <R x={34} y={152} w={24} h={8} fill="#3b4a6b" />
      <R x={62} y={152} w={28} h={8} fill="#3b4a6b" />
      <R x={96} y={152} w={18} h={8} fill="#3b4a6b" />
      <R x={118} y={152} w={4} h={8} fill="#3b4a6b" />
      <R x={35} y={153} w={6} h={1} fill="#7d8cb0" />
      <R x={63} y={153} w={6} h={1} fill="#7d8cb0" />
      {doorOpen ? (
        <>
          <R x={95} y={151} w={20} h={28} fill="#5a1a2a" />
          <R x={97} y={164} w={16} h={6} fill="#8a2a40" />
          <R x={115} y={151} w={5} h={28} fill="#2a2433" />
        </>
      ) : (
        <>
          <R x={94} y={151} w={1} h={28} fill="#2a2433" />
          <R x={115} y={151} w={1} h={28} fill="#2a2433" />
          <R x={109} y={165} w={4} h={1} fill="#c9c4dd" />
        </>
      )}
      <R x={148} y={164} w={4} h={3} fill="#ffe9a8" />
      <R x={0} y={164} w={3} h={3} fill="#ff3b4f" />
      <R x={150} y={174} w={4} h={4} fill="#c9c4dd" />
      <R x={-2} y={174} w={4} h={4} fill="#c9c4dd" />
      <R x={140} y={158} w={2} h={3} fill="#ffd23f" />
      <Wheel x={18} turning={turning} />
      <Wheel x={120} turning={turning} />
      {driving && t < DRIVE_IN[1] && (
        <g opacity={0.35}>
          <R x={-10} y={185} w={6} h={2} fill="#8f8aa6" />
          <R x={-18} y={183} w={4} h={2} fill="#8f8aa6" />
        </g>
      )}
    </g>
  )
}

function LowerThird({ arrival, t }: { arrival: Arrival; t: number }) {
  const slide = px(-160 * (1 - easeOut(progress(t, 200, 600))))
  const name = arrival.nickname.toUpperCase().slice(0, 14)
  const width = Math.max(110, name.length * 10 + 20)
  const teamColour = arrival.team === 'RED' ? 'var(--team-red)' : 'var(--team-blue)'
  return (
    <g data-testid="lower-third" transform={`translate(${slide} 0)`}>
      <R x={10} y={10} w={width} h={30} fill="#ffd23f" />
      <R x={11} y={11} w={width - 2} h={28} fill="#1a0b2e" />
      <R x={11} y={11} w={4} h={28} fill={teamColour} />
      <text x={20} y={21} fontFamily={FONT} fontSize={5} fill={teamColour}>
        {`TEAM ${arrival.teamName.toUpperCase()}`}
      </text>
      <text x={20} y={34} fontFamily={FONT} fontSize={9} fill="#ffffff">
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
      fontFamily={FONT}
      fontSize={size}
      fill={fill}
      stroke="#12082a"
      strokeWidth={size / 4}
      paintOrder="stroke"
    >
      {children}
    </text>
  )
}

function OpeningTitle({ t }: { t: number }) {
  return (
    <g data-testid="intro-title">
      {t > 250 && (
        <BigText y={120} size={t < 450 ? 18 : 15} fill="#ffd23f">
          DER ABEND BEGINNT
        </BigText>
      )}
      {t > 1_200 && (
        <BigText y={140} size={7} fill="#3ff0ff">
          DIE GÄSTE TREFFEN EIN …
        </BigText>
      )}
    </g>
  )
}

function ClosingTitle({ t }: { t: number }) {
  return (
    <g data-testid="intro-title">
      {t > 150 && (
        <BigText y={128} size={t < 350 ? 22 : 18} fill="#ff4fd8">
          BÜHNE FREI!
        </BigText>
      )}
    </g>
  )
}
