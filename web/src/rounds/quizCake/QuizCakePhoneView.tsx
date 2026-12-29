import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import type { QuizCakeView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { AnswerOptions } from '@/rounds/quizCake/AnswerOptions'
import { Cake, PieceColour } from '@/rounds/quizCake/Cake'
import {
  missingPieces,
  pointsOfBothTeams,
  resultLine,
  stakeLine,
  TEAM_NAMES,
  TEAMS,
} from '@/rounds/quizCake/quizCakeText'
import type { PhoneViewProps } from '@/rounds/roundTypes'

export function QuizCakePhoneView(props: PhoneViewProps) {
  const view = props.content as QuizCakeView
  switch (view.phase) {
    case 'voting':
      return <Vote {...props} view={view} />
    case 'choosing':
      return <TopicChoice {...props} view={view} />
    case 'over':
      return (
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 text-center">
          <Cakes view={view} />
          <p className="font-semibold">
            Punkte dieser Runde: {pointsOfBothTeams(view.roundPoints)}
          </p>
        </div>
      )
    default:
      return <Question {...props} view={view} />
  }
}

type PhaseProps = PhoneViewProps & { view: QuizCakeView }

function Vote({ view, allowedActions, act, problem }: PhaseProps) {
  const vote = view.vote!
  const open = allowedActions.includes('SUGGEST')
  const full = vote.own.length >= vote.most
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 md:gap-4">
      <p className="text-center text-sm leading-tight md:text-xl">
        {open
          ? `Welche Themen wollt ihr? Wähle bis zu ${vote.most}. Die sechs beliebtesten kommen in die Torte.`
          : 'Deine Wahl steht. Gleich geht es los.'}
      </p>
      <ul className="grid grid-cols-2 gap-1 text-sm sideways:grid-cols-3 md:grid-cols-4 md:gap-2 md:text-lg lg:grid-cols-5">
        {vote.topics.map(({ name, wishes }, topic) => {
          const wished = vote.own.includes(topic)
          return (
            <li key={name} data-stage-spot={open ? `topic-${topic}` : undefined}>
              <button
                type="button"
                aria-pressed={wished}
                disabled={!open || (full && !wished)}
                onClick={() => act('SUGGEST', { choice: topic })}
                className={cn(
                  'flex h-full w-full items-center justify-between gap-1 px-2 py-1 text-left leading-tight disabled:cursor-default md:py-2',
                  wished ? 'panel-lit' : 'panel-quiet',
                )}
              >
                <span className="min-w-0 wrap-anywhere">{name}</span>
                {wishes > 0 && (
                  <span className="shrink-0 text-gold" aria-label={`${wishes} Stimmen`}>
                    ♥{wishes}
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>
      <p className="text-center text-sm text-(--lamp-lit) max-md:hidden md:text-lg">
        {view.finished.length} von {view.players.length} sind fertig
      </p>
      {problem && <Problem>{problem}</Problem>}
      {open && (
        <Button
          data-stage-spot="done"
          className="md:mx-auto md:px-12"
          onClick={() => act('ANSWER')}
        >
          Fertig
        </Button>
      )}
    </div>
  )
}

function TopicChoice({ view, allowedActions, act, problem }: PhaseProps) {
  const mayChoose = allowedActions.includes('ANSWER')
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-3 text-center">
      <p className="text-xl leading-tight font-bold md:text-3xl">
        {mayChoose ? `${view.chooser}, wähle ein Thema!` : `${view.chooser} wählt ein Thema …`}
      </p>
      <Cakes view={view} onStage={mayChoose} />
      {mayChoose && (
        <ul className="grid grid-cols-2 gap-2 sideways:grid-cols-3 md:grid-cols-3 md:text-xl">
          {missingPieces(view).map((piece) => (
            <li key={piece} data-stage-spot={`piece-${piece}`}>
              <button
                type="button"
                onClick={() => act('ANSWER', { choice: piece })}
                className="panel-quiet flex h-full min-h-11 w-full cursor-pointer items-center gap-2 px-3 py-2 text-left leading-tight font-semibold hover:brightness-110"
              >
                <PieceColour piece={piece} />
                <span className="min-w-0 wrap-anywhere">{view.topics[piece]}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {problem && <Problem>{problem}</Problem>}
    </div>
  )
}

function Question({ view, allowedActions, act, problem }: PhaseProps) {
  const mayAnswer = allowedActions.includes('ANSWER')
  const { reveal } = view
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 md:gap-3">
      <p className="flex items-center justify-center gap-2 text-center text-sm md:text-xl">
        <PieceColour piece={view.topic!} />
        {stakeLine(view)}
      </p>
      <h2
        className={cn(
          'text-center leading-tight font-bold wrap-anywhere',
          reveal ? 'text-lg md:text-2xl' : 'text-2xl md:text-3xl',
        )}
      >
        {view.question}
      </h2>
      <AnswerOptions
        view={view}
        onChoose={mayAnswer ? (option) => act('ANSWER', { choice: option }) : undefined}
        className="md:grid-cols-2 md:text-xl"
      />
      {problem && <Problem>{problem}</Problem>}
      {reveal && (
        <>
          <p
            role="status"
            className="text-center text-lg leading-tight font-bold text-gold md:text-2xl"
          >
            {resultLine(view)}
          </p>
          <p className="text-center text-sm text-muted-foreground">
            Punkte dieser Frage: {pointsOfBothTeams(reveal.points)}
          </p>
        </>
      )}
    </div>
  )
}

/** `onStage`: the 3D show draws them beside the topics to choose. */
function Cakes({ view, onStage = false }: { view: QuizCakeView; onStage?: boolean }) {
  return (
    <div className="flex justify-center gap-8 md:gap-16">
      {TEAMS.map((team) => (
        <figure
          key={team}
          data-stage-spot={onStage ? `cake-${team}` : undefined}
          className="flex flex-col items-center gap-1"
        >
          <Cake view={view} team={team} className="size-24 sideways:size-16 md:size-40" />
          <figcaption className="text-sm md:text-lg">
            {TEAM_NAMES[team]} {view.cakes[team]?.length ?? 0} von {view.topics.length}
          </figcaption>
        </figure>
      ))}
    </div>
  )
}
