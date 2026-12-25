import { useEffect } from 'react'
import type { AdminLogEntryView } from '@/generated/messages'
import { CARD } from '@/pages/siteAdmin/card'
import { Section } from '@/pages/siteAdmin/parts'

const MOMENT = new Intl.DateTimeFormat('de-DE', { dateStyle: 'short', timeStyle: 'short' })
const REFRESH_MILLIS = 15_000

export function AdminLog({
  entries,
  connected,
  onShowAdminLog,
}: {
  entries?: AdminLogEntryView[]
  connected: boolean
  onShowAdminLog: () => void
}) {
  useEffect(() => {
    if (!connected) return
    onShowAdminLog()
    const refreshing = setInterval(onShowAdminLog, REFRESH_MILLIS)
    return () => clearInterval(refreshing)
  }, [connected, onShowAdminLog])

  return (
    <Section title="Protokoll">
      <p className="text-muted-foreground">
        Alle Eingriffe der letzten 90 Tage, die neuesten zuerst.
      </p>
      {entries?.length === 0 && <p>Noch gibt es keine Einträge.</p>}
      {entries && entries.length > 0 && (
        <ol aria-label="Einträge" className={`flex flex-col divide-y ${CARD}`}>
          {entries.map((entry, index) => (
            <li
              key={`${entry.at}-${index}`}
              className="grid gap-x-6 gap-y-1 py-2 text-sm lg:grid-cols-[9rem_12rem_1fr]"
            >
              <time className="text-muted-foreground tabular-nums">{MOMENT.format(entry.at)}</time>
              <span className="min-w-0 font-semibold break-words">{entry.actor}</span>
              <span className="min-w-0 break-words">{entry.text}</span>
            </li>
          ))}
        </ol>
      )}
    </Section>
  )
}
