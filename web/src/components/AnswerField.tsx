import { useState, type FormEvent } from 'react'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

type AnswerFieldProps = {
  placeholder: string
  maxLength: number
  view: unknown
  onSubmit: (text: string) => void
  problem?: string
  label?: string
  submitLabel?: string
}

export function AnswerField({
  placeholder,
  maxLength,
  view,
  onSubmit,
  problem,
  label = 'Antwort',
  submitLabel = 'Abschicken',
}: AnswerFieldProps) {
  const [text, setText] = useState('')
  const [sentDuring, setSentDuring] = useState<{ view: unknown } | null>(null)

  // A sent answer was taken once the round shows a new view; a rejection keeps it for correcting.
  if (sentDuring && problem) {
    setSentDuring(null)
  } else if (sentDuring && sentDuring.view !== view) {
    setSentDuring(null)
    setText('')
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    setSentDuring({ view })
    onSubmit(text)
  }

  return (
    <form onSubmit={submit} className="flex w-full flex-col gap-2">
      <div className="flex gap-2">
        <Input
          aria-label={label}
          placeholder={placeholder}
          maxLength={maxLength}
          value={text}
          onChange={(event) => setText(event.target.value)}
          autoComplete="off"
        />
        <Button type="submit" size="lg">
          {submitLabel}
        </Button>
      </div>
      {problem && <Problem>{problem}</Problem>}
    </form>
  )
}
