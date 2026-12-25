import type { WhoAmIEntry } from '@/generated/messages'
import { entryText } from '@/rounds/whoAmI/entryText'

type HistoryProps = {
  label: string
  entries: WhoAmIEntry[]
  className?: string
  entryClassName?: string
}

export function History({ label, entries, className, entryClassName }: HistoryProps) {
  return (
    <ol aria-label={label} className={className}>
      {entries.map((entry, index) => (
        <li key={index} className={entryClassName}>
          {entryText(entry)}
        </li>
      ))}
    </ol>
  )
}

// On the phone the history gets a visible caption, as the lists there stand one below the other.
export function CaptionedHistory({ label, entries }: { label: string; entries: WhoAmIEntry[] }) {
  if (entries.length === 0) {
    return null
  }
  return (
    <div className="flex flex-col gap-1">
      <h3 aria-hidden className="text-[0.875em] font-semibold text-muted-foreground">
        {label}
      </h3>
      <History
        label={label}
        entries={entries}
        className="latest-on-phones flex flex-col gap-1"
        entryClassName="panel-quiet rounded-lg px-[0.75em] py-[0.25em] wrap-anywhere"
      />
    </div>
  )
}
