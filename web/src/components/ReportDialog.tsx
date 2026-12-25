import { Dialog } from 'radix-ui'
import { useId, useState, type FormEvent } from 'react'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import type { ReportKind } from '@/generated/messages'
import { DIALOG_PANEL_ON_WIDE_SCREENS } from '@/lib/dialogPanel'

const MAX_TEXT_LENGTH = 300

const KINDS: Record<ReportKind, string> = {
  WRONG_CONTENT: 'Eine Frage oder Antwort stimmt nicht',
  NOT_WORKING: 'Etwas funktioniert nicht',
  OTHER: 'Etwas anderes',
}

type ReportDialogProps = {
  /** Whether a question is in play that the report could be about. */
  aboutContent: boolean
  received: boolean
  problem?: string
  onSend: (kind: ReportKind, text: string, device: string) => void
  onClose: () => void
}

/** The form with which a player reports a problem to the super admin (issue 343). */
export function ReportDialog({
  aboutContent,
  received,
  problem,
  onSend,
  onClose,
}: ReportDialogProps) {
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-(--outline)/80" />
        <Dialog.Content
          aria-describedby={undefined}
          className={`settings-menu fixed inset-0 z-50 mx-auto flex w-full max-w-md flex-col gap-4 overflow-y-auto bg-background px-4 py-6 text-foreground md:max-w-xl ${DIALOG_PANEL_ON_WIDE_SCREENS}`}
        >
          <div className="flex items-center justify-between gap-2">
            <Dialog.Title className="min-w-0 font-display text-2xl tracking-wide uppercase min-[400px]:text-3xl">
              Problem melden
            </Dialog.Title>
            <Dialog.Close asChild>
              <Button variant="secondary">Schließen</Button>
            </Dialog.Close>
          </div>
          {received ? (
            <>
              <p role="status" className="rounded-lg border bg-card p-4 text-card-foreground">
                Danke, deine Meldung ist angekommen.
              </p>
              <Button size="lg" onClick={onClose}>
                Weiterspielen
              </Button>
            </>
          ) : (
            <ReportForm aboutContent={aboutContent} problem={problem} onSend={onSend} />
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function ReportForm({
  aboutContent,
  problem,
  onSend,
}: Pick<ReportDialogProps, 'aboutContent' | 'problem' | 'onSend'>) {
  const id = useId()
  const [kind, setKind] = useState<ReportKind>(aboutContent ? 'WRONG_CONTENT' : 'NOT_WORKING')
  const [text, setText] = useState('')
  const textOptional = kind === 'WRONG_CONTENT'
  const kinds = (Object.keys(KINDS) as ReportKind[]).filter(
    (one) => aboutContent || one !== 'WRONG_CONTENT',
  )

  function submit(event: FormEvent) {
    event.preventDefault()
    onSend(kind, text, thisDevice())
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <fieldset className="flex flex-col rounded-lg border bg-card p-3 text-card-foreground">
        <legend className="px-1 font-semibold">Was stimmt nicht?</legend>
        {kinds.map((one) => (
          <label key={one} className="flex min-h-11 items-center gap-3">
            <input
              type="radio"
              name={`${id}-kind`}
              checked={kind === one}
              onChange={() => setKind(one)}
              className="size-5 shrink-0 accent-(--primary)"
            />
            {KINDS[one]}
          </label>
        ))}
      </fieldset>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-text`}>
          {textOptional ? 'Was ist falsch? (freiwillig)' : 'Was ist passiert?'}
        </Label>
        <textarea
          id={`${id}-text`}
          rows={3}
          maxLength={MAX_TEXT_LENGTH}
          value={text}
          onChange={(event) => setText(event.target.value)}
          className="w-full resize-none rounded-md border border-input bg-muted px-3 py-2 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>
      {problem && <Problem>{problem}</Problem>}
      <Button type="submit" size="lg" disabled={!textOptional && text.trim() === ''}>
        Meldung senden
      </Button>
      <p className="text-sm text-muted-foreground">
        Das Spiel läuft weiter.
        {textOptional && ' Die Frage von eben hängt automatisch an.'} Der Betreiber sieht deinen
        Spitznamen, den Raum, das Spiel und dein Gerät.
      </p>
    </form>
  )
}

function thisDevice() {
  return `${window.innerWidth} × ${window.innerHeight}, ${navigator.userAgent}`
}
