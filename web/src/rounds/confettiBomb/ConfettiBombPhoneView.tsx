import { useState } from 'react'
import { InBar } from '@/components/InBar'
import { Problem } from '@/components/Problem'
import type { ConfettiBombView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { useStage3dDetail } from '@/looks/stage3d/detail'
import { BombClock } from '@/rounds/confettiBomb/BombClock'
import { BombControls } from '@/rounds/confettiBomb/BombControls'
import { BombReviewView } from '@/rounds/confettiBomb/BombReviewView'
import { ConfettiRain } from '@/rounds/confettiBomb/ConfettiRain'
import { ManualPage } from '@/rounds/confettiBomb/ManualPage'
import { News } from '@/rounds/confettiBomb/News'
import { KIND_NAMES, faultsLine, moduleLine } from '@/rounds/confettiBomb/confettiBombText'
import type { PhoneViewProps } from '@/rounds/roundTypes'

export function ConfettiBombPhoneView({
  content,
  allowedActions,
  act,
  problem,
  signalAt = null,
}: PhoneViewProps) {
  const view = content as ConfettiBombView
  return (
    <div className="flex flex-col gap-3 sideways:gap-1 md:text-lg">
      <ConfettiRain />
      {view.phase === 'defusing' && (
        <>
          <p className="flex items-baseline justify-between gap-2">
            <span>{moduleLine(view)}</span>
            <span className="font-display text-2xl text-gold">
              <BombClock end={signalAt} />
            </span>
          </p>
          <News />
          {view.front ? (
            <>
              <p className="text-center font-display text-xl">Beschreib, was du siehst!</p>
              <BombControls
                key={view.module}
                front={view.front}
                enabled={allowedActions.includes('SUGGEST')}
                act={act}
                clockEnd={signalAt}
              />
            </>
          ) : (
            <Manual view={view} />
          )}
          {problem && <Problem>{problem}</Problem>}
          <p className={cn('text-center', view.faults > 0 && 'text-bomb-red')}>
            {faultsLine(view)}
          </p>
        </>
      )}
      {view.phase === 'review' && view.review && (
        <BombReviewView view={view} review={view.review} />
      )}
      {view.phase === 'over' && view.solved === 0 && view.faults === 0 && (
        <p className="text-center">Die Konfetti-Bombe braucht mindestens zwei Spieler.</p>
      )}
    </div>
  )
}

/** The pages of this reader. A new module opens its page, until then any page can be read. */
function Manual({ view }: { view: ConfettiBombView }) {
  const [opened, setOpened] = useState({ during: 0, module: 0 })
  const wanted = opened.during === view.module ? opened.module : view.module
  const page =
    view.pages.find(({ module }) => module === wanted) ??
    view.pages.find(({ module }) => module === view.module)
  useStage3dDetail({ page: page?.module ?? null })
  if (!page) {
    return (
      <p className="text-center">
        {view.operator} steht an der Bombe. Du spielst ab der nächsten Runde mit.
      </p>
    )
  }
  return (
    <>
      <p className="text-center">
        <span className="font-display text-xl">Frag {view.operator} aus!</span>
        <br />
        <span className="text-muted-foreground">Diese Einträge hast nur du.</span>
      </p>
      <ManualPage page={page} />
      {view.pages.length > 1 && (
        <InBar>
          <div
            role="group"
            aria-label="Seiten der Anleitung"
            className="grid w-full grid-cols-2 gap-2 md:flex md:w-auto"
          >
            {view.pages.map(({ module, kind }) => (
              <button
                key={module}
                type="button"
                aria-pressed={module === page.module}
                onClick={() => setOpened({ during: view.module, module })}
                className={cn(
                  'frame-quiet min-h-11 bg-secondary px-3 text-secondary-foreground shadow-gloss',
                  module === page.module && 'outline-3 -outline-offset-3 outline-gold',
                )}
              >
                {module}. {KIND_NAMES[kind]}
                {module === view.module && (
                  <>
                    {' '}
                    <span className="text-gold">jetzt</span>
                  </>
                )}
              </button>
            ))}
          </div>
        </InBar>
      )}
    </>
  )
}
