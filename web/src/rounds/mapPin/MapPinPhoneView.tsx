import { useState, type ReactNode } from 'react'
import { InBar } from '@/components/InBar'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import type { MapPinView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { fieldSize } from '@/rounds/fieldSize'
import { useStage3dDetail } from '@/looks/stage3d/detail'
import { asText, MAP_RATIO, type MapPosition } from '@/rounds/mapPin/germanyMap'
import { useRevealMoment } from '@/rounds/mapPin/mapPinEffects'
import { PinBoard } from '@/rounds/mapPin/PinBoard'
import { RankedPins } from '@/rounds/mapPin/RankedPins'
import { RevealedMap } from '@/rounds/mapPin/RevealedMap'
import { bonusTextOf, captionOf, NO_PLACES, pinsIn, resultTextOf } from '@/rounds/mapPin/texts'
import type { PhoneViewProps } from '@/rounds/roundTypes'

const FIELD = fieldSize(MAP_RATIO, 2)
/** So many letters of a place fit on one line of a phone; a longer one is written smaller. */
const ONE_LINE = 24

export function MapPinPhoneView({
  content,
  allowedActions,
  act,
  problem,
  teams = [],
}: PhoneViewProps) {
  const view = content as MapPinView
  const revealed = useRevealMoment()
  const [moved, setMoved] = useState<{ place: number; pin: MapPosition } | null>(null)
  const self = teams.flatMap((team) => team.players).find((player) => player.self)?.nickname
  const { question, reveal, ownPin, placeNumber, showStates } = view
  const locked = ownPin?.locked ?? false
  const own = moved?.place === placeNumber && !locked ? moved.pin : ownPin
  useStage3dDetail(own && !reveal ? { pin: own } : {})
  if (question === null) {
    return <p>{NO_PLACES}</p>
  }

  if (reveal) {
    const bonus = bonusTextOf(reveal)
    return (
      <Layout
        caption={captionOf(view)}
        title={reveal.answer}
        below={reveal.region}
        map={<RevealedMap reveal={reveal} showStates={showStates} live={revealed} />}
        beside
      >
        {question !== reveal.answer && <p className="text-sm md:text-lg">„{question}“</p>}
        <p aria-live="polite" className="font-semibold text-gold md:text-2xl">
          {resultTextOf(reveal, self)}
        </p>
        {bonus && <p>{bonus}</p>}
        <RankedPins pins={reveal.pins} self={self} className="text-sm md:text-lg" />
        <p className="hidden text-sm text-muted-foreground md:block">Quelle: {reveal.source}</p>
      </Layout>
    )
  }

  const mayMove = allowedActions.includes('SUGGEST') && !locked
  return (
    <Layout
      caption={captionOf(view)}
      title={question}
      map={
        <PinBoard
          key={placeNumber}
          showStates={showStates}
          pin={own}
          onMove={
            mayMove
              ? (pin, settled) => {
                  setMoved({ place: placeNumber, pin })
                  if (settled) act('SUGGEST', { text: asText(pin) })
                }
              : undefined
          }
        />
      }
    >
      <p className="max-md:sr-only md:text-xl">
        {locked
          ? 'Deine Nadel steckt fest.'
          : own
            ? 'Zieh deine Nadel zurecht, bis sie richtig steckt.'
            : 'Klick auf die Karte und steck deine Nadel.'}
      </p>
      <p className="text-muted-foreground max-md:sr-only">{pinsIn(view)}</p>
      <InBar>
        {mayMove ? (
          <Button
            size="lg"
            className="w-full md:w-auto"
            disabled={!own}
            onClick={() => own && act('ANSWER', { text: asText(own) })}
          >
            {own ? 'Hier liegt’s!' : 'Tippe auf die Karte'}
          </Button>
        ) : (
          locked && <p className="text-center">Deine Nadel steckt. {pinsIn(view)}.</p>
        )}
        {problem && <Problem>{problem}</Problem>}
      </InBar>
    </Layout>
  )
}

/**
 * On a phone the map stands below the place, as large as the button below it leaves room without
 * scrolling. Elsewhere it stands beside the texts.
 */
function Layout({
  caption,
  title,
  below,
  map,
  beside = false,
  children,
}: {
  caption: string
  title: string
  below?: string
  map: ReactNode
  /** Whether the texts stand beside the map on a phone, too. */
  beside?: boolean
  children: ReactNode
}) {
  return (
    <div
      style={FIELD}
      className={cn(
        'beside-the-field grid gap-x-3 gap-y-1 text-center md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:grid-rows-[1fr_auto_1fr] md:gap-x-8 md:gap-y-4',
        beside && 'grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]',
      )}
    >
      <div className={cn('self-end md:col-start-2', beside && 'max-md:col-span-2')}>
        <p className="text-sm text-muted-foreground md:text-lg">{caption}</p>
        <h2
          className={cn(
            'font-display leading-tight wrap-anywhere hyphens-auto md:text-4xl',
            title.length > ONE_LINE ? 'text-lg' : 'text-2xl',
          )}
        >
          {title}
        </h2>
        {below && <p className="text-muted-foreground md:text-xl">{below}</p>}
      </div>
      <div className="self-center md:col-start-1 md:row-span-3 md:row-start-1">
        <div
          data-stage-spot="map"
          className="studio-field mx-auto max-md:max-w-[calc((100dvh-var(--footer-height,0px)-20.5rem)*0.75)]"
          style={FIELD}
        >
          {map}
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-2 md:col-start-2 md:gap-3">{children}</div>
    </div>
  )
}
