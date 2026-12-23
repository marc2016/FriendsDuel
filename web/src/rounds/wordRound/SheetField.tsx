import { useId, useState } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ProblemNote } from '@/rounds/wordRound/ProblemNote'

type SheetFieldProps = {
  category: string
  saved: string
  problem?: string
  disabled: boolean
  onSend: (text: string) => void
}

export function SheetField({ category, saved, problem, disabled, onSend }: SheetFieldProps) {
  const [sent, setSent] = useState(saved)
  const [value, setValue] = useState(saved)
  const [previousProblem, setPreviousProblem] = useState(problem)
  if (problem !== previousProblem) {
    setPreviousProblem(problem)
    if (problem) {
      setValue(saved)
      setSent(saved)
    }
  }
  const fieldId = useId()
  const savedId = useId()
  const problemId = useId()
  const showsSaved = saved !== '' && value === saved
  const describedBy = [showsSaved && savedId, problem && problemId].filter(Boolean).join(' ')
  const send = (text: string) => {
    if (text !== sent) {
      setSent(text)
      onSend(text)
    }
  }
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-2">
        <Label htmlFor={fieldId} className="font-display tracking-wide text-gold uppercase">
          {category}
        </Label>
        {showsSaved && (
          <span id={savedId} className="text-[0.875em] text-gold">
            ✓ Gespeichert
          </span>
        )}
      </div>
      <Input
        id={fieldId}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        disabled={disabled}
        aria-describedby={describedBy || undefined}
        onBlur={() => send(value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            send(value)
          }
        }}
      />
      <ProblemNote id={problemId} problem={problem} />
    </div>
  )
}
