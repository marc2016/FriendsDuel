import { useId } from 'react'
import { useLook } from '@/looks/lookContext'
import {
  SPARKLES,
  TROPHY_HEIGHT,
  TROPHY_LEFT,
  TROPHY_TOP,
  TROPHY_WIDTH,
  baseFills,
  pixelTrophy,
  type TrophyFor,
} from './trophy'

/** The trophy inside the drawing of a figure, its rim in the middle at (x, y). */
export function TrophyInHands({ of, x, y }: { of: TrophyFor; x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <TrophyDrawing of={of} />
    </g>
  )
}

/** The trophy on its own, such as on the stage after a tie. */
export function TrophyPicture({ of, className }: { of: TrophyFor; className?: string }) {
  const soft = useLook() === 'animated'
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox={`${TROPHY_LEFT} ${TROPHY_TOP} ${TROPHY_WIDTH} ${TROPHY_HEIGHT}`}
      shapeRendering={soft ? 'geometricPrecision' : 'crispEdges'}
      overflow="visible"
    >
      <TrophyDrawing of={of} />
    </svg>
  )
}

function TrophyDrawing({ of }: { of: TrophyFor }) {
  const soft = useLook() === 'animated'
  const id = useId().replaceAll(':', '')
  return (
    <g data-trophy={of} data-testid="trophy">
      <radialGradient id={`${id}-glow`}>
        <stop offset="0" stopColor="var(--gold)" stopOpacity="0.55" />
        <stop offset="1" stopColor="var(--gold)" stopOpacity="0" />
      </radialGradient>
      <rect x="-13" y="-3" width="26" height="26" fill={`url(#${id}-glow)`} />
      {soft ? (
        <SoftTrophy of={of} id={id} />
      ) : (
        pixelTrophy(of).map(({ x, y, width, height, fill }, place) => (
          <rect key={place} x={x} y={y} width={width} height={height} fill={fill} />
        ))
      )}
      {SPARKLES.map((sparkle, place) => (
        <g key={place} className="trophy-sparkle">
          {sparkle.map(({ x, y, width, height, fill }) => (
            <rect
              key={`${width}`}
              x={x}
              y={y}
              width={width}
              height={height}
              rx={soft ? 0.5 : undefined}
              fill={fill}
            />
          ))}
        </g>
      ))}
    </g>
  )
}

const CUP =
  'M-8 0H8Q8 1.8 7 2C7 7 5 10.4 1.6 11.2V12.6Q4 13 4 15H-4Q-4 13 -1.6 12.6V11.2C-5 10.4 -7 7 -7 2Q-8 1.8 -8 0Z'
const STAR = Array.from({ length: 10 }, (_, corner) => {
  const radius = corner % 2 === 0 ? 3.4 : 1.6
  const angle = (Math.PI / 5) * corner - Math.PI / 2
  return `${(radius * Math.cos(angle)).toFixed(2)},${(5.8 + radius * Math.sin(angle)).toFixed(2)}`
}).join(' ')

// In Trickfilm the same trophy is one plump golden body, lit from the top left.
function SoftTrophy({ of, id }: { of: TrophyFor; id: string }) {
  const [left, right] = baseFills(of)
  return (
    <>
      <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="0.35">
        <stop offset="0" stopColor="#ffe9a3" />
        <stop offset="0.35" stopColor="#ffc94a" />
        <stop offset="1" stopColor="#c47a1c" />
      </linearGradient>
      <linearGradient id={`${id}-base`}>
        <stop offset="0.5" stopColor={left} />
        <stop offset="0.5" stopColor={right} />
      </linearGradient>
      <path
        d="M-6.6 3C-11 2 -11 8.5 -5.6 8.6M6.6 3C11 2 11 8.5 5.6 8.6"
        fill="none"
        stroke={`url(#${id}-gold)`}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path d={CUP} fill={`url(#${id}-gold)`} />
      <rect x="-8.4" y="-0.8" width="16.8" height="2" rx="1" fill="#ffe08a" />
      <path
        d="M-5.4 3C-5.2 5.6 -4.6 7.4 -3.6 8.6"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.7"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      <polygon
        points={STAR}
        fill="#ffffff"
        stroke="#ffffff"
        strokeWidth="0.6"
        strokeLinejoin="round"
      />
      <rect x="-6.4" y="14.6" width="12.8" height="3.8" rx="1.3" fill={`url(#${id}-base)`} />
      <rect x="-5.4" y="15.1" width="10.8" height="0.8" rx="0.4" fill="#ffffff" opacity="0.4" />
    </>
  )
}
