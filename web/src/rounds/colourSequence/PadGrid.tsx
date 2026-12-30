import type { Pad } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { PAD_NAMES, PAD_SYMBOLS, PADS } from '@/rounds/colourSequence/colourSequenceText'
import { PadSymbol } from '@/rounds/colourSequence/PadSymbol'

const COLOURS: Record<Pad, { base: string; lit: string }> = {
  RED: { base: 'bg-pad-red', lit: 'bg-pad-red-lit' },
  BLUE: { base: 'bg-pad-blue', lit: 'bg-pad-blue-lit' },
  GREEN: { base: 'bg-pad-green', lit: 'bg-pad-green-lit' },
  YELLOW: { base: 'bg-pad-yellow', lit: 'bg-pad-yellow-lit' },
}

export function padClasses(pad: Pad, lit: boolean) {
  return cn(
    lit ? COLOURS[pad].lit : COLOURS[pad].base,
    lit ? 'border-foreground text-ink' : 'border-ink/60 text-foreground/80',
  )
}

type PadGridProps = {
  lit: Pad | null
  size: 'large' | 'buttons'
  enabled?: boolean
  pressed?: Pad | null
  onTap?: (pad: Pad) => void
}

/**
 * The four fields in a square, red top left, blue top right, green bottom left, yellow bottom
 * right, each with its sign. A lit field is brighter and has a light frame.
 */
export function PadGrid({ lit, size, enabled = false, pressed = null, onTap }: PadGridProps) {
  return (
    <div
      className={cn(
        'grid aspect-square w-full grid-cols-2',
        size === 'large'
          ? 'gap-[2cqmin]'
          : 'max-w-80 gap-3 self-center sideways:max-w-[calc(var(--field-room)-3rem)] md:max-w-[calc(var(--field-room,30rem)-10.5rem)]',
      )}
    >
      {PADS.map((pad) => {
        const shine = lit === pad || pressed === pad
        const content = <PadSymbol pad={pad} className={size === 'large' ? 'w-[40%]' : 'w-1/2'} />
        const classes = cn(
          'flex items-center justify-center border-4 in-data-[look=animated]:rounded-[18%]',
          padClasses(pad, shine),
          size === 'large' && 'shadow-gloss',
        )
        return onTap ? (
          <button
            key={pad}
            type="button"
            data-stage-spot={`pad-${pad}`}
            aria-label={`${PAD_NAMES[pad]} (${PAD_SYMBOLS[pad]})`}
            data-lit={shine}
            disabled={!enabled}
            onPointerDown={(event) => {
              event.preventDefault()
              if (enabled) onTap(pad)
            }}
            onKeyDown={(event) => {
              if ((event.key === ' ' || event.key === 'Enter') && enabled) {
                event.preventDefault()
                onTap(pad)
              }
            }}
            className={cn(
              classes,
              'select-none [touch-action:manipulation] active:translate-y-1 disabled:opacity-60',
            )}
          >
            {content}
          </button>
        ) : (
          <div
            key={pad}
            role="img"
            aria-label={`${PAD_NAMES[pad]} (${PAD_SYMBOLS[pad]})${lit === pad ? ' leuchtet' : ''}`}
            data-lit={shine}
            className={classes}
          >
            {content}
          </div>
        )
      })}
    </div>
  )
}
