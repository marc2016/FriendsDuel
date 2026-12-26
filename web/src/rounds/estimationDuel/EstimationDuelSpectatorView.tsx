import { WallCaption, WallDone, WallQuestion } from '@/components/stage/WallTexts'
import type { EstimationDuelView } from '@/generated/messages'
import { EstimateList } from '@/rounds/estimationDuel/EstimateList'
import { NumberLine } from '@/rounds/estimationDuel/NumberLine'
import { fitsOnTheWall } from '@/rounds/estimationDuel/numberLineLayout'
import { PlayersEstimating } from '@/rounds/estimationDuel/PlayersEstimating'
import { useLatestEffect } from '@/rounds/estimationDuel/estimationEffects'
import { pointsOfBothTeams, TEAM_NAMES, withUnit } from '@/rounds/estimationDuel/numbers'
import type { SpectatorViewProps } from '@/rounds/roundTypes'
import { UncoveredAnswers } from '@/rounds/suspense/UncoveredAnswers'
import { cn } from '@/lib/utils'

export function EstimationDuelSpectatorView({ content }: SpectatorViewProps) {
  const view = content as EstimationDuelView
  const revealed = useLatestEffect('revealed')
  if (view.questionCount === 0) {
    return (
      <p className="m-auto text-center font-display text-[6cqmin]">
        Der Katalog hatte keine Frage für diese Runde.
      </p>
    )
  }
  const { reveal, unit } = view
  const onALine =
    reveal && fitsOnTheWall([reveal.answer, ...reveal.estimates.map(({ value }) => value)])
  return (
    <div className="relative flex h-full w-full flex-col gap-[2cqmin] overflow-hidden p-[2cqmin] wide-wall:gap-[1cqmin] wide-wall:p-[1cqmin]">
      <WallCaption>
        Frage {view.questionNumber} von {view.questionCount}
        {unit && <> · Einheit: {unit}</>}
      </WallCaption>
      <WallQuestion
        size={reveal ? (onALine ? 'heading' : 'line') : view.suspense ? 'heading' : 'asked'}
        className="text-[5cqmin]"
      >
        {view.question}
      </WallQuestion>
      {reveal ? (
        <>
          <NumberLine
            answer={reveal.answer}
            unit={unit}
            estimates={reveal.estimates}
            dropping={revealed?.id}
            className={cn(
              'shrink-0 px-[2cqmin] text-[2.2cqmin] wide-wall:my-auto wide-wall:text-[max(0.875rem,var(--studio-pixel)*6.4)]',
              !onALine && 'wide-wall:hidden',
            )}
          />
          {!onALine && (
            <p
              aria-hidden="true"
              className="hidden text-center text-[calc(var(--studio-pixel)*16)] leading-none text-gold wide-wall:block"
            >
              {withUnit(reveal.answer, unit)}
            </p>
          )}
          <EstimateList
            reveal={reveal}
            unit={unit}
            columns={reveal.estimates.length > 4 ? 2 : 1}
            className={cn(
              'min-h-0 flex-1 overflow-hidden text-[2.4cqmin]',
              onALine
                ? 'wide-wall:sr-only'
                : 'wide-wall:my-auto wide-wall:flex-none wide-wall:grid-cols-3! wide-wall:text-[max(0.875rem,var(--studio-pixel)*5.2)]',
            )}
          />
          <p className="shrink-0 text-center text-[2.6cqmin] font-semibold wide-wall:text-[max(1rem,var(--studio-pixel)*9.6)] wide-wall:leading-none wide-wall:text-gold">
            {reveal.winners.length === 0
              ? 'Niemand hat geschätzt.'
              : `Punkte für ${reveal.winners.map((team) => `Team ${TEAM_NAMES[team]}`).join(' und ')}`}{' '}
            · {pointsOfBothTeams(reveal.points)}
          </p>
          <p className="shrink-0 truncate text-center text-[1.8cqmin] text-muted-foreground wide-wall:text-[max(0.8125rem,var(--studio-pixel)*5)] wide-wall:leading-none">
            Quelle: {reveal.source} ({reveal.asOf})
          </p>
        </>
      ) : view.suspense ? (
        <UncoveredAnswers
          suspense={view.suspense}
          label="Schätzungen"
          shown={(text) => withUnit(Number(text), unit)}
          large
        />
      ) : (
        <>
          <PlayersEstimating
            view={view}
            className="flex-1 content-center justify-center font-display text-[4cqmin] tracking-wide uppercase wide-wall:sr-only"
          />
          <WallDone done={view.estimated.length} players={view.players.length} />
        </>
      )}
    </div>
  )
}
