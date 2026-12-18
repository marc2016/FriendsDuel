import {
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import { Problem } from '@/components/Problem'
import {
  caretAfterDigits,
  digitsBefore,
  digitsFromInput,
  groupDigits,
} from '@/components/numberText'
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
  kind?: 'text' | 'number'
}

export function AnswerField({
  placeholder,
  maxLength,
  view,
  onSubmit,
  problem,
  label = 'Antwort',
  submitLabel = 'Abschicken',
  kind = 'text',
}: AnswerFieldProps) {
  const [text, setText] = useState('')
  const input = useRef<HTMLInputElement>(null)
  // In a number field: how many digits stand in front of the caret after the last change.
  const caretDigits = useRef<number | null>(null)
  const isNumber = kind === 'number'
  const [, keepCaret] = useReducer((renders: number) => renders + 1, 0)

  useLayoutEffect(() => {
    const field = input.current
    if (caretDigits.current === null || field === null || document.activeElement !== field) {
      return
    }
    const caret = caretAfterDigits(field.value, caretDigits.current)
    caretDigits.current = null
    field.setSelectionRange(caret, caret)
  })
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

  function changeNumber(event: ChangeEvent<HTMLInputElement>) {
    const raw = event.target.value
    const digits = digitsFromInput(raw)
    const caret = event.target.selectionStart ?? raw.length
    if (digits === null || digits.length > maxLength) {
      // Rejected: React puts the old value back, and the caret goes back where it was.
      const shown = groupDigits(text)
      caretDigits.current = digitsBefore(shown, caret - (raw.length - shown.length))
      keepCaret()
      return
    }
    // Leading zeros that were dropped stood in front of the caret.
    const dropped = raw.replace(/\D/g, '').length - digits.length
    caretDigits.current = Math.max(0, digitsBefore(raw, caret) - dropped)
    setText(digits)
  }

  // Backspace right behind a point and Delete right in front of it act on the neighbouring
  // digit: the caret moves past the point first, and the browser then deletes the digit.
  function skipPoint(event: KeyboardEvent<HTMLInputElement>) {
    const field = event.currentTarget
    const { selectionStart: start, selectionEnd: end, value } = field
    if (start === null || start !== end) {
      return
    }
    if (event.key === 'Backspace' && value[start - 1] === '.') {
      field.setSelectionRange(start - 1, start - 1)
    } else if (event.key === 'Delete' && value[start] === '.') {
      field.setSelectionRange(start + 1, start + 1)
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    setSent({ text, view, cleared: false })
    onSubmit(text)
  }

  return (
    <form onSubmit={submit} className="flex w-full flex-col gap-2">
      <div className="flex gap-2">
        {isNumber ? (
          <Input
            ref={input}
            aria-label={label}
            placeholder={placeholder}
            type="text"
            inputMode="numeric"
            value={groupDigits(text)}
            onChange={changeNumber}
            onKeyDown={skipPoint}
            autoComplete="off"
          />
        ) : (
          <Input
            aria-label={label}
            placeholder={placeholder}
            maxLength={maxLength}
            value={text}
            onChange={(event) => setText(event.target.value)}
            autoComplete="off"
          />
        )}
        <Button type="submit" size="lg">
          {submitLabel}
        </Button>
      </div>
      {problem && <Problem>{problem}</Problem>}
    </form>
  )
}
