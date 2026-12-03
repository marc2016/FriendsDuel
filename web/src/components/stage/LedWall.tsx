import type { ReactNode } from 'react'

const LEDS_PER_ROW = 9

export function LedWall({ children }: { children: ReactNode }) {
  return (
    <div data-testid="led-wall" className="led-wall studio-outline">
      <LedRow />
      {children}
      <LedRow />
    </div>
  )
}

function LedRow() {
  return (
    <div aria-hidden="true" className="flex justify-center gap-2.5">
      {Array.from({ length: LEDS_PER_ROW }, (_, led) => (
        <span
          key={led}
          data-testid="led"
          className="led motion-safe:animate-led-blink"
          style={{ animationDelay: led % 2 === 0 ? '0s' : '-0.8s' }}
        />
      ))}
    </div>
  )
}
