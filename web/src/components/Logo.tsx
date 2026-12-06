import { useId } from 'react'
import { cn } from '@/lib/utils'

const OUTLINE = { stroke: 'var(--outline)', strokeLinejoin: 'round' } as const

// Anton glyph outlines: the lettering needs no loaded font and holds no text that contrast
// checks would have to measure against the drawn shapes beneath it.
const VS_LETTERS =
  'M88.2 132.7 84.6 103.3H90.2L92.3 123.3L94.3 103.3H99.9L96.2 132.7ZM108.6 133Q104.5 133 102.8 131Q101 129 101 124.6V121.7H106.8V125.4Q106.8 126.4 107.1 127Q107.4 127.6 108.2 127.6Q109 127.6 109.3 127.1Q109.6 126.6 109.6 125.6Q109.6 124.2 109.3 123.3Q109.1 122.4 108.4 121.6Q107.8 120.7 106.6 119.6L103.9 117.1Q101 114.3 101 110.7Q101 107 102.7 105Q104.5 103 107.8 103Q111.8 103 113.5 105.2Q115.2 107.3 115.2 111.7H109.2V109.7Q109.2 109.1 108.9 108.8Q108.6 108.4 108 108.4Q107.3 108.4 106.9 108.8Q106.6 109.2 106.6 109.8Q106.6 110.4 106.9 111.2Q107.3 111.9 108.3 112.8L111.7 116.1Q112.7 117.1 113.5 118.1Q114.4 119.2 114.9 120.7Q115.4 122.1 115.4 124.1Q115.4 128.3 113.9 130.6Q112.4 133 108.6 133Z'

const BANNER_LETTERS =
  'M35.6 196.8V173.2H45.1V177.8H40.4V181.6H44.8V186.1H40.4V196.8ZM46.6 196.8V173.2H53.8Q55.6 173.2 56.5 174Q57.5 174.9 57.8 176.3Q58.1 177.8 58.1 179.8Q58.1 181.7 57.6 182.9Q57.1 184 55.8 184.5Q56.9 184.7 57.3 185.6Q57.8 186.5 57.8 187.9V196.8H53.1V187.6Q53.1 186.5 52.7 186.3Q52.3 186 51.3 186V196.8ZM51.4 181.9H52.5Q53.5 181.9 53.5 179.8Q53.5 178.4 53.3 178Q53.1 177.6 52.5 177.6H51.4ZM59.4 196.8V173.2H64V196.8ZM65.9 196.8V173.2H75.3V177.8H70.7V182.4H75.1V186.8H70.7V192.2H75.6V196.8ZM77.2 196.8V173.2H82L84.2 184.5V173.2H88.7V196.8H84.1L81.8 185V196.8ZM90.8 196.8V173.2H97.3Q99.8 173.2 101.1 174.6Q102.4 176 102.4 178.8V189.8Q102.4 193.1 101.2 195Q100.1 196.8 97.1 196.8ZM95.6 192.6H96.4Q97.7 192.6 97.7 191.4V179.2Q97.7 178 97.4 177.7Q97 177.3 96.1 177.3H95.6ZM109.9 197Q106.7 197 105.3 195.4Q103.9 193.8 103.9 190.3V188H108.5V190.9Q108.5 191.7 108.8 192.2Q109 192.7 109.6 192.7Q110.3 192.7 110.5 192.3Q110.8 191.9 110.8 191.1Q110.8 190 110.6 189.2Q110.3 188.5 109.8 187.8Q109.3 187.2 108.3 186.3L106.2 184.3Q103.9 182.1 103.9 179.2Q103.9 176.2 105.3 174.6Q106.7 173 109.3 173Q112.5 173 113.9 174.7Q115.3 176.5 115.3 180H110.5V178.4Q110.5 177.9 110.2 177.6Q109.9 177.3 109.5 177.3Q108.9 177.3 108.6 177.7Q108.4 178 108.4 178.5Q108.4 179 108.6 179.5Q108.9 180.1 109.7 180.9L112.4 183.5Q113.2 184.2 113.9 185.1Q114.6 186 115 187.1Q115.4 188.3 115.4 189.9Q115.4 193.2 114.2 195.1Q113 197 109.9 197ZM117 196.8V173.2H123.5Q126 173.2 127.3 174.6Q128.6 176 128.6 178.8V189.8Q128.6 193.1 127.4 195Q126.2 196.8 123.3 196.8ZM121.7 192.6H122.6Q123.9 192.6 123.9 191.4V179.2Q123.9 178 123.5 177.7Q123.2 177.3 122.3 177.3H121.7ZM136 197Q133 197 131.6 195.3Q130.2 193.7 130.2 190.5V173.2H134.8V190.3Q134.8 190.9 134.9 191.4Q135 192 135.2 192.3Q135.4 192.7 136 192.7Q136.5 192.7 136.8 192.3Q137 192 137.1 191.4Q137.1 190.9 137.1 190.3V173.2H141.7V190.5Q141.7 193.7 140.3 195.3Q138.9 197 136 197ZM143.5 196.8V173.2H152.9V177.8H148.3V182.4H152.8V186.8H148.3V192.2H153.2V196.8ZM154.8 196.8V173.2H159.5V192.8H164.4V196.8Z'

const STAR_TWINKLE_STEP_SECONDS = 0.9

const STARS = [
  { x: 52, y: 54, size: 18 },
  { x: 148, y: 54, size: 18 },
  { x: 100, y: 34, size: 30 },
]

function starPoints(x: number, y: number, size: number) {
  return Array.from({ length: 10 }, (_, corner) => {
    const radius = corner % 2 === 0 ? size : size * 0.48
    const angle = (Math.PI / 5) * corner - Math.PI / 2
    return `${x + radius * Math.cos(angle)},${y + radius * Math.sin(angle)}`
  }).join(' ')
}

type LogoProps = {
  shape?: 'full' | 'compact'
  className?: string
}

export function Logo({ shape = 'full', className }: LogoProps) {
  const shieldInside = useId()
  return (
    <svg
      role="img"
      aria-label="FriendsDuel"
      viewBox="0 0 200 222"
      className={cn('h-[2.6em] w-auto overflow-visible motion-safe:animate-logo-float', className)}
    >
      <defs>
        <clipPath id={shieldInside}>
          <path d="M38 58 Q100 46 162 58 L160 123 Q155 170 100 205 Q45 170 40 123 Z" />
        </clipPath>
      </defs>
      <path
        d="M28 48 Q100 34 172 48 L170 124 Q164 178 100 218 Q36 178 30 124 Z"
        fill="var(--gold)"
        strokeWidth="5"
        {...OUTLINE}
      />
      <g clipPath={`url(#${shieldInside})`}>
        <rect x="0" y="0" width="100" height="222" fill="var(--team-red)" />
        <rect x="100" y="0" width="100" height="222" fill="var(--team-blue)" />
        <rect x="93" y="0" width="14" height="222" fill="var(--gold)" />
        <ellipse cx="70" cy="70" rx="70" ry="40" fill="var(--foreground)" opacity="0.14" />
      </g>
      <g data-testid="crest-medal">
        <circle cx="100" cy="118" r="36" fill="var(--gold)" strokeWidth="4" {...OUTLINE} />
        <circle cx="100" cy="118" r="27" fill="var(--ink)" />
        <path d={VS_LETTERS} fill="var(--gold)" />
      </g>
      {shape === 'full' && <Banner />}
      {STARS.map((star, place) => (
        <g
          key={star.x}
          data-testid="crest-star"
          className="origin-center transform-fill motion-safe:animate-star-twinkle"
          style={{ animationDelay: `${-place * STAR_TWINKLE_STEP_SECONDS}s` }}
        >
          <polygon
            points={starPoints(star.x + 3, star.y + 4, star.size)}
            fill="var(--outline)"
            opacity="0.6"
          />
          <polygon
            points={starPoints(star.x, star.y, star.size)}
            fill="var(--gold)"
            strokeWidth="4"
            {...OUTLINE}
          />
        </g>
      ))}
    </svg>
  )
}

function Banner() {
  return (
    <g data-testid="crest-banner">
      <path
        d="M4 168 L196 168 L184 185 L196 202 L4 202 L16 185 Z"
        fill="var(--gold)"
        strokeWidth="4"
        {...OUTLINE}
      />
      <path d={BANNER_LETTERS} fill="var(--ink)" />
    </g>
  )
}
