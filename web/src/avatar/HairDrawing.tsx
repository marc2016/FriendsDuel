import type { AvatarHair } from '@/generated/messages'
import { OUTLINE } from './figureLines'
import { FIXED_COLOURS } from './parts'

export function HairBehind({ hair, colour }: { hair: AvatarHair; colour: string }) {
  switch (hair) {
    case 'LONG':
      return (
        <path
          data-testid="avatar-hair"
          d="M26 40 Q24 14 50 14 Q76 14 74 40 L76 78 Q64 70 62 54 L38 54 Q36 70 24 78Z"
          fill={colour}
          {...OUTLINE}
        />
      )
    case 'AFRO':
      return <circle data-testid="avatar-hair" cx="50" cy="34" r="31" fill={colour} {...OUTLINE} />
    default:
      return null
  }
}

const CURLS = [
  [32, 26],
  [40, 19],
  [50, 16],
  [60, 19],
  [68, 26],
  [29, 35],
  [71, 35],
]

type HairInFrontProps = { hair: AvatarHair; colour: string; capColour: string }

export function HairInFront({ hair, colour, capColour }: HairInFrontProps) {
  switch (hair) {
    case 'SHORT':
      return (
        <path
          data-testid="avatar-hair"
          d="M28 40 Q28 14 50 14 Q72 14 72 40 Q66 26 50 26 Q38 26 28 40Z"
          fill={colour}
          {...OUTLINE}
        />
      )
    case 'CURLY':
      return (
        <g data-testid="avatar-hair">
          {CURLS.map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="8" fill={colour} {...OUTLINE} />
          ))}
        </g>
      )
    case 'LONG':
      return (
        <path
          data-testid="avatar-hair"
          d="M28 38 Q30 16 50 16 Q70 16 72 38 Q60 24 44 30 Q36 33 28 38Z"
          fill={colour}
          {...OUTLINE}
        />
      )
    case 'BUN':
      return (
        <g data-testid="avatar-hair">
          <circle cx="50" cy="12" r="9" fill={colour} {...OUTLINE} />
          <path
            d="M28 40 Q28 16 50 16 Q72 16 72 40 Q60 26 50 26 Q40 26 28 40Z"
            fill={colour}
            {...OUTLINE}
          />
        </g>
      )
    case 'MOHAWK':
      return (
        <path
          data-testid="avatar-hair"
          d="M44 20 L46 4 L50 14 L53 2 L56 14 L60 6 L57 22 Z"
          fill={colour}
          {...OUTLINE}
        />
      )
    case 'CAP':
      return (
        <g data-testid="avatar-hair">
          <path d="M28 36 Q28 14 50 14 Q72 14 72 36Z" fill={capColour} {...OUTLINE} />
          <path d="M50 36 L84 36 Q84 42 72 42 L50 42Z" fill={capColour} {...OUTLINE} />
        </g>
      )
    case 'BEANIE':
      return (
        <g data-testid="avatar-hair">
          <path d="M27 36 Q27 10 50 10 Q73 10 73 36Z" fill={FIXED_COLOURS.beanie} {...OUTLINE} />
          <rect
            x="25"
            y="31"
            width="50"
            height="9"
            rx="4"
            fill={FIXED_COLOURS.beanieBrim}
            {...OUTLINE}
          />
          <circle cx="50" cy="9" r="6" fill={FIXED_COLOURS.pompom} {...OUTLINE} />
        </g>
      )
    case 'TOP_HAT':
      return (
        <g data-testid="avatar-hair">
          <rect x="34" y="-6" width="32" height="26" fill={FIXED_COLOURS.topHat} {...OUTLINE} />
          <rect
            x="26"
            y="18"
            width="48"
            height="6"
            rx="3"
            fill={FIXED_COLOURS.topHat}
            {...OUTLINE}
          />
          <rect x="34" y="12" width="32" height="5" fill={FIXED_COLOURS.hatBand} />
        </g>
      )
    case 'CROWN':
      return (
        <g data-testid="avatar-hair">
          <path
            d="M32 22 L34 6 L42 15 L50 3 L58 15 L66 6 L68 22Z"
            fill={FIXED_COLOURS.crown}
            {...OUTLINE}
          />
          <circle cx="50" cy="15" r="2.5" fill={FIXED_COLOURS.jewel} />
        </g>
      )
    case 'HEADPHONES':
      return (
        <g data-testid="avatar-hair">
          <path
            d="M27 40 Q27 12 50 12 Q73 12 73 40"
            fill="none"
            stroke="var(--ink)"
            strokeWidth="5"
          />
          <rect
            x="21"
            y="34"
            width="10"
            height="16"
            rx="4"
            fill={FIXED_COLOURS.headphones}
            {...OUTLINE}
          />
          <rect
            x="69"
            y="34"
            width="10"
            height="16"
            rx="4"
            fill={FIXED_COLOURS.headphones}
            {...OUTLINE}
          />
        </g>
      )
    default:
      return null
  }
}
