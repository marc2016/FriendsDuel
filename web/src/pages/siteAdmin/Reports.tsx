import { useState } from 'react'
import { Button } from '@/components/ui/button'
import type { ContentAddress } from '@/connection/useContentDesk'
import type { ReportKind, ReportsView, ReportView } from '@/generated/messages'
import { CARD } from '@/pages/siteAdmin/card'
import { Detail, Section } from '@/pages/siteAdmin/parts'

const MOMENT = new Intl.DateTimeFormat('de-DE', { dateStyle: 'short', timeStyle: 'short' })

// Its films come from TMDB, so there is nothing to edit.
const POSTERS = 'posterRound'

const KINDS: Record<ReportKind, string> = {
  WRONG_CONTENT: 'Falsche Frage oder Antwort',
  NOT_WORKING: 'Etwas funktioniert nicht',
  OTHER: 'Etwas anderes',
}

export type ReportControls = {
  onSettleReport: (id: number, done: boolean) => void
}

/** What players have reported (issue 343), the open reports first. */
export function Reports({
  reports,
  connected,
  onSettleReport,
  onEditEntry,
}: ReportControls & {
  reports?: ReportsView
  connected: boolean
  onEditEntry: (address: ContentAddress) => void
}) {
  const [showsDone, setShowsDone] = useState(false)
  const shown = reports?.reports.filter((report) => (report.doneAt !== null) === showsDone)

  return (
    <Section title="Meldungen">
      <p className="text-muted-foreground">
        Was Spieler im Raum gemeldet haben. Erledigte Meldungen verschwinden nach 90 Tagen.
      </p>
      <div role="group" aria-label="Meldungen filtern" className="flex flex-wrap gap-2">
        {[false, true].map((done) => (
          <Button
            key={String(done)}
            variant={done === showsDone ? 'default' : 'secondary'}
            aria-pressed={done === showsDone}
            onClick={() => setShowsDone(done)}
          >
            {done ? 'Erledigt' : `Offen${reports ? ` (${reports.open})` : ''}`}
          </Button>
        ))}
      </div>
      {shown?.length === 0 && (
        <p>{showsDone ? 'Noch ist keine Meldung erledigt.' : 'Gerade ist nichts offen.'}</p>
      )}
      {!showsDone && reports && shown && shown.length < reports.open && (
        <p>
          Gezeigt werden die neuesten {shown.length}. Ältere folgen, sobald diese erledigt sind.
        </p>
      )}
      {shown && shown.length > 0 && (
        <ul aria-label="Meldungen" className="grid items-start gap-4 xl:grid-cols-2">
          {shown.map((report) => (
            <Report
              key={report.id}
              report={report}
              connected={connected}
              onSettle={(done) => onSettleReport(report.id, done)}
              onEditEntry={onEditEntry}
            />
          ))}
        </ul>
      )}
    </Section>
  )
}

function Report({
  report,
  connected,
  onSettle,
  onEditEntry,
}: {
  report: ReportView
  connected: boolean
  onSettle: (done: boolean) => void
  onEditEntry: (address: ContentAddress) => void
}) {
  const done = report.doneAt !== null
  const { game } = report
  return (
    <li className={`flex min-w-0 flex-col gap-3 ${CARD}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="font-semibold">{KINDS[report.kind]}</h3>
        <time className="text-sm text-muted-foreground tabular-nums">
          {MOMENT.format(report.at)}
        </time>
      </div>
      {report.message && (
        <p className="border-l-4 border-gold pl-3 break-words whitespace-pre-line">
          {report.message}
        </p>
      )}
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm">
        {report.gameName && <Detail term="Spiel">{report.gameName}</Detail>}
        {report.entriesHidden && (
          <Detail term="Im Spiel">Wird gezeigt, sobald die Runde vorbei ist.</Detail>
        )}
        {report.entries.length > 0 && (
          <Detail term="Im Spiel">
            <ul className="flex flex-col gap-1">
              {report.entries.map((entry) => (
                <li key={entry.id}>
                  {entry.text}{' '}
                  <span className="font-normal text-muted-foreground">({entry.id})</span>
                  {game && game !== POSTERS && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="my-1 flex"
                      onClick={() => onEditEntry({ game, entry: entry.id })}
                    >
                      Eintrag bearbeiten
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          </Detail>
        )}
        <Detail term="Von">
          {report.nickname} in Raum {report.room}
        </Detail>
        {report.device && <Detail term="Gerät">{report.device}</Detail>}
        <Detail term="Version">{report.version}</Detail>
        {report.doneAt !== null && (
          <Detail term="Erledigt">
            {MOMENT.format(report.doneAt)} von {report.doneBy}
          </Detail>
        )}
      </dl>
      <Button
        variant="secondary"
        className="self-start"
        disabled={!connected}
        onClick={() => onSettle(!done)}
      >
        {done ? 'Wieder öffnen' : 'Als erledigt markieren'}
      </Button>
    </li>
  )
}
