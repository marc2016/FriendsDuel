import { useId } from 'react'
import { linesOf, type CoverForm } from '@/components/coverLines'
import { softIconSource } from '@/components/GameIcon'
import { cn } from '@/lib/utils'

// The covers of Trickfilm: the soft icon of the game in the light of a warm sky, in a round golden
// frame, with the name in the round letters of the look.

const SKIES: [string, string, string][] = [
  ['#3b2a86', '#c65b8e', '#ffb36b'],
  ['#1b3a8a', '#4f93dc', '#ffd59a'],
  ['#14596b', '#3fb59a', '#ffe08a'],
  ['#5a2378', '#a45bd6', '#ffb0c0'],
  ['#8a2f55', '#ee6f62', '#ffd27a'],
  ['#234a9a', '#7a6cf0', '#ffc0a0'],
]

type Layout = {
  width: number
  height: number
  icon: { x: number; y: number; size: number }
  name: { x: number; y: number; width: number; height: number; size: number; twoLines?: boolean }
  mark: boolean
}

const LAYOUTS: Record<CoverForm, Layout> = {
  portrait: {
    width: 600,
    height: 800,
    icon: { x: 300, y: 330, size: 430 },
    name: { x: 44, y: 604, width: 512, height: 150, size: 84 },
    mark: true,
  },
  card: {
    width: 600,
    height: 800,
    icon: { x: 300, y: 270, size: 430 },
    name: { x: 44, y: 516, width: 512, height: 240, size: 104, twoLines: true },
    mark: false,
  },
  wide: {
    width: 1600,
    height: 900,
    icon: { x: 1130, y: 380, size: 640 },
    name: { x: 64, y: 650, width: 1010, height: 180, size: 112 },
    mark: true,
  },
}

// How wide a letter of the display font is on average, measured in its size.
const LETTER_WIDTH = 0.6

function skyOf(roundType: string) {
  const sum = [...roundType].reduce((total, letter) => total + letter.charCodeAt(0), 0)
  return SKIES[sum % SKIES.length]
}

function letteringOf(name: string, { width, height, size, twoLines }: Layout['name']) {
  const fits = (lines: string[]) =>
    Math.min(
      size,
      (width - 60) / (Math.max(...lines.map((line) => line.length)) * LETTER_WIDTH),
      (height - 30) / (lines.length * 1.05),
    )
  const broken = name.includes(' ') ? linesOf(name) : name.split(/(?<=-)/)
  const lines = twoLines && fits(broken) > fits([name]) ? broken : [name]
  return { lines, size: fits(lines) }
}

export function SoftCover({
  roundType,
  name,
  form,
  decorative,
  className,
}: {
  roundType: string
  name: string
  form: CoverForm
  decorative?: boolean
  className?: string
}) {
  const id = useId().replaceAll(':', '')
  const { width, height, icon, name: band, mark } = LAYOUTS[form]
  const [top, middle, bottom] = skyOf(roundType)
  const motif = softIconSource(roundType)
  const { lines, size } = letteringOf(name, band)
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={cn('block h-auto w-full', className)}
      data-cover={form}
      data-round-type={roundType}
      {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': name })}
    >
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="0.6" stopColor={middle} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
        <radialGradient id={`${id}-light`}>
          <stop offset="0" stopColor="#fffbe0" stopOpacity="0.85" />
          <stop offset="0.45" stopColor="#ffe6a0" stopOpacity="0.35" />
          <stop offset="1" stopColor="#ffe6a0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-brass`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff2cf" />
          <stop offset="0.5" stopColor="#ffcf6b" />
          <stop offset="1" stopColor="#c98a35" />
        </linearGradient>
        {/* The rays reach beyond the card. As a pattern they end at its edge, also for the contrast
            audit, which would otherwise find them over the texts around the card. */}
        <pattern id={`${id}-rays`} width={width} height={height} patternUnits="userSpaceOnUse">
          <g transform={`translate(${icon.x} ${icon.y})`} fill="#fffbe0" opacity={0.1}>
            {Array.from({ length: 10 }, (_, ray) => (
              <path key={ray} d={`M0 0L-110 -${width}H110Z`} transform={`rotate(${ray * 36})`} />
            ))}
          </g>
          <circle cx={icon.x} cy={icon.y} r={icon.size * 0.8} fill={`url(#${id}-light)`} />
        </pattern>
        <clipPath id={`${id}-card`}>
          <rect width={width} height={height} rx={64} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-card)`}>
        <rect width={width} height={height} fill={`url(#${id}-sky)`} />
        <rect width={width} height={height} fill={`url(#${id}-rays)`} />
        {motif && (
          <image
            href={motif}
            x={icon.x - icon.size / 2}
            y={icon.y - icon.size / 2}
            width={icon.size}
            height={icon.size}
            data-motif
          />
        )}
      </g>
      <rect
        x={9}
        y={9}
        width={width - 18}
        height={height - 18}
        rx={56}
        fill="none"
        stroke={`url(#${id}-brass)`}
        strokeWidth={18}
      />
      <rect
        x={band.x}
        y={band.y}
        width={band.width}
        height={band.height}
        rx={48}
        fill="var(--cover-band)"
      />
      {mark && (
        <g data-series-mark="FRIENDSDUEL">
          <rect x={44} y={44} width={246} height={52} rx={26} fill="#b32842" />
          <Letters
            lines={['FRIENDSDUEL']}
            box={{ x: 44, y: 44, width: 246, height: 52 }}
            size={28}
            colour="var(--cover-mark)"
          />
        </g>
      )}
      <g data-lettering={name}>
        <Letters lines={lines} box={band} size={size} colour="var(--cover-lettering)" />
      </g>
    </svg>
  )
}

// The letters are part of the picture, whose name stands beside it or in its label, so they are
// drawn from an attribute and stay out of the text of the page.
function Letters({
  lines,
  box: { x, y, width, height },
  size,
  colour,
}: {
  lines: string[]
  box: { x: number; y: number; width: number; height: number }
  size: number
  colour: string
}) {
  return (
    <foreignObject x={x} y={y} width={width} height={height}>
      <div className="soft-cover-letters" style={{ height, fontSize: size, color: colour }}>
        {lines.map((line) => (
          <div key={line} data-line={line} />
        ))}
      </div>
    </foreignObject>
  )
}
