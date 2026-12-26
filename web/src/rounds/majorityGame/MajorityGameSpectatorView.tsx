import { WallCaption, WallDone, WallQuestion } from '@/components/stage/WallTexts'
import type { MajorityGameView } from '@/generated/messages'
import { AnswerBars } from '@/rounds/majorityGame/AnswerBars'
import { MergedFlash } from '@/rounds/majorityGame/MergedFlash'
import { PlayersAnswering } from '@/rounds/majorityGame/PlayersAnswering'
import type { SpectatorViewProps } from '@/rounds/roundTypes'
import { UncoveredAnswers } from '@/rounds/suspense/UncoveredAnswers'

export function MajorityGameSpectatorView({ content }: SpectatorViewProps) {
  const view = content as MajorityGameView
  if (view.questionCount === 0) {
    return (
      <p className="m-auto text-center font-display text-[6cqmin]">
        Der Katalog hatte keine Frage für diese Runde.
      </p>
    )
  }
  return (
    <div className="relative flex h-full w-full flex-col gap-[2cqmin] overflow-hidden p-[2cqmin] wide-wall:gap-[1.5cqmin] wide-wall:px-[3cqmin] wide-wall:py-[1cqmin]">
      <WallCaption>
        Frage {view.questionNumber} von {view.questionCount}
      </WallCaption>
      <WallQuestion
        size={view.reveal || view.suspense ? 'heading' : 'asked'}
        className="text-[5.6cqmin]"
      >
        {view.question}
      </WallQuestion>
      {view.reveal ? (
        <AnswerBars reveal={view.reveal} />
      ) : view.suspense ? (
        <UncoveredAnswers suspense={view.suspense} label="Antworten" large />
      ) : (
        <>
          <PlayersAnswering view={view} />
          <WallDone done={view.answered.length} players={view.players.length} />
        </>
      )}
      <MergedFlash />
    </div>
  )
}
