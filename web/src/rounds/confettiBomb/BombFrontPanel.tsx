import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import type { BombColour, BombFront } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { COLOUR_BACKGROUNDS } from '@/rounds/confettiBomb/bombColours'
import { BombGlyphSign } from '@/rounds/confettiBomb/BombGlyphSign'
import { BombWire } from '@/rounds/confettiBomb/BombWire'
import { COLOUR_NAMES } from '@/rounds/confettiBomb/confettiBombText'

/**
 * The front of a module as a metal plate, sized by the font size around it. What can be operated on
 * it comes in as `children`, or for wires and symbols as a handler.
 */
export function BombFrontPanel({
  front,
  children,
  selectedWire = null,
  cutWire = null,
  onWire,
  onSymbol,
}: {
  front: BombFront
  children?: ReactNode
  selectedWire?: number | null
  /** The right wire, once everybody may see it. */
  cutWire?: number | null
  onWire?: (place: number) => void
  onSymbol?: (place: number) => void
}) {
  return (
    <div
      data-testid="bomb-front"
      data-stage-spot="front"
      className="panel mx-auto flex w-full max-w-[26em] flex-col gap-[0.5em] sideways:max-w-[30em] p-[0.6em]"
    >
      {front.kind === 'WIRES' && (
        <>
          <p data-stage-spot="serial" className="text-right text-gold">
            Nummer {front.serial}
          </p>
          <ol aria-label="Drähte" className="flex flex-col gap-[0.25em]">
            {front.wires.map((colour, place) => (
              <li key={place} data-stage-spot={`wire-${place}`}>
                <Wire
                  colour={colour}
                  place={place}
                  selected={selectedWire === place || cutWire === place}
                  cut={cutWire === place}
                  onSelect={onWire && (() => onWire(place))}
                />
              </li>
            ))}
          </ol>
        </>
      )}
      {front.kind === 'SYMBOLS' && (
        <ul
          aria-label="Zeichen"
          className="mx-auto grid grid-cols-2 sideways:grid-cols-4 gap-[0.6em]"
        >
          {front.symbols.map(({ glyph, pressed }, place) => {
            const classes = cn(
              'frame-quiet flex size-[5.4em] items-center justify-center',
              pressed ? 'bg-bomb-green text-ink' : 'bg-secondary text-secondary-foreground',
            )
            const sign = <BombGlyphSign glyph={glyph} className="size-[3.6em]" />
            return (
              <li key={glyph} data-stage-spot={`symbol-${place}`}>
                {onSymbol ? (
                  <button
                    type="button"
                    aria-pressed={pressed}
                    disabled={pressed}
                    onClick={() => onSymbol(place)}
                    className={cn(classes, 'shadow-gloss active:translate-y-1')}
                  >
                    {sign}
                  </button>
                ) : (
                  <span className={classes}>{sign}</span>
                )}
              </li>
            )
          })}
        </ul>
      )}
      {front.kind === 'BUTTON' && !children && (
        <>
          <p className="frame-danger mx-auto flex size-[7em] items-center justify-center bg-danger font-display text-[1.2em] text-danger-foreground">
            {front.word}
          </p>
          <Lamp colour={front.lamp} />
        </>
      )}
      {front.kind === 'LIGHTS' && !children && (
        <ol aria-label="Lichter" className="flex justify-center gap-[0.4em]">
          {front.lights.map((colour, place) => (
            <li
              key={place}
              className={cn(
                'flex h-[3em] min-w-[3.6em] items-center justify-center text-ink',
                COLOUR_BACKGROUNDS[colour],
              )}
            >
              {COLOUR_NAMES[colour]}
            </li>
          ))}
        </ol>
      )}
      {children}
    </div>
  )
}

function Wire({
  colour,
  place,
  selected,
  cut,
  onSelect,
}: {
  colour: BombColour
  place: number
  selected: boolean
  cut: boolean
  onSelect?: () => void
}) {
  const classes = cn(
    'grid w-full grid-cols-[1.2em_minmax(0,1fr)_3em] items-center gap-[0.5em] in-data-[look=animated]:rounded-xl border-2 bg-ink px-[0.4em] py-[0.15em] text-left',
    selected ? 'border-gold' : 'border-transparent',
  )
  const content = (
    <>
      <span className="text-muted-foreground">{place + 1}</span>
      <BombWire colour={colour} place={place} cut={cut} />
      <span>{COLOUR_NAMES[colour]}</span>
    </>
  )
  return onSelect ? (
    <button
      type="button"
      aria-label={`Draht ${place + 1}: ${COLOUR_NAMES[colour]}`}
      aria-pressed={selected}
      onClick={onSelect}
      className={classes}
    >
      {content}
    </button>
  ) : (
    <div className={classes}>{content}</div>
  )
}

/** One lamp in a colour, always with its name. */
export function Lamp({ colour }: { colour: BombColour | null }) {
  return (
    <p
      data-testid="bomb-lamp"
      data-stage-spot="lamp"
      className={cn(
        'mx-auto flex h-[2.4em] w-[9em] items-center justify-center in-data-[look=animated]:rounded-xl border-2 border-ink font-display',
        colour ? COLOUR_BACKGROUNDS[colour] : 'bg-ink',
        colour ? 'text-ink' : 'text-muted-foreground',
      )}
    >
      {colour ? COLOUR_NAMES[colour] : 'Lampe aus'}
    </p>
  )
}

const LIT_MILLIS = 900
const STEP_MILLIS = 1200

/** The lights one after the other, in a loop with a break of one step after the last. */
export function BlinkingLights({ lights }: { lights: BombColour[] }) {
  const [step, setStep] = useState(0)
  const [lit, setLit] = useState(true)
  const count = lights.length

  useEffect(() => {
    const dark = setTimeout(() => setLit(false), LIT_MILLIS)
    const next = setTimeout(() => {
      setStep((step + 1) % (count + 1))
      setLit(true)
    }, STEP_MILLIS)
    return () => {
      clearTimeout(dark)
      clearTimeout(next)
    }
  }, [step, count])

  const colour = lit ? (lights[step] ?? null) : null
  return (
    <div className="flex flex-col items-center gap-[0.3em]">
      <p
        data-testid="blinking-light"
        data-stage-spot="light"
        className={cn(
          'flex h-[3.4em] w-[10em] items-center justify-center in-data-[look=animated]:rounded-xl border-2 border-ink font-display text-[1.2em] text-ink',
          colour ? COLOUR_BACKGROUNDS[colour] : 'bg-ink',
        )}
      >
        {colour && COLOUR_NAMES[colour]}
      </p>
      <p data-stage-spot="light-line" className="text-muted-foreground">
        {step < count ? `Licht ${step + 1} von ${count}` : 'Und von vorn …'}
      </p>
    </div>
  )
}
