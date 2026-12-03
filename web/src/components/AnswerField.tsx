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
  const [sent, setSent] = useState<{ text: string; view: unknown; cleared: boolean } | null>(null)

  // A sent answer counts as taken once the round shows a new view. That view may come from
  // somebody else's action, so a rejection right after it brings the cleared text back.
  if (sent && problem) {
    setSent(null)
    if (sent.cleared && text === '') {
      setText(sent.text)
    }
  } else if (sent?.cleared && sent.view !== view) {
    setSent(null)
  } else if (sent && sent.view !== view) {
    setSent({ ...sent, view, cleared: true })
    setText('')
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    setSent({ text, view, cleared: false })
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
