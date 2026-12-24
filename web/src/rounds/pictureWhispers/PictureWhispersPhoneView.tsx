import type { PictureWhispersView } from '@/generated/messages'
import { headline } from '@/rounds/pictureWhispers/chainTexts'
import { DescribeTask } from '@/rounds/pictureWhispers/DescribeTask'
import { DrawTask } from '@/rounds/pictureWhispers/DrawTask'
import { FinishedTask } from '@/rounds/pictureWhispers/FinishedTask'
import { SentenceChoice } from '@/rounds/pictureWhispers/SentenceChoice'
import { ShownChain } from '@/rounds/pictureWhispers/ShownChain'
import type { PhoneViewProps } from '@/rounds/roundTypes'

export function PictureWhispersPhoneView({
  content,
  allowedActions,
  act,
  problem,
  teams = [],
}: PhoneViewProps) {
  const view = content as PictureWhispersView
  const { phase, offer, passNumber, task, chain } = view
  // The platform takes no empty text; without any the server knows that nothing is left.
  const inPass = (text: string) =>
    text === '' ? { choice: passNumber } : { choice: passNumber, text }
  const you = teams.flatMap(({ players }) => players).find(({ self }) => self)?.nickname
  if (offer) {
    return (
      <SentenceChoice
        offer={offer}
        onChoose={(choice) => act('SUGGEST', { choice })}
        problem={problem}
      />
    )
  }
  if (chain) {
    const mayVote = phase === 'VOTING' && allowedActions.includes('SUGGEST')
    return (
      <ShownChain
        view={view}
        chain={chain}
        onVote={mayVote ? (choice) => act('SUGGEST', { choice }) : undefined}
        problem={problem}
      />
    )
  }
  if (task?.done) {
    return <FinishedTask task={task} />
  }
  if (task?.strokes) {
    return (
      <DescribeTask
        key={passNumber}
        task={task}
        you={you}
        onDraft={(text) => act('SUGGEST', inPass(text))}
        onDone={(text) => act('ANSWER', inPass(text))}
        problem={problem}
      />
    )
  }
  if (task) {
    return (
      <DrawTask
        key={passNumber}
        task={task}
        passNumber={passNumber}
        you={you}
        onDraw={(text) => act('DRAW', inPass(text))}
        problem={problem}
      />
    )
  }
  return (
    <p className="text-center md:text-lg">
      {phase === 'OVER' ? headline(view) : 'Die anderen zeichnen und schreiben gerade.'}
    </p>
  )
}
