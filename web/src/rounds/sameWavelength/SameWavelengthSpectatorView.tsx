import type { SameWavelengthView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { pointerColour } from '@/looks/wavelengthPalette'
import type { SpectatorViewProps } from '@/rounds/roundTypes'
import { Dial, DialEnds } from '@/rounds/sameWavelength/Dial'
import { PointerLegend } from '@/rounds/sameWavelength/PointerLegend'
import {
  TEAM_NAMES,
  TOO_FEW,
  captionOf,
  headlineOf,
  otherTeam,
  resultTextOf,
  sideTextOf,
} from '@/rounds/sameWavelength/texts'
import {
  useHintMoment,
  usePointers,
  useRevealMoment,
} from '@/rounds/sameWavelength/wavelengthEffects'
import { middleOf } from '@/rounds/sameWavelength/zones'

export function SameWavelengthSpectatorView({ content }: SpectatorViewProps) {
  const view = content as SameWavelengthView
  const pointers = usePointers(view)
  const revealed = useRevealMoment()
  const hinted = useHintMoment()
  if (view.left === null || view.right === null) {
    return <p className="m-auto text-center font-display text-[5cqmin]">{TOO_FEW}</p>
  }
  const result = resultTextOf(view)
  const side = sideTextOf(view)
  return (
    <div className="flex h-full w-full flex-col items-center gap-[1.4cqmin] overflow-hidden p-[2cqmin]">
      <p className="stage-caption text-round-caption font-semibold tracking-[0.2em] text-muted-foreground uppercase">
        {captionOf(view)}
      </p>
      <h2
        key={hinted ?? 'still'}
        className={cn(
          'panel shrink-0 px-[3cqmin] py-[1cqmin] text-center font-display text-[6cqmin] leading-[1.15] wrap-anywhere',
          hinted && 'motion-safe:animate-pop',
        )}
      >
        {headlineOf(view)}
      </h2>
      <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-[1cqmin]">
        <div className="w-full max-w-[min(100%,calc((100cqh-48cqmin)*1.9))]">
          <Dial
            left={view.left}
            right={view.right}
            needle={middleOf(pointers.map(({ position }) => position))}
            dots={pointers.map(({ position }, index) => ({
              position,
              colour: pointerColour(index),
            }))}
            target={view.target}
            opening={revealed}
          />
        </div>
        <DialEnds left={view.left} right={view.right} className="w-full text-[6cqmin]" />
      </div>
      <div className="flex min-h-[13cqmin] shrink-0 flex-col items-center justify-center gap-[0.8cqmin] text-center">
        {result ? (
          <>
            <p
              key={revealed ?? 'still'}
              className={cn(
                'panel-lit px-[3cqmin] py-[0.6cqmin] font-display text-[6cqmin] leading-tight',
                revealed && 'motion-safe:animate-pop',
              )}
            >
              {result}
            </p>
            {side && <p className="text-round-line font-semibold">{side}</p>}
          </>
        ) : (
          <>
            <PointerLegend pointers={pointers} className="text-round-line font-semibold" />
            <p className="text-round-line text-muted-foreground">{hintLine(view)}</p>
          </>
        )}
      </div>
    </div>
  )
}

function hintLine({ phase, team, tipped }: SameWavelengthView) {
  if (phase === 'HINTING') return 'Das Ziel sieht nur, wer den Hinweis gibt.'
  if (team === null) return 'Gewertet wird die Mitte.'
  const other = TEAM_NAMES[otherTeam(team)]
  if (phase === 'LAST_CALL') return `Team ${other}: Liegt das Ziel weiter links oder rechts?`
  return tipped.length === 0
    ? `Team ${other} tippt: weiter links oder rechts?`
    : `Team ${other} hat ${tipped.length}-mal getippt`
}
