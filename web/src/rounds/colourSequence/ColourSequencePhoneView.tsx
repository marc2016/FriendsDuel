import { useRef, useState } from 'react'
import type { ColourSequenceView, Pad } from '@/generated/messages'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { PAD_SYMBOLS } from '@/rounds/colourSequence/colourSequenceText'
import { PadGrid, padClasses } from '@/rounds/colourSequence/PadGrid'
import { PadSymbol } from '@/rounds/colourSequence/PadSymbol'
import { ResultLine } from '@/rounds/colourSequence/ResultLine'
import { useFiguresShown } from '@/lib/roomAboveHeads'
import { useStage3dDetail } from '@/looks/stage3d/detail'
import { cn } from '@/lib/utils'
import { watchLine } from '@/rounds/colourSequence/colourSequenceText'

/** The phone sends at most one tap in this time. */
const LEAST_TAP_GAP_MILLIS = 100

export function ColourSequencePhoneView({ content, allowedActions, act, problem }: PhoneViewProps) {
  const view = content as ColourSequenceView
  const figuresShown = useFiguresShown()
  const own = view.players.find((player) => player.nickname === view.me)
  // Every tap sent in this pass, shown at once, before the server's view counts it.
  const [local, setLocal] = useState<{ key: string; pads: Pad[] }>({ key: '', pads: [] })
  const lastSent = useRef(Number.NEGATIVE_INFINITY)
  const viewKey = `${view.phase}-${view.length}`
  const sent = local.key === viewKey ? local.pads : []
  const taps = sent.length > view.myTaps.length ? sent : view.myTaps
  const mayTap =
    view.phase === 'repeating' && allowedActions.includes('SUGGEST') && taps.length < view.length
  useStage3dDetail({ taps })

  function tap(pad: Pad) {
    const now = performance.now()
    if (!mayTap || now - lastSent.current < LEAST_TAP_GAP_MILLIS) {
      return
    }
    lastSent.current = now
    act('SUGGEST', {
      text: String(taps.length + 1),
      choice: ['RED', 'BLUE', 'GREEN', 'YELLOW'].indexOf(pad),
    })
    setLocal({ key: viewKey, pads: [...taps, pad] })
  }

  const showLit = view.phase === 'watching' && view.showOnPhones ? view.lit : null
  return (
    <div className="flex flex-col gap-3">
      <p className="font-display text-xl">{headline(view, own)}</p>
      {view.phase === 'repeating' && own && own.outAt === null && !own.done && (
        <>
          <p aria-live="polite">
            {taps.length} von {view.length} richtig
          </p>
          <ol aria-label="Deine Tipps" className="flex flex-wrap gap-1">
            {Array.from({ length: view.length }, (_, index) => {
              const pad = taps[index]
              return (
                <li
                  key={index}
                  aria-label={pad ? PAD_SYMBOLS[pad] : 'offen'}
                  className={cn(
                    'flex size-7 items-center justify-center border-2 in-data-[look=animated]:rounded-lg',
                    pad ? padClasses(pad, false) : 'border-muted-foreground/60',
                  )}
                >
                  {pad && <PadSymbol pad={pad} className="w-4" />}
                </li>
              )
            })}
          </ol>
        </>
      )}
      {view.phase === 'watching' && !view.showOnPhones ? (
        <p className="panel p-6 text-center font-display text-2xl">Schau auf den Fernseher</p>
      ) : view.phase === 'result' || view.phase === 'over' ? (
        <ResultLine winners={view.winners} />
      ) : (
        <PadGrid lit={showLit} size="buttons" enabled={mayTap} pressed={null} onTap={tap} />
      )}
      {problem && <p className="text-center text-sm text-danger-foreground">{problem}</p>}
      {!figuresShown && view.phase !== 'result' && view.phase !== 'over' && (
        <StillInLine view={view} />
      )}
    </div>
  )
}

/** Told by the figures, where the screen has room for them. */
function StillInLine({ view }: { view: ColourSequenceView }) {
  const stillIn = view.players.filter((player) => !player.removed && player.outAt === null)
  const done = stillIn.filter((player) => player.done).length
  return (
    <p className="text-center text-muted-foreground">
      Noch {stillIn.length} dabei{view.phase === 'repeating' && ` · ${done} fertig`}
    </p>
  )
}

function headline(
  view: ColourSequenceView,
  own: ColourSequenceView['players'][number] | undefined,
) {
  if (own && own.outAt !== null) {
    return `Raus bei ${own.outAt} – schau zu`
  }
  switch (view.phase) {
    case 'watching':
      return watchLine(view.step, view.length)
    case 'repeating':
      return own?.done ? 'Geschafft – warte auf die anderen' : 'Farbfolge · Tippe die Folge nach'
    case 'between':
      return 'Gleich kommt eine Farbe dazu'
    default:
      return 'Farbfolge'
  }
}
