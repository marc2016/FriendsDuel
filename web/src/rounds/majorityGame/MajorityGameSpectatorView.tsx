import type { MajorityGameView } from '@/generated/messages'
import { AnswerBars } from '@/rounds/majorityGame/AnswerBars'
import { MergedFlash } from '@/rounds/majorityGame/MergedFlash'
import { PlayersAnswering } from '@/rounds/majorityGame/PlayersAnswering'
import type { SpectatorViewProps } from '@/rounds/roundTypes'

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
    <div className="relative flex h-full w-full flex-col gap-[2cqmin] overflow-hidden p-[2cqmin]">
      <p className="stage-caption text-[3cqmin] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
        Frage {view.questionNumber} von {view.questionCount}
      </p>
      <h2 className="panel line-clamp-3 shrink-0 rounded-[2cqmin] px-[3cqmin] py-[1.4cqmin] text-center font-display text-[5.6cqmin] leading-[1.15] wrap-anywhere text-foreground">
        {view.question}
      </h2>
      {view.reveal ? <AnswerBars reveal={view.reveal} /> : <PlayersAnswering view={view} />}
      <MergedFlash />
    </div>
  )
}
