import type { EstimationDuelView } from '@/generated/messages'
import { EstimateList } from '@/rounds/estimationDuel/EstimateList'
import { NumberLine } from '@/rounds/estimationDuel/NumberLine'
import { PlayersEstimating } from '@/rounds/estimationDuel/PlayersEstimating'
import { useLatestEffect } from '@/rounds/estimationDuel/estimationEffects'
import { pointsOfBothTeams, TEAM_NAMES } from '@/rounds/estimationDuel/numbers'
import type { SpectatorViewProps } from '@/rounds/roundTypes'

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
  return (
    <div className="relative flex h-full w-full flex-col gap-[2cqmin] overflow-hidden p-[2cqmin]">
      <p className="stage-caption text-[3cqmin] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
        Frage {view.questionNumber} von {view.questionCount}
        {unit && <> · Einheit: {unit}</>}
      </p>
      <h2 className="panel line-clamp-3 shrink-0 rounded-[2cqmin] px-[3cqmin] py-[1.4cqmin] text-center font-display text-[5cqmin] leading-[1.15] wrap-anywhere text-foreground">
        {view.question}
      </h2>
      {reveal ? (
        <>
          <NumberLine
            answer={reveal.answer}
            unit={unit}
            estimates={reveal.estimates}
            dropping={revealed?.id}
            className="shrink-0 px-[2cqmin] text-[2.2cqmin]"
          />
          <EstimateList
            reveal={reveal}
            unit={unit}
            columns={reveal.estimates.length > 4 ? 2 : 1}
            className="min-h-0 flex-1 overflow-hidden text-[2.4cqmin]"
          />
          <p className="shrink-0 text-center text-[2.6cqmin] font-semibold">
            {reveal.winners.length === 0
              ? 'Niemand hat geschätzt.'
              : `Punkte für ${reveal.winners.map((team) => `Team ${TEAM_NAMES[team]}`).join(' und ')}`}{' '}
            · {pointsOfBothTeams(reveal.points)}
          </p>
          <p className="shrink-0 truncate text-center text-[1.8cqmin] text-muted-foreground">
            Quelle: {reveal.source} ({reveal.asOf})
          </p>
        </>
      ) : (
        <PlayersEstimating
          view={view}
          className="flex-1 content-center justify-center font-display text-[4cqmin] tracking-wide uppercase"
        />
      )}
    </div>
  )
}
