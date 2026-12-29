import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { BombFront } from '@/generated/messages'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useStage3dDetail } from '@/looks/stage3d/detail'
import { COLOUR_BACKGROUNDS } from '@/rounds/confettiBomb/bombColours'
import { BlinkingLights, BombFrontPanel, Lamp } from '@/rounds/confettiBomb/BombFrontPanel'
import { COLOURS, COLOUR_NAMES } from '@/rounds/confettiBomb/confettiBombText'
import type { Act, SignalAt } from '@/rounds/roundTypes'

type ControlsProps = { front: BombFront; enabled: boolean; act: Act; clockEnd: SignalAt }

/** The front of the current module with everything the player at the bomb can do on it. */
export function BombControls({ front, enabled, act, clockEnd }: ControlsProps) {
  switch (front.kind) {
    case 'WIRES':
      return <Wires front={front} enabled={enabled} act={act} />
    case 'SYMBOLS':
      return (
        <BombFrontPanel
          front={front}
          onSymbol={(choice) => enabled && act('SUGGEST', { text: 'press', choice })}
        />
      )
    case 'BUTTON':
      return (
        <BombFrontPanel front={front}>
          <HoldButton
            // A pause lets go of the button, so that it does not count as held afterwards.
            key={String(enabled)}
            front={front}
            enabled={enabled}
            act={act}
            clockEnd={clockEnd}
          />
        </BombFrontPanel>
      )
    case 'LIGHTS':
      return (
        <BombFrontPanel front={front}>
          <BlinkingLights lights={front.lights} />
          <p aria-live="polite" className="text-center" data-stage-spot="entered">
            {front.entered} von {front.lights.length} richtig gedrückt
          </p>
          <ul
            aria-label="Farben drücken"
            className="grid grid-cols-3 gap-[0.4em] sideways:grid-cols-6"
          >
            {COLOURS.map((colour, choice) => (
              <li key={colour}>
                <button
                  type="button"
                  data-stage-spot={`press-${colour}`}
                  disabled={!enabled}
                  onClick={() => act('SUGGEST', { text: 'light', choice })}
                  className={cn(
                    'h-[2.8em] w-full border-4 border-ink/50 font-display text-ink shadow-gloss active:translate-y-1 disabled:opacity-60',
                    COLOUR_BACKGROUNDS[colour],
                  )}
                >
                  {COLOUR_NAMES[colour]}
                </button>
              </li>
            ))}
          </ul>
        </BombFrontPanel>
      )
  }
}

/** Cutting takes two steps, so that a slip of the finger costs nothing. */
function Wires({ front, enabled, act }: Omit<ControlsProps, 'clockEnd'>) {
  const [selected, setSelected] = useState<number | null>(null)
  useStage3dDetail({ wire: selected })
  const colour = selected === null ? undefined : front.wires[selected]
  return (
    <div className="flex flex-col gap-3 sideways:flex-row sideways:items-center sideways:gap-2">
      <BombFrontPanel front={front} selectedWire={selected} onWire={setSelected} />
      {/* Right below the wires: in the bar a small phone would push it off the screen. */}
      <Button
        size="lg"
        data-stage-spot="cut"
        disabled={!enabled || selected === null}
        onClick={() => {
          if (selected === null) return
          act('SUGGEST', { text: 'cut', choice: selected })
          setSelected(null)
        }}
        className="mx-auto h-12 w-full text-base whitespace-normal sideways:h-24 sideways:w-36 sideways:px-2 md:h-14 md:w-96 md:text-xl"
      >
        {selected === null || !colour
          ? 'Tippe auf einen Draht'
          : `Draht ${selected + 1} (${COLOUR_NAMES[colour]}) durchschneiden`}
      </Button>
    </div>
  )
}

/**
 * Held with finger, mouse or space bar. What counts is the time this clock shows when the button
 * comes up. If the device takes the touch away, nothing is sent and the button can be held again.
 */
function HoldButton({ front, enabled, act, clockEnd }: ControlsProps) {
  const [down, setDown] = useState(false)
  const holding = useRef(false)
  useStage3dDetail({ held: down })

  function press() {
    if (!enabled || holding.current) return
    holding.current = true
    setDown(true)
    act('SUGGEST', { text: 'hold' })
  }

  function letGo() {
    if (!holding.current) return
    stopHolding()
    act('SUGGEST', {
      text: 'release',
      durationMillis:
        clockEnd === null ? undefined : Math.max(0, Math.round(clockEnd - Date.now())),
    })
  }

  function stopHolding() {
    holding.current = false
    setDown(false)
  }

  const isKey = (event: KeyboardEvent) => event.key === ' ' || event.key === 'Enter'
  return (
    <>
      <button
        type="button"
        disabled={!enabled}
        aria-pressed={down}
        data-stage-spot="hold"
        onPointerDown={(event: PointerEvent<HTMLButtonElement>) => {
          event.preventDefault()
          event.currentTarget.setPointerCapture?.(event.pointerId)
          press()
        }}
        onPointerUp={letGo}
        onPointerCancel={stopHolding}
        onKeyDown={(event) => {
          if (!isKey(event)) return
          event.preventDefault()
          if (!event.repeat) press()
        }}
        onKeyUp={(event) => {
          if (isKey(event)) letGo()
        }}
        onBlur={stopHolding}
        onContextMenu={(event) => event.preventDefault()}
        className={cn(
          'frame-danger mx-auto flex size-[8em] sideways:size-[5.5em] items-center justify-center bg-danger font-display text-[1.25em] text-danger-foreground select-none [touch-action:none] [-webkit-touch-callout:none] disabled:opacity-50',
          down ? 'translate-y-1 brightness-125' : 'shadow-gloss-danger',
        )}
      >
        {front.word}
      </button>
      {/* The server does not learn that the device took the touch away. */}
      <Lamp colour={down ? front.lamp : null} />
      <p data-stage-spot="hold-line" className="text-center text-muted-foreground">
        {down ? 'Festhalten! Welche Farbe hat die Lampe?' : 'Knopf gedrückt halten'}
      </p>
    </>
  )
}
