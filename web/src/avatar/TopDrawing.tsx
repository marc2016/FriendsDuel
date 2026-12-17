import type { AvatarTop } from '@/generated/messages'
import { BODY_BOTTOM, BODY_TOP, OUTLINE, outlineTimes } from './figureLines'
import { FIXED_COLOURS } from './parts'

type TopDetailsProps = { top: AvatarTop; bodyWidth: number; skin: string }

export function TopDetails({ top, bodyWidth, skin }: TopDetailsProps) {
  const left = 50 - bodyWidth / 2
  const right = 50 + bodyWidth / 2
  const y = BODY_TOP
  switch (top) {
    case 'TEE':
      return (
        <path d={`M43 ${y + 2} L50 ${y + 12} L57 ${y + 2}`} fill={skin} {...outlineTimes(0.8)} />
      )
    case 'HOODIE':
      return (
        <>
          <path d={`M38 ${y + 4} Q50 ${y + 18} 62 ${y + 4}`} fill="none" {...OUTLINE} />
          <line x1="46" y1={y + 10} x2="46" y2={y + 22} {...outlineTimes(0.8)} />
          <line x1="54" y1={y + 10} x2="54" y2={y + 22} {...outlineTimes(0.8)} />
          <rect
            x="38"
            y={y + 34}
            width="24"
            height="12"
            rx="4"
            fill="none"
            {...outlineTimes(0.8)}
          />
        </>
      )
    case 'STRIPES':
      return (
        <>
          {stepsBetween(y + 4, BODY_BOTTOM, 9).map((stripe) => (
            <rect
              key={stripe}
              x="0"
              y={stripe}
              width="100"
              height="4"
              fill="var(--figure-outline)"
              opacity=".28"
            />
          ))}
        </>
      )
    case 'DUNGAREES':
      return (
        <>
          {/* Ends with the body: contrast audits would count the clipped rest as lying behind the
              nickname below the figure. */}
          <rect
            x="0"
            y={y + 30}
            width="100"
            height={BODY_BOTTOM - (y + 30)}
            fill={FIXED_COLOURS.dungarees}
          />
          <rect
            x="39"
            y={y + 16}
            width="22"
            height="18"
            fill={FIXED_COLOURS.dungarees}
            {...outlineTimes(0.8)}
          />
          <line
            x1="40"
            y1={y + 16}
            x2={left + 8}
            y2={y + 4}
            stroke={FIXED_COLOURS.dungarees}
            strokeWidth="5"
          />
          <line
            x1="60"
            y1={y + 16}
            x2={right - 8}
            y2={y + 4}
            stroke={FIXED_COLOURS.dungarees}
            strokeWidth="5"
          />
        </>
      )
    case 'JACKET':
      return (
        <>
          <line x1="50" y1={y + 4} x2="50" y2={BODY_BOTTOM} {...OUTLINE} />
          <path
            d={`M42 ${y + 2} L50 ${y + 16} L58 ${y + 2}`}
            fill={FIXED_COLOURS.collar}
            {...outlineTimes(0.8)}
          />
          <circle cx="54" cy={y + 28} r="1.8" fill="var(--figure-outline)" />
          <circle cx="54" cy={y + 40} r="1.8" fill="var(--figure-outline)" />
        </>
      )
    case 'SWEATER':
      return (
        <>
          {stepsBetween(left, right, 5).map((rib) => (
            <line
              key={rib}
              x1={rib}
              y1={BODY_BOTTOM - 8}
              x2={rib}
              y2={BODY_BOTTOM}
              {...outlineTimes(0.6)}
              opacity=".5"
            />
          ))}
        </>
      )
    default:
      return null
  }
}

function stepsBetween(from: number, to: number, step: number) {
  return Array.from({ length: Math.ceil((to - from) / step) }, (_, place) => from + place * step)
}
