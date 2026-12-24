import type { WavelengthPointer } from '@/generated/messages'
import { pointerColour } from '@/looks/wavelengthPalette'
import { cn } from '@/lib/utils'

/** Whose pointer has which colour, and who has locked it. */
export function PointerLegend({
  pointers,
  hidden,
  className,
}: {
  pointers: WavelengthPointer[]
  /** The own pointer is the big needle and needs no name. */
  hidden?: string
  className?: string
}) {
  const shown = pointers
    .map((pointer, index) => ({ ...pointer, colour: pointerColour(index) }))
    .filter(({ player }) => player !== hidden)
  if (shown.length === 0) return null
  return (
    <ul
      aria-label="Zeiger"
      className={cn('flex flex-wrap items-center justify-center gap-x-4 gap-y-1', className)}
    >
      {shown.map(({ player, locked, colour }) => (
        <li key={player} className="flex items-center gap-2 wrap-anywhere">
          <span
            aria-hidden="true"
            className="size-[0.7em] shrink-0 border-2 border-(--outline)"
            style={{ backgroundColor: colour }}
          />
          {player}
          {locked && <span aria-label="eingeloggt">✓</span>}
        </li>
      ))}
    </ul>
  )
}
