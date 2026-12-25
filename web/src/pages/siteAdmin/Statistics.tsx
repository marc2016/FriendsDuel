import { useEffect, useState, type PointerEvent, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import type { GameUsageView, UsageDayView, UsageStatisticsView } from '@/generated/messages'
import { CARD } from '@/pages/siteAdmin/card'
import { Section } from '@/pages/siteAdmin/parts'
import { cn } from '@/lib/utils'

const PERIODS = [7, 30, 90]
const REFRESH_MILLIS = 60_000
const DAY = new Intl.DateTimeFormat('de-DE', { dateStyle: 'short' })
const SHORT_DAY = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'numeric' })
const WEEKDAY = new Intl.DateTimeFormat('de-DE', {
  weekday: 'short',
  day: 'numeric',
  month: 'numeric',
})
const NUMBER = new Intl.NumberFormat('de-DE')

type Measure = 'rooms' | 'players'

// Without a time, a day such as 2026-12-25 would be read as UTC and could show the day before.
function dateOf(day: string) {
  return new Date(`${day}T00:00`)
}

export function Statistics({
  usage,
  connected,
  onShowUsage,
}: {
  usage?: UsageStatisticsView
  connected: boolean
  onShowUsage: (days: number) => void
}) {
  const [days, setDays] = useState(30)
  useEffect(() => {
    if (!connected) return
    onShowUsage(days)
    const refreshing = setInterval(() => onShowUsage(days), REFRESH_MILLIS)
    return () => clearInterval(refreshing)
  }, [connected, days, onShowUsage])
  // The answer for the period chosen before may still be shown or on its way.
  const shown = usage?.days === days ? usage : undefined

  return (
    <div className="flex flex-col gap-8">
      <Section title="Statistik">
        <div role="group" aria-label="Zeitraum" className="flex flex-wrap gap-2">
          {PERIODS.map((period) => (
            <Button
              key={period}
              variant={period === days ? 'default' : 'secondary'}
              aria-pressed={period === days}
              onClick={() => setDays(period)}
            >
              {period} Tage
            </Button>
          ))}
        </div>
        {shown && <RoomsAndPlayers usage={shown} />}
      </Section>
      {shown && <GamesPlayed usage={shown} />}
    </div>
  )
}

function RoomsAndPlayers({ usage }: { usage: UsageStatisticsView }) {
  if (usage.countedSince === null) {
    return <p>Noch wurde nichts gezählt. Die Zählung beginnt mit dem nächsten neuen Raum.</p>
  }
  const daysWithRooms = usage.perDay.filter((day) => day.rooms > 0).reverse()
  return (
    <>
      <p className="text-muted-foreground">
        Gezählt seit {DAY.format(dateOf(usage.countedSince))}. Ein Raum zählt an dem Tag, an dem er
        eröffnet wurde. Spieler sind Plätze ohne Bots: Wer in zwei Räumen war, zählt zweimal.
      </p>
      <div className="grid gap-4 xl:grid-cols-2">
        <PerDay title="Räume" measure="rooms" days={usage.perDay} />
        <PerDay title="Spieler" measure="players" days={usage.perDay} />
      </div>
      {daysWithRooms.length > 0 && (
        <details className={CARD}>
          <summary className="cursor-pointer font-semibold">Zahlen je Tag</summary>
          <table className="mt-3 w-full max-w-md text-sm tabular-nums">
            <thead className="text-muted-foreground">
              <tr>
                <HeadCell first>Tag</HeadCell>
                <HeadCell>Räume</HeadCell>
                <HeadCell>Spieler</HeadCell>
              </tr>
            </thead>
            <tbody>
              {daysWithRooms.map((day) => (
                <tr key={day.day} className="border-t">
                  <th scope="row" className="py-2 text-left font-normal">
                    {WEEKDAY.format(dateOf(day.day))}
                  </th>
                  <NumberCell>{day.rooms}</NumberCell>
                  <NumberCell>{day.players}</NumberCell>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      )}
    </>
  )
}

function PerDay({
  title,
  measure,
  days,
}: {
  title: string
  measure: Measure
  days: UsageDayView[]
}) {
  const [pointedAt, setPointedAt] = useState<number>()
  const total = days.reduce((sum, day) => sum + day[measure], 0)
  const most = days.reduce((best, day) => (day[measure] > best[measure] ? day : best), days[0])
  const pointed = pointedAt === undefined ? undefined : days[pointedAt]

  // The whole column of a day answers, not only its bar, which may be low or missing.
  function point(event: PointerEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect()
    const column = Math.floor(((event.clientX - left) / width) * days.length)
    setPointedAt(Math.min(Math.max(column, 0), days.length - 1))
  }

  function valueOn(day: UsageDayView) {
    return `${WEEKDAY.format(dateOf(day.day))}: ${NUMBER.format(day[measure])}`
  }

  const highest = total === 0 ? 'Keine in diesem Zeitraum' : `Höchster Tag ${valueOn(most)}`
  return (
    <figure aria-label={`${title} pro Tag`} className={`flex min-w-0 flex-col gap-3 ${CARD}`}>
      <figcaption className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <span className="flex flex-col">
          <span className="text-sm text-muted-foreground">{title}</span>
          <span className="font-display text-3xl text-gold tabular-nums">
            {NUMBER.format(total)}
          </span>
        </span>
        <span className="text-sm tabular-nums">{pointed ? valueOn(pointed) : highest}</span>
      </figcaption>
      <div
        aria-hidden
        data-testid={`${measure}-bars`}
        className="flex h-32 items-end border-b"
        onPointerMove={point}
        onPointerDown={point}
        onPointerLeave={() => setPointedAt(undefined)}
      >
        {days.map((day, index) => (
          <span
            key={day.day}
            className={cn(
              'flex h-full flex-1 items-end',
              days.length > 30 ? 'px-px sm:px-0.5' : 'px-0.5',
              index === pointedAt && 'bg-muted',
            )}
          >
            <span
              className="w-full bg-gold"
              style={{
                height: `${total === 0 ? 0 : (day[measure] / most[measure]) * 100}%`,
                minHeight: day[measure] > 0 ? 2 : 0,
              }}
            />
          </span>
        ))}
      </div>
      <div aria-hidden className="flex justify-between text-sm text-muted-foreground tabular-nums">
        <span>{SHORT_DAY.format(dateOf(days[0].day))}</span>
        <span>heute</span>
      </div>
    </figure>
  )
}

function GamesPlayed({ usage }: { usage: UsageStatisticsView }) {
  return (
    <Section title="Gespielte Spiele">
      {usage.games.length === 0 ? (
        <p>In diesem Zeitraum wurde noch kein Spiel beendet.</p>
      ) : (
        <>
          <p className="text-muted-foreground">
            Übersprungen hat der Raum-Admin. Abgebrochen heißt: Der Raum wurde geschlossen oder
            blieb 24 Stunden leer, während das Spiel lief.
          </p>
          <div className={CARD}>
            <table aria-label="Gespielte Spiele" className="w-full text-sm tabular-nums">
              <thead className="text-xs text-muted-foreground sm:text-sm">
                <tr>
                  <HeadCell first>Spiel</HeadCell>
                  <HeadCell>Zu Ende gespielt</HeadCell>
                  <HeadCell>Über&shy;sprungen</HeadCell>
                  <HeadCell>Abge&shy;brochen</HeadCell>
                </tr>
              </thead>
              <tbody>
                {usage.games.map((game) => (
                  <GameRow key={game.id} game={game} />
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {usage.unplayedGames.length > 0 && (
        <details className={CARD}>
          <summary className="cursor-pointer font-semibold">
            Nicht gespielt ({usage.unplayedGames.length})
          </summary>
          <p className="mt-3 text-sm">{usage.unplayedGames.join(', ')}</p>
        </details>
      )}
    </Section>
  )
}

function GameRow({ game }: { game: GameUsageView }) {
  return (
    <tr className="border-t">
      <th scope="row" className="py-2 text-left font-semibold break-words hyphens-auto">
        {game.name}
      </th>
      <NumberCell>{game.finished}</NumberCell>
      <NumberCell>{game.skipped}</NumberCell>
      <NumberCell>{game.abandoned}</NumberCell>
    </tr>
  )
}

function HeadCell({ first, children }: { first?: boolean; children: ReactNode }) {
  return (
    <th
      scope="col"
      className={cn('pb-2 align-bottom font-normal', first ? 'text-left' : 'pl-3 text-right')}
    >
      {children}
    </th>
  )
}

function NumberCell({ children }: { children: number }) {
  return <td className="py-2 pl-3 text-right">{NUMBER.format(children)}</td>
}
