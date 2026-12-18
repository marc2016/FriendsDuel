import type { EstimationDuelView } from '@/generated/messages'
import { EstimateList } from '@/rounds/estimationDuel/EstimateList'
import { NumberLine } from '@/rounds/estimationDuel/NumberLine'
import { PlayersEstimating } from '@/rounds/estimationDuel/PlayersEstimating'
import { pointsOfBothTeams, shownNumber, TEAM_NAMES } from '@/rounds/estimationDuel/numbers'
import type { PhoneViewProps } from '@/rounds/roundTypes'

export function EstimationDuelPhoneView({ content }: PhoneViewProps) {
  const view = content as EstimationDuelView
  if (view.questionCount === 0) {
    return <p>Der Katalog hatte keine Frage für diese Runde.</p>
  }
  const { reveal, unit } = view
  return (
    <div className="flex flex-col gap-3">
      <p className="text-[0.875em] text-muted-foreground">
        Frage {view.questionNumber} von {view.questionCount}
        {unit && <> · Einheit: {unit}</>}
      </p>
      <h2 className="text-[1.25em] font-extrabold wrap-anywhere">{view.question}</h2>
      {view.ownEstimate !== null && (
        <p className="font-semibold">
          Deine Schätzung: {shownNumber(view.ownEstimate, unit)}
          {unit && unit !== 'Jahr' ? ` ${unit}` : ''}
        </p>
      )}
      {reveal ? (
        <>
          <p className="panel-lit rounded-lg px-[0.75em] py-[0.25em] text-center">
            Richtig:{' '}
            <strong className="font-display text-gold">{shownNumber(reveal.answer, unit)}</strong>
            {unit && unit !== 'Jahr' ? ` ${unit}` : ''}
          </p>
          <NumberLine
            answer={reveal.answer}
            unit={unit}
            estimates={reveal.estimates}
            className="text-[0.75em]"
          />
          <EstimateList reveal={reveal} unit={unit} />
          <p className="text-[0.875em]">
            {reveal.winners.length === 0
              ? 'Niemand hat geschätzt.'
              : `Am nächsten: ${reveal.winners.map((team) => `Team ${TEAM_NAMES[team]}`).join(' und ')}`}{' '}
            · Punkte dieser Frage: {pointsOfBothTeams(reveal.points)}
          </p>
          <p className="text-[0.75em] text-muted-foreground">
            Quelle: {reveal.source} ({reveal.asOf})
          </p>
        </>
      ) : (
        <>
          <p className="font-semibold">Geschätzt</p>
          <PlayersEstimating view={view} />
        </>
      )}
      <p className="font-semibold">Punkte dieser Runde: {pointsOfBothTeams(view.roundPoints)}</p>
    </div>
  )
}
