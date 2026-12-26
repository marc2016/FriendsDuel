import {
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import { Microphone } from '@/components/Microphone'
import { Problem } from '@/components/Problem'
import {
  caretAfterDigits,
  digitsBefore,
  digitsFromInput,
  groupDigits,
} from '@/components/numberText'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { useSpokenAnswer } from '@/speech/useSpokenAnswer'
import { speaksAnswers } from '@/speech/voiceHabit'

export type VoiceInput = {
  /** Who writes down the recording, for the player to know where their voice goes. */
  service: string
  /** Whether the player has just buzzed: then the microphone opens at once for one who speaks. */
  atOnce: () => boolean
  /** Names the turn to answer. */
  turn: string
  longestMillis: () => number
}

type AnswerFieldProps = {
  placeholder: string
  maxLength: number
  view: unknown
  onSubmit: (text: string) => void
  problem?: string
  label?: string
  submitLabel?: string
  /** Names the button while the field is empty, where sending it empty means something of its own. */
  emptyLabel?: string
  /** Another way to send the same text, with a button of its own. */
  second?: { label: string; onSubmit: (text: string) => void }
  kind?: 'text' | 'number'
  /** Stands inside the field at its end. */
  unit?: string
  /** Fills its place with a large field; on a phone the button stands below it. */
  large?: boolean
  /** Lets the player speak the answer; what was understood is sent at once. */
  voice?: VoiceInput
}

const SPEAKING = {
  idle: '',
  opening: 'Einen Moment …',
  listening: 'Ich höre zu …',
  understanding: 'Ich schreibe mit …',
}

export function AnswerField({
  placeholder,
  maxLength,
  view,
  onSubmit,
  problem,
  label = 'Antwort',
  submitLabel = 'Abschicken',
  emptyLabel,
  second,
  kind = 'text',
  unit,
  large = false,
  voice,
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

  function send(through: (text: string) => void, answer = text) {
    setSent({ text: answer, view, cleared: false })
    through(answer)
  }

  const spoken = useSpokenAnswer({
    onAnswer: (understood) => {
      const answer = understood.slice(0, maxLength)
      setText(answer)
      send(onSubmit, answer)
    },
    atOnce: voice?.atOnce ?? (() => false),
    turn: voice?.turn ?? '',
    longestMillis: voice?.longestMillis ?? (() => 0),
  })
  const speaking = spoken.state !== 'idle'

  function submit(event: FormEvent) {
    event.preventDefault()
    if (speaking) {
      spoken.finish()
      return
    }
    send(onSubmit)
  }

  const fieldClass = large
    ? cn('h-16 px-4 md:h-18', text === '' ? 'text-xl' : 'text-4xl font-bold', unit && 'pr-[42%]')
    : undefined
  const besideMicrophone = voice && 'pr-14'
  const field = isNumber ? (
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
      className={fieldClass}
    />
  ) : (
    <Input
      aria-label={label}
      placeholder={placeholder}
      maxLength={maxLength}
      value={text}
      onChange={(event) => setText(event.target.value)}
      autoComplete="off"
      data-beside-microphone={voice && ''}
      className={cn(fieldClass, besideMicrophone)}
    />
  )
  const spokenField = (
    <p
      role="status"
      className={cn(
        'flex h-12 items-center rounded-md border border-ring bg-muted px-3 pr-14',
        large && 'h-16 px-4 pr-14 text-xl md:h-18',
      )}
    >
      <span className="motion-safe:animate-pulse">{SPEAKING[spoken.state]}</span>
    </p>
  )

  return (
    <form onSubmit={submit} className="flex w-full flex-col gap-2">
      <div className={cn('flex gap-2', large && 'answer-field-large flex-col gap-3 md:flex-row')}>
        <div className="relative min-w-0 flex-1">
          {speaking ? spokenField : field}
          {voice && (
            <button
              type="button"
              data-microphone
              aria-label={speaking ? 'Lieber tippen' : 'Antwort sprechen'}
              onClick={speaking ? spoken.typeInstead : spoken.speak}
              className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-md text-2xl text-gold outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {speaking ? '✕' : <Microphone className="h-7" />}
            </button>
          )}
          {unit && (
            <span className="pointer-events-none absolute inset-y-0 right-4 flex max-w-[38%] items-center text-right text-lg leading-tight text-muted-foreground">
              <span className="line-clamp-2 wrap-anywhere">{unit}</span>
            </span>
          )}
        </div>
        <Button
          type="submit"
          size="lg"
          disabled={speaking && spoken.state !== 'listening'}
          className={large ? 'h-14 text-2xl md:h-18 md:px-10' : undefined}
        >
          {speaking ? 'Fertig' : text === '' && emptyLabel ? emptyLabel : submitLabel}
        </Button>
        {second && (
          <Button
            type="button"
            variant="secondary"
            size="lg"
            disabled={text === ''}
            className={large ? 'h-14 text-2xl md:h-18 md:px-6' : undefined}
            onClick={() => send(second.onSubmit)}
          >
            {second.label}
          </Button>
        )}
      </div>
      {problem ? (
        <Problem>{problem}</Problem>
      ) : (
        spoken.failure && <Problem>{spoken.failure}</Problem>
      )}
      {voice && !speaking && !problem && !spoken.failure && !speaksAnswers() && (
        <p className="text-xs text-muted-foreground">
          Oder sprich ins Mikrofon. Die Aufnahme geht an {voice.service} und wird hier nicht
          gespeichert.
        </p>
      )}
    </form>
  )
}
