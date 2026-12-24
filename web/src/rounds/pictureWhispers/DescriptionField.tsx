import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const LONGEST_DESCRIPTION = 80
const SEND_DRAFT_AFTER_MILLIS = 500

type DescriptionFieldProps = {
  /** What was typed so far, such as before the page was loaded again. */
  draft: string
  onDraft: (text: string) => void
  onDone: (text: string) => void
  problem?: string
}

/** The description with its draft, which the server keeps in case the time runs out. */
export function DescriptionField({ draft, onDraft, onDone, problem }: DescriptionFieldProps) {
  const [text, setText] = useState(draft)

  const sending = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const latest = useRef('')

  // Whoever types without a pause is sent as well, so that it counts when the time is up.
  const change = (changed: string) => {
    setText(changed)
    latest.current = changed.trim()
    sending.current ??= setTimeout(() => {
      sending.current = undefined
      onDraft(latest.current)
    }, SEND_DRAFT_AFTER_MILLIS)
  }

  const cancelDraft = () => {
    clearTimeout(sending.current)
    sending.current = undefined
  }
  useEffect(() => cancelDraft, [])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (text.trim() !== '') {
      cancelDraft()
    }
    onDone(text.trim())
  }

  return (
    <form onSubmit={submit} className="flex w-full min-w-0 flex-col gap-2 md:w-[min(34rem,40vw)]">
      <div className="flex flex-col gap-3 md:flex-row">
        <Input
          aria-label="Beschreibung"
          placeholder="Ich sehe …"
          maxLength={LONGEST_DESCRIPTION}
          value={text}
          onChange={(event) => change(event.target.value)}
          autoComplete="off"
        />
        <Button type="submit" size="lg">
          Fertig
        </Button>
      </div>
      {problem && <Problem>{problem}</Problem>}
    </form>
  )
}
