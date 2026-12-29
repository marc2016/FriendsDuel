// Paints the city of Trickfilm at dusk: round houses with lit windows between a sky that fades from
// deep blue to peach and the water that mirrors them. Whatever moves is a small picture of its own,
// so that the browser only shifts or fades it (trickfilm/skyline.css) and never paints the city again.
import { memo, useId, useMemo, type CSSProperties, type ReactNode } from 'react'
import { CITY_HEIGHT, SHORE, cityOf, type HouseRow } from './softSkyline'

const RED = '#ff5a5f'
const BLUE = '#4fb4ff'
const INK = '#15174a'

const FAR = ['#a868b8', '#9860b4']
const MIDDLE = [
  ['#9c62c4', '#5a3a94'],
  ['#7f62cc', '#46398e'],
  ['#b0609f', '#643682'],
]
const MIDDLE_LIGHTS = ['#ffd48a', '#ffb07a']
const NEAR = [
  ['#5f66d6', '#272a78'],
  ['#7a56c4', '#33256e'],
  ['#3f7cc8', '#1f2f74'],
  ['#9a4fa6', '#3f2268'],
]
const NEAR_LIGHTS = ['#ffd66e', '#ffb65c', '#fff2c4', '#8fe0ff']

// The letters of the signs are bent tubes and no text, 40 wide and 56 high.
const LETTERS: Record<string, string> = {
  D: 'M8 4h8c26 0 26 48 0 48H8z',
  E: 'M33 4H8v48h25M8 28h20',
  I: 'M20 4v48',
  L: 'M9 4v48h24',
  P: 'M8 52V4h12c19 0 19 28 0 28H8',
  S: 'M33 12C28 0 7 1 7 15c0 15 26 10 26 25 0 15-22 16-27 3',
  U: 'M7 4v30c0 24 26 24 26 0V4',
}

type BoxProps = {
  x: number
  y: number
  width: number
  height: number
  className?: string
  children: ReactNode
}

/** A picture at its place in the city, measured in the units of the city. */
function Picture({ x, y, width, height, className = '', children }: BoxProps) {
  const place = { '--x': x, '--y': y, '--width': width, '--height': height } as CSSProperties
  return (
    <svg
      className={`soft-skyline-picture ${className}`}
      style={place}
      viewBox={`0 0 ${width} ${height}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      {children}
    </svg>
  )
}

export const SoftSkyline = memo(function SoftSkyline({ width }: { width: number }) {
  const id = useId().replaceAll(':', '')
  const ref = (name: string) => `url(#${id}-${name})`
  const city = useMemo(() => cityOf(width), [width])
  const { tall } = city
  const whole = { x: 0, y: 0, width, height: CITY_HEIGHT }
  // Upright, the moon hangs below the heading of the page.
  const moon = tall
    ? { x: width * 0.86, y: 185, radius: 34 }
    : { x: width * 0.8, y: 150, radius: 58 }

  return (
    <>
      <Picture {...whole}>
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#141b5c" />
            <stop offset="0.3" stopColor="#33339a" />
            <stop offset="0.55" stopColor="#7a47b4" />
            <stop offset="0.76" stopColor="#dc6a9c" />
            <stop offset="0.92" stopColor="#ffa873" />
            <stop offset="1" stopColor="#ffcf94" />
          </linearGradient>
          <radialGradient id={`${id}-halo`}>
            <stop offset="0" stopColor="#fff0c8" stopOpacity="0.6" />
            <stop offset="0.4" stopColor="#ffd9c0" stopOpacity="0.22" />
            <stop offset="1" stopColor="#ffb9d8" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}-moon`} cx="0.36" cy="0.32" r="0.75">
            <stop offset="0" stopColor="#fffdf2" />
            <stop offset="0.6" stopColor="#ffeec4" />
            <stop offset="1" stopColor="#f3c08e" />
          </radialGradient>
        </defs>
        <rect width={width} height={SHORE + 4} fill={ref('sky')} />
        <circle cx={moon.x} cy={moon.y} r={moon.radius * 3.2} fill={ref('halo')} />
        <circle cx={moon.x} cy={moon.y} r={moon.radius} fill={ref('moon')} />
        <g
          transform={`translate(${moon.x} ${moon.y}) scale(${moon.radius})`}
          fill="#e9bd8c"
          opacity="0.55"
        >
          <circle cx="-0.36" cy="-0.18" r="0.19" />
          <circle cx="0.28" cy="0.36" r="0.24" />
          <circle cx="0.34" cy="-0.42" r="0.1" />
          <circle cx="-0.24" cy="0.5" r="0.1" />
        </g>
      </Picture>

      {[0, 1].map((turn) => (
        <Picture
          key={turn}
          x={0}
          y={0}
          width={width}
          height={420}
          className={`soft-skyline-stars soft-skyline-turn-${turn}`}
        >
          {city.stars
            .filter((_, index) => index % 2 === turn)
            .map(({ x, y, radius }, index) => (
              <circle key={index} cx={x} cy={y} r={radius} fill="#fff6e4" />
            ))}
        </Picture>
      ))}

      <Beam x={width * 0.12} colour="#ff9aa8" className="soft-skyline-beam-left" />
      <Beam x={width * 0.88} colour="#9ad6ff" className="soft-skyline-beam-right" />

      <Cloud x={width * 0.16} y={tall ? 330 : 270} size={tall ? 0.6 : 0.95} turn={0} />
      <Cloud x={width * 0.62} y={tall ? 60 : 80} size={tall ? 0.45 : 0.7} turn={1} />
      <Cloud x={width * 0.74} y={tall ? 350 : 330} size={tall ? 0.6 : 1.05} turn={0} />
      <Cloud x={width * 0.4} y={tall ? 440 : 400} size={tall ? 0.5 : 0.8} turn={1} />

      <Airship y={tall ? 20 : 96} />

      <Picture {...whole}>
        <defs>
          {MIDDLE.map(([light, shade], index) => (
            <HouseLight key={index} id={`${id}-middle-${index}`} light={light} shade={shade} />
          ))}
          {NEAR.map(([light, shade], index) => (
            <HouseLight key={index} id={`${id}-near-${index}`} light={light} shade={shade} />
          ))}
          <linearGradient id={`${id}-haze`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ff9f8a" stopOpacity="0" />
            <stop offset="1" stopColor="#ffb48a" stopOpacity="0.5" />
          </linearGradient>
          <linearGradient id={`${id}-water`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f08c8e" />
            <stop offset="0.35" stopColor="#8a4aa8" />
            <stop offset="1" stopColor="#1f2068" />
          </linearGradient>
          <linearGradient id={`${id}-depth`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1f2068" stopOpacity="0.15" />
            <stop offset="1" stopColor="#171a5a" stopOpacity="0.85" />
          </linearGradient>
          <filter id={`${id}-ripple`} x="0" y="0" width="1" height="1">
            <feGaussianBlur stdDeviation="5 2.5" />
          </filter>
          <clipPath id={`${id}-below`}>
            <rect y={SHORE} width={width} height={CITY_HEIGHT - SHORE} />
          </clipPath>
        </defs>
        <g id={`${id}-city`}>
          <Houses row={city.far} fill={(colour) => FAR[colour]} mast={FAR[1]} />
          <rect y={SHORE - 300} width={width} height={300} fill={ref('haze')} />
          <Houses
            row={city.middle}
            fill={(colour) => ref(`middle-${colour}`)}
            mast={MIDDLE[1][1]}
            lights={MIDDLE_LIGHTS}
            dark="#4b2f80"
          />
          <rect y={SHORE - 240} width={width} height={240} fill={ref('haze')} opacity="0.6" />
          <Houses
            row={city.near}
            fill={(colour) => ref(`near-${colour}`)}
            mast={NEAR[1][1]}
            lights={NEAR_LIGHTS}
            dark="#1f1f62"
          />
        </g>
        <rect y={SHORE} width={width} height={CITY_HEIGHT - SHORE} fill={ref('water')} />
        <g clipPath={ref('below')}>
          <use
            href={`#${id}-city`}
            transform={`translate(0 ${SHORE * 1.6}) scale(1 -0.6)`}
            filter={ref('ripple')}
            opacity="0.75"
          />
          <rect y={SHORE} width={width} height={CITY_HEIGHT - SHORE} fill={ref('depth')} />
        </g>
        <rect y={SHORE - 3} width={width} height="6" rx="3" fill="#ffd9a8" opacity="0.75" />
      </Picture>

      {city.near.restless.map((panes, index) => (
        <Picture
          key={index}
          {...whole}
          className={`soft-skyline-windows soft-skyline-turn-${index}`}
        >
          <path d={panes} fill={NEAR_LIGHTS[index]} />
          {city.near.beacons
            .filter((_, beacon) => beacon % 3 === index)
            .map(({ x, y }) => (
              <g key={x} fill={RED}>
                <circle cx={x} cy={y} r="10" opacity="0.3" />
                <circle cx={x} cy={y} r="4" />
              </g>
            ))}
        </Picture>
      ))}

      {[0, 1].map((turn) => (
        <Waves key={turn} width={width} turn={turn} />
      ))}

      {/* On a phone the page covers the houses at the edges, so signs there would be cut off. */}
      {!tall && (
        <>
          <NeonSign text="SPIEL" x={36} y={360} colour={RED} />
          <NeonSign text="DUEL" x={width - 36 - 84} y={396} colour={BLUE} />
        </>
      )}
    </>
  )
})

/** Light from the left and shade on the right make a flat shape look round. */
function HouseLight({ id, light, shade }: { id: string; light: string; shade: string }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="0.35">
      <stop offset="0" stopColor={light} />
      <stop offset="0.14" stopColor={light} />
      <stop offset="1" stopColor={shade} />
    </linearGradient>
  )
}

type HousesProps = {
  row: HouseRow
  fill: (colour: number) => string
  mast: string
  lights?: string[]
  dark?: string
}

function Houses({ row, fill, mast, lights = [], dark }: HousesProps) {
  return (
    <>
      <path d={row.masts} stroke={mast} strokeWidth="5" strokeLinecap="round" />
      {row.houses.map(({ path, colour }, index) => (
        <path key={index} d={path} fill={fill(colour)} />
      ))}
      <path d={row.dark} fill={dark} opacity="0.7" />
      {row.lit.map((panes, index) => (
        <path key={index} d={panes} fill={lights[index]} />
      ))}
    </>
  )
}

function Beam({ x, colour, className }: { x: number; colour: string; className: string }) {
  const id = useId().replaceAll(':', '')
  return (
    <Picture
      x={x - 80}
      y={-120}
      width={160}
      height={680}
      className={`soft-skyline-beam ${className}`}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={colour} stopOpacity="0" />
          <stop offset="1" stopColor={colour} stopOpacity="0.5" />
        </linearGradient>
      </defs>
      <path d="M72 680L0 0h160L88 680z" fill={`url(#${id})`} opacity="0.5" />
      <path d="M76 680L40 0h80L84 680z" fill={`url(#${id})`} opacity="0.6" />
    </Picture>
  )
}

function Cloud({ x, y, size, turn }: { x: number; y: number; size: number; turn: number }) {
  const id = useId().replaceAll(':', '')
  return (
    <Picture
      x={x - 160 * size}
      y={y - 60 * size}
      width={320 * size}
      height={144 * size}
      className={`soft-skyline-cloud soft-skyline-turn-${turn}`}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e6b8ec" />
          <stop offset="0.6" stopColor="#f59cbc" />
          <stop offset="1" stopColor="#ffb795" />
        </linearGradient>
      </defs>
      {/* One outline, so that the light runs over the whole cloud and not over each ball. */}
      <path
        transform={`scale(${size}) translate(0 16)`}
        d="M40 122a34 34 0 0 1-4-67 46 46 0 0 1 66-26 62 62 0 0 1 112 4 44 44 0 0 1 62 26 32 32 0 0 1 4 63z"
        fill={`url(#${id})`}
        opacity="0.62"
      />
    </Picture>
  )
}

function Airship({ y }: { y: number }) {
  const id = useId().replaceAll(':', '')
  return (
    <Picture x={0} y={y} width={190} height={96} className="soft-skyline-airship">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c3b4ff" />
          <stop offset="0.4" stopColor="#7d6ae0" />
          <stop offset="1" stopColor="#3a2f8c" />
        </linearGradient>
      </defs>
      <path d="M44 34L14 10q-8-4-8 6v20z" fill={RED} />
      <path d="M44 46L14 72q-8 4-8-6V44z" fill={BLUE} />
      <rect x="86" y="68" width="46" height="20" rx="9" fill={INK} />
      <path d="M94 77h6M106 77h6M118 77h6" stroke="#ffd66e" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="108" cy="40" rx="78" ry="34" fill={`url(#${id})`} />
      <ellipse cx="96" cy="20" rx="44" ry="6" fill="#ffffff" opacity="0.4" />
      <g stroke="#ffd66e" strokeWidth="8" {...TUBE}>
        {[...'DUEL'].map((letter, index) => (
          <path
            key={letter}
            d={LETTERS[letter]}
            transform={`translate(${62 + index * 24} 27) scale(0.5)`}
          />
        ))}
      </g>
    </Picture>
  )
}

const TUBE = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const

function Waves({ width, turn }: { width: number; turn: number }) {
  let waves = ''
  for (let wave = turn; wave < width / 26; wave += 2) {
    const down = (wave * 37) % 100
    waves += `M${(wave * 211) % width} ${18 + down * 1.15}h${14 + ((wave * 17) % 40)}`
  }
  return (
    <Picture
      x={0}
      y={SHORE}
      width={width}
      height={CITY_HEIGHT - SHORE}
      className={`soft-skyline-waves soft-skyline-turn-${turn}`}
    >
      <path d={waves} stroke={turn ? '#ffd9a8' : '#ff9fc0'} strokeWidth="4" {...TUBE} />
    </Picture>
  )
}

function NeonSign({ text, x, y, colour }: { text: string; x: number; y: number; colour: string }) {
  const id = useId().replaceAll(':', '')
  const height = text.length * 66 + 26
  const letters = [...text].map((letter, index) => (
    <path key={index} d={LETTERS[letter]} transform={`translate(22 ${20 + index * 66})`} />
  ))
  return (
    <>
      <Picture
        x={x - 60}
        y={y - 60}
        width={204}
        height={height + 120}
        className="soft-skyline-neon"
      >
        <defs>
          <filter id={id} x="-1" y="-1" width="3" height="3">
            <feGaussianBlur stdDeviation="16" />
          </filter>
        </defs>
        <rect
          x="58"
          y="58"
          width="88"
          height={height + 4}
          rx="26"
          stroke={colour}
          strokeWidth="16"
          fill={colour}
          fillOpacity="0.25"
          filter={`url(#${id})`}
        />
      </Picture>
      <Picture x={x} y={y} width={84} height={height}>
        <rect x="2" y="2" width="80" height={height - 4} rx="24" fill={INK} />
        <rect
          x="6"
          y="6"
          width="72"
          height={height - 12}
          rx="20"
          stroke={colour}
          strokeWidth="5"
          fill="none"
        />
        <g stroke={colour} strokeWidth="11" {...TUBE}>
          {letters}
        </g>
        <g stroke="#fff8ec" strokeWidth="5" {...TUBE}>
          {letters}
        </g>
      </Picture>
    </>
  )
}
