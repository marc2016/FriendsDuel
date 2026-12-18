import { AnswerField } from '@/components/AnswerField'
import { Button } from '@/components/ui/button'
import type { Act, RoundContent } from '@/rounds/roundTypes'

type OwnTurnProps = {
  questionsLeft: number
  view: RoundContent
  act: Act
  problem?: string
}

export function OwnTurn({ questionsLeft, view, act, problem }: OwnTurnProps) {
  if (questionsLeft === 0) {
    return <p className="font-semibold">Letzter Tipp: Schreib deinen Tipp in das Feld.</p>
  }
  return (
    <>
      <p className="font-semibold">noch {questionsLeft} Fragen</p>
      <Button onClick={() => act('ANSWER', { choice: 1 })}>Frage gestellt</Button>
      <AnswerField
        label="Tipp"
        placeholder="Dein Tipp"
        maxLength={60}
        submitLabel="Tipp abgeben"
        view={view}
        onSubmit={(text) => act('ANSWER', { choice: 2, text })}
        problem={problem}
      />
    </>
  )
}
