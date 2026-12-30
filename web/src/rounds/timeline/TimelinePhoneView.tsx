import { InBar } from '@/components/InBar'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import type { TimelineView } from '@/generated/messages'
import { usePhoneSideways, useWideScreen } from '@/lib/useWideScreen'
import { OnTheWall } from '@/rounds/OnTheWall'
import type { PhoneViewProps } from '@/rounds/roundTypes'
import { GapList } from '@/rounds/timeline/GapList'
import { OpenCard, RevealText } from '@/rounds/timeline/OpenCard'
import {
  gapInWords,
  NO_CARDS,
  pointsOfBothTeams,
  stakeLine,
  taskLine,
} from '@/rounds/timeline/timelineText'
import { RoundPoints, TimelineWall } from '@/rounds/timeline/TimelineWall'

export function TimelinePhoneView({ content, allowedActions, act, problem }: PhoneViewProps) {
  const view = content as TimelineView
  const wide = useWideScreen()
  // A phone held sideways has more room for the gaps on the wall than beside it.
  const sideways = usePhoneSideways()
  if (view.cardCount === 0) {
    return <p className="text-center">{NO_CARDS}</p>
  }
  if (view.phase === 'over') {
    return (
      <p className="text-center font-semibold">
        Punkte dieser Runde: {pointsOfBothTeams(view.roundPoints)}
      </p>
    )
  }
  const choosing = allowedActions.includes('SUGGEST')
  const choose = choosing ? (gap: number) => act('SUGGEST', { choice: gap }) : undefined
  const tip = view.tips.find(({ nickname }) => nickname === view.me)
  const lockButton = choosing && (
    <Button
      size="lg"
      disabled={!tip}
      className={wide ? undefined : 'h-14 w-full text-xl'}
      onClick={() => tip && act('ANSWER', { choice: tip.gap })}
    >
      Einloggen
    </Button>
  )
  return (
    <>
      <OnTheWall rest={3}>
        {(size) =>
          size === 'large' ? (
            <TimelineWall view={view} onChoose={choose} own />
          ) : (
            <div className="flex flex-col gap-2">
              <OpenCard view={view} size="small" />
              <RevealText view={view} size="small" />
              <RoundPoints view={view} className="spare-on-phones text-center text-sm" />
              {sideways && <GapList view={view} onChoose={choose} />}
            </div>
          )
        }
      </OnTheWall>
      {problem && <Problem>{problem}</Problem>}
      <InBar>
        {wide ? (
          choosing && (
            <>
              <p>
                {tip ? `Dein Tipp: ${gapInWords(view.line, tip.gap)}` : 'Klicke auf eine Lücke.'}
              </p>
              {lockButton}
            </>
          )
        ) : (
          <>
            <div className="text-center">
              <p className="text-lg leading-tight font-semibold">
                {choosing
                  ? `${view.me}, wo gehört die Karte hin?`
                  : tip?.locked
                    ? 'Dein Tipp ist eingeloggt.'
                    : taskLine(view)}
              </p>
              <p className="spare-on-phones text-sm text-muted-foreground">{stakeLine(view)}</p>
            </div>
            {!sideways && <GapList view={view} onChoose={choose} />}
            {choosing && (
              <div className="sticky bottom-(--footer-height,0px) z-10 w-full bg-background py-2">
                <p className="truncate pb-1 text-center text-sm">
                  {tip ? `Dein Tipp: ${gapInWords(view.line, tip.gap)}` : 'Wähle eine Lücke.'}
                </p>
                {lockButton}
              </div>
            )}
          </>
        )}
      </InBar>
    </>
  )
}
