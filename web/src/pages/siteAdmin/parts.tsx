import { useId, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { CARD } from '@/pages/siteAdmin/card'

export function Section({ title, children }: { title: string; children: ReactNode }) {
  const headingId = useId()
  return (
    <section aria-labelledby={headingId} className="flex min-w-0 flex-col gap-4">
      <h2 id={headingId} className="font-display text-xl tracking-wide uppercase">
        {title}
      </h2>
      {children}
    </section>
  )
}

export function Detail({ term, children }: { term: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-muted-foreground">{term}</dt>
      <dd className="min-w-0 font-semibold break-words tabular-nums">{children}</dd>
    </>
  )
}

export function Notice({ children }: { children: ReactNode }) {
  return (
    <p role="status" className={CARD}>
      {children}
    </p>
  )
}

export function SwitchCard({
  title,
  on,
  disabled,
  onSwitch,
  children,
}: {
  title: string
  on: boolean
  disabled?: boolean
  onSwitch: (on: boolean) => void
  children?: ReactNode
}) {
  const titleId = useId()
  return (
    <div className={`flex items-center justify-between gap-4 ${CARD}`}>
      <div className="flex min-w-0 flex-col gap-1">
        <p id={titleId} className="font-semibold">
          {title}
        </p>
        {children && <p className="text-sm text-muted-foreground">{children}</p>}
      </div>
      <Button
        role="switch"
        aria-checked={on}
        aria-labelledby={titleId}
        variant="secondary"
        disabled={disabled}
        onClick={() => onSwitch(!on)}
      >
        {on ? 'An' : 'Aus'}
      </Button>
    </div>
  )
}

export function Confirmation({
  question,
  confirm,
  onConfirm,
  onCancel,
}: {
  question: string
  confirm: string
  onConfirm: () => void
  onCancel: () => void
}) {
  const questionId = useId()
  return (
    <div role="alertdialog" aria-labelledby={questionId} className="flex flex-col gap-3">
      <p id={questionId}>{question}</p>
      <div className="flex flex-wrap gap-3">
        <Button variant="danger" onClick={onConfirm}>
          {confirm}
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          Abbrechen
        </Button>
      </div>
    </div>
  )
}
