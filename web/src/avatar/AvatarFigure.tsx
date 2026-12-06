import { useId } from 'react'
import type { Avatar, AvatarBuild, AvatarExtra, Team } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { BODY_BOTTOM, BODY_TOP, OUTLINE, outlineTimes } from './figureLines'
import { HairBehind, HairInFront } from './HairDrawing'
import { FIXED_COLOURS, HAIR_COLOURS, SKINS, TOP_COLOURS } from './parts'
import { TopDetails } from './TopDrawing'

const SCARF_COLOURS: Record<Team, string> = { RED: 'var(--team-red)', BLUE: 'var(--team-blue)' }
const BODY_WIDTHS: Record<AvatarBuild, number> = { SLIM: 36, MEDIUM: 45, STURDY: 54, ROUND: 63 }

function beanOf(width: number) {
  const left = 50 - width / 2
  const right = 50 + width / 2
  return `M${left + 4} ${BODY_BOTTOM} Q${left - 2} ${BODY_TOP + 28} ${left + 6} ${BODY_TOP + 6} Q50 ${BODY_TOP - 6} ${right - 6} ${BODY_TOP + 6} Q${right + 2} ${BODY_TOP + 28} ${right - 4} ${BODY_BOTTOM} Z`
}

export type AvatarMood = 'idle' | 'happy' | 'shocked' | 'sad'
export type AvatarMotion = 'idle' | 'jump' | 'none'

const MOTIONS: Record<AvatarMotion, string> = {
  idle: 'motion-safe:animate-avatar-bob',
  jump: 'motion-safe:animate-avatar-jump',
  none: '',
}

type AvatarFigureProps = {
  avatar: Avatar
  team?: Team
  mood?: AvatarMood
  name: string
  motion?: AvatarMotion
}

export function AvatarFigure({
  avatar,
  team,
  mood = 'idle',
  name,
  motion = 'none',
}: AvatarFigureProps) {
  const bodyInside = useId()
  const width = BODY_WIDTHS[avatar.build]
  // A colour this web does not know, say from a newer server, leaves its shape without a fill
  // attribute, so it shows in the SVG default black instead of breaking the page; the id itself is
  // never written into the drawing.
  const topColour = TOP_COLOURS[avatar.topColour]?.hex
  const skin = SKINS[avatar.skin]?.hex
  const hairColour = HAIR_COLOURS[avatar.hairColour]?.hex
  const capColour = avatar.topColour === 'WHITE' ? TOP_COLOURS.ROSE.hex : topColour
  return (
    <svg
      role="img"
      aria-label={name}
      data-mood={mood}
      viewBox="0 -10 100 142"
      style={{ filter: 'var(--figure-light)' }}
    >
      <g data-testid="avatar-motion" className={cn('avatar-motion', MOTIONS[motion])}>
        <ellipse
          data-testid="avatar-shadow"
          cx="50"
          cy="128"
          rx={width / 2 + 4}
          ry="4"
          fill="var(--figure-shadow)"
        />
        {([-1, 1] as const).map((side) => (
          <ellipse
            key={side}
            data-testid="avatar-foot"
            cx={50 + (side * width) / 4}
            cy="125"
            rx="8"
            ry="5"
            fill="var(--figure-outline)"
          />
        ))}
        {([-1, 1] as const).map((side) => (
          <Arm
            key={side}
            side={side}
            bodyWidth={width}
            raised={mood === 'happy'}
            sleeve={topColour}
            hand={skin}
          />
        ))}
        <clipPath id={bodyInside}>
          <path d={beanOf(width)} />
        </clipPath>
        <path data-testid="avatar-body" d={beanOf(width)} fill={topColour} />
        <g data-testid="avatar-top" clipPath={`url(#${bodyInside})`}>
          <TopDetails key={avatar.top} top={avatar.top} bodyWidth={width} skin={skin} />
        </g>
        <path d={beanOf(width)} fill="none" {...OUTLINE} />
        <HairBehind key={`behind-${avatar.hair}`} hair={avatar.hair} colour={hairColour} />
        <circle data-testid="avatar-head" cx="50" cy="40" r="22" fill={skin} {...OUTLINE} />
        <Face mood={mood} />
        <Extras extras={avatar.extras} beardColour={hairColour} />
        <HairInFront
          key={`front-${avatar.hair}`}
          hair={avatar.hair}
          colour={hairColour}
          capColour={capColour}
        />
        <Scarf colour={team ? SCARF_COLOURS[team] : 'var(--gold)'} />
      </g>
    </svg>
  )
}

type ArmProps = { side: -1 | 1; bodyWidth: number; raised: boolean; sleeve: string; hand: string }

function Arm({ side, bodyWidth, raised, sleeve, hand }: ArmProps) {
  const shoulder = 50 + side * (bodyWidth / 2 - 2)
  const arm = raised
    ? { x: shoulder + side * 6, y: BODY_TOP + 2, ry: 14, tilt: side * -25 }
    : { x: shoulder + side * 3, y: BODY_TOP + 30, ry: 15, tilt: side * 12 }
  const handAt = raised
    ? { x: shoulder + side * 11, y: BODY_TOP - 10 }
    : { x: shoulder + side * 6, y: BODY_TOP + 45 }
  return (
    <g>
      <ellipse
        data-testid="avatar-arm"
        cx={arm.x}
        cy={arm.y}
        rx="6"
        ry={arm.ry}
        transform={`rotate(${arm.tilt} ${arm.x} ${arm.y})`}
        fill={sleeve}
        {...OUTLINE}
      />
      <circle cx={handAt.x} cy={handAt.y} r="5" fill={hand} {...OUTLINE} />
    </g>
  )
}

const FRECKLES = [36, 39, 61, 64]

function Extras({ extras, beardColour }: { extras: AvatarExtra[]; beardColour: string }) {
  return (
    <>
      {extras.includes('GLASSES') && (
        <g data-testid="avatar-extra-GLASSES">
          <circle cx="42" cy="39" r="6.5" fill={FIXED_COLOURS.glassLens} {...OUTLINE} />
          <circle cx="58" cy="39" r="6.5" fill={FIXED_COLOURS.glassLens} {...OUTLINE} />
          <line x1="48.5" y1="39" x2="51.5" y2="39" {...OUTLINE} />
        </g>
      )}
      {extras.includes('SUNGLASSES') && (
        <path
          data-testid="avatar-extra-SUNGLASSES"
          d="M34 35 H66 V40 Q66 46 59 46 Q52 46 52 40 H48 Q48 46 41 46 Q34 46 34 40Z"
          fill={FIXED_COLOURS.sunglasses}
          {...OUTLINE}
        />
      )}
      {extras.includes('BEARD') && (
        <path
          data-testid="avatar-extra-BEARD"
          d="M30 44 Q34 66 50 66 Q66 66 70 44 Q62 54 50 54 Q38 54 30 44Z"
          fill={beardColour}
          {...OUTLINE}
        />
      )}
      {extras.includes('FRECKLES') && (
        <g data-testid="avatar-extra-FRECKLES">
          {FRECKLES.map((x, place) => (
            <circle
              key={x}
              cx={x}
              cy={46 + (place % 2) * 2}
              r="1.2"
              fill={FIXED_COLOURS.freckles}
            />
          ))}
        </g>
      )}
    </>
  )
}

const LINE = { ...OUTLINE, strokeLinecap: 'round' } as const

function Face({ mood }: { mood: AvatarMood }) {
  const eyeY = mood === 'shocked' ? 37 : 39
  const eyeSize = mood === 'shocked' ? 3.6 : 2.8
  return (
    <g data-testid="avatar-face">
      {mood === 'happy' ? (
        <>
          <circle cx="35" cy="47" r="3.5" fill={FIXED_COLOURS.blush} opacity=".6" />
          <circle cx="65" cy="47" r="3.5" fill={FIXED_COLOURS.blush} opacity=".6" />
          <path
            d="M38 40 Q42 35 46 40 M54 40 Q58 35 62 40"
            fill="none"
            {...LINE}
            {...outlineTimes(1.12)}
          />
          <path d="M41 47 Q50 60 59 47Z" fill="var(--figure-outline)" />
          <path d="M45 53 Q50 57 55 53" fill={FIXED_COLOURS.blush} />
        </>
      ) : (
        <>
          <circle cx="42" cy={eyeY} r={eyeSize} fill="var(--figure-outline)" />
          <circle cx="58" cy={eyeY} r={eyeSize} fill="var(--figure-outline)" />
        </>
      )}
      {mood === 'idle' && <path d="M44 50 Q50 54 56 50" fill="none" {...LINE} />}
      {mood === 'shocked' && (
        <>
          <path d="M36 30 L46 28 M54 28 L64 30" {...LINE} />
          <ellipse cx="50" cy="52" rx="4.5" ry="6" fill="var(--figure-outline)" />
        </>
      )}
      {mood === 'sad' && (
        <>
          <path d="M37 31 L46 34 M54 34 L63 31" {...LINE} />
          <path d="M44 54 Q50 48 56 54" fill="none" {...LINE} />
        </>
      )}
    </g>
  )
}

function Scarf({ colour }: { colour: string }) {
  return (
    <g>
      <path
        data-testid="avatar-scarf"
        d={`M36 ${BODY_TOP + 2} Q50 ${BODY_TOP + 12} 64 ${BODY_TOP + 2} L64 ${BODY_TOP + 8} Q50 ${BODY_TOP + 18} 36 ${BODY_TOP + 8} Z`}
        fill={colour}
        {...OUTLINE}
      />
      <rect
        data-testid="avatar-scarf"
        x="55"
        y={BODY_TOP + 8}
        width="7"
        height="16"
        rx="2"
        fill={colour}
        {...OUTLINE}
      />
    </g>
  )
}
