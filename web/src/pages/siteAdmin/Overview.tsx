import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import type {
  RoomPhase,
  RoomSeatView,
  RoomSummaryView,
  ServerStatusView,
  SiteGameView,
  Team,
} from '@/generated/messages'
import { CARD } from '@/pages/siteAdmin/card'
import { Confirmation, Detail, Section } from '@/pages/siteAdmin/parts'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'

const STAGES: Record<RoomPhase, string> = {
  LOBBY: 'Lobby',
  VOTE: 'Abstimmung',
  ROUND: 'Runde läuft',
  ROUND_BREAK: 'Rundenpause',
  RESULT: 'Ergebnis',
}
const TEAMS: Record<Team, string> = { RED: 'Team Rot', BLUE: 'Team Blau' }

const MOMENT = new Intl.DateTimeFormat('de-DE', { dateStyle: 'short', timeStyle: 'short' })
const WHOLE_NUMBER = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 })

const REFRESH_MILLIS = 15_000
const MINUTE = 60_000
const IDLE_MINUTES = 10

export type RoomControls = {
  onCloseRoom: (code: string) => void
  onAppointRoomAdmin: (code: string, nickname: string) => void
  onRemovePlayer: (code: string, nickname: string) => void
  onPauseRoom: (code: string) => void
  onResumeRoom: (code: string) => void
}

function byOpening(one: RoomSummaryView, other: RoomSummaryView) {
  return one.openedAt - other.openedAt || one.code.localeCompare(other.code)
}

function useNow() {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const ticking = setInterval(() => setNow(Date.now()), REFRESH_MILLIS)
    return () => clearInterval(ticking)
  }, [])
  return now
}

export function Overview({
  rooms,
  games,
  connected,
  status,
  onShowServerStatus,
  ...roomControls
}: RoomControls & {
  rooms: RoomSummaryView[]
  games: SiteGameView[]
  connected: boolean
  status?: ServerStatusView
  onShowServerStatus: () => void
}) {
  const now = useNow()
  useEffect(() => {
    if (!connected) return
    onShowServerStatus()
    const refreshing = setInterval(onShowServerStatus, REFRESH_MILLIS)
    return () => clearInterval(refreshing)
  }, [connected, onShowServerStatus])

  return (
    <div className="flex flex-col gap-8">
      <Status rooms={rooms} status={status} now={now} />
      <Section title="Räume">
        {rooms.length === 0 && <p className="text-muted-foreground">Gerade gibt es keine Räume.</p>}
        <div className="grid items-start gap-4 xl:grid-cols-2">
          {[...rooms].sort(byOpening).map((room) => (
            <RoomCard key={room.code} room={room} games={games} now={now} {...roomControls} />
          ))}
        </div>
      </Section>
    </div>
  )
}

function runningFor(millis: number) {
  const minutes = Math.max(0, Math.floor(millis / MINUTE))
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  if (days > 0) return days === 1 ? '1 Tag' : `${days} Tage`
  return hours > 0 ? `${hours} Std.` : `${minutes} Min.`
}

function Status({
  rooms,
  status,
  now,
}: {
  rooms: RoomSummaryView[]
  status?: ServerStatusView
  now: number
}) {
  const connectedPlayers = rooms
    .flatMap((room) => room.seats)
    .filter((seat) => seat.connected && !seat.bot).length
  return (
    <Section title="Server">
      <dl className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Tile term="Räume offen">{rooms.length}</Tile>
        <Tile term="Spieler verbunden">{connectedPlayers}</Tile>
        <Tile term="Konten">{status?.accounts ?? '–'}</Tile>
        <Tile term="Läuft seit">{status ? runningFor(now - status.startedAt) : '–'}</Tile>
      </dl>
      {status && (
        <p className="text-sm text-muted-foreground">
          Version {status.version}, gestartet {MOMENT.format(status.startedAt)}.{' '}
          {status.databaseBytes === null
            ? 'Die Datenbank ist nicht erreichbar.'
            : `Datenbank erreichbar, ${WHOLE_NUMBER.format(status.databaseBytes / 1_000_000)} MB.`}
        </p>
      )}
    </Section>
  )
}

function Tile({ term, children }: { term: string; children: string | number }) {
  return (
    <div className={`flex flex-col-reverse gap-1 ${CARD}`}>
      <dt className="text-sm text-muted-foreground">{term}</dt>
      <dd className="font-display text-3xl text-gold tabular-nums">{children}</dd>
    </div>
  )
}

function RoomCard({
  room,
  games,
  now,
  onCloseRoom,
  onAppointRoomAdmin,
  onRemovePlayer,
  onPauseRoom,
  onResumeRoom,
}: RoomControls & { room: RoomSummaryView; games: SiteGameView[]; now: number }) {
  const [open, setOpen] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const game = games.find((candidate) => candidate.id === room.game)

  return (
    <section
      aria-label={`Raum ${room.code}`}
      className={cn('flex min-w-0 flex-col gap-3', CARD, open && 'xl:col-span-2')}
    >
      <p className="font-display text-3xl tracking-widest text-gold">{room.code}</p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <Detail term="Stand">
          {STAGES[room.phase]}
          {room.canBeResumed && ', angehalten'}
        </Detail>
        {game && <Detail term="Spiel">{game.name}</Detail>}
        {room.round > 0 && (
          <Detail term="Playlist">
            Spiel {room.round} von {room.rounds}
          </Detail>
        )}
        <Detail term="Spieler">{room.players}</Detail>
        <Detail term="Verbunden">{room.connectedPlayers}</Detail>
        <Detail term="Eröffnet">{MOMENT.format(room.openedAt)}</Detail>
        <Detail term="Letzte Aktivität">{MOMENT.format(room.lastActivityAt)}</Detail>
      </dl>
      {open && (
        <>
          <IdleHint room={room} now={now} />
          <ul aria-label="Spieler" className="flex flex-col divide-y border-y">
            {room.seats.map((seat) => (
              <SeatRow
                key={seat.nickname}
                seat={seat}
                onAppoint={() => onAppointRoomAdmin(room.code, seat.nickname)}
                onRemove={() => onRemovePlayer(room.code, seat.nickname)}
              />
            ))}
          </ul>
          <p className="text-sm text-muted-foreground">
            Punkte und verdeckte Antworten bleiben auch hier gesperrt.
          </p>
        </>
      )}
      {confirming ? (
        <Confirmation
          question={`Raum ${room.code} wirklich schließen? Alle Spieler und Zuschaueransichten landen auf der Startseite.`}
          confirm="Ja, schließen"
          onConfirm={() => onCloseRoom(room.code)}
          onCancel={() => setConfirming(false)}
        />
      ) : (
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? 'Zuklappen' : 'Ansehen'}
          </Button>
          {open && room.canBePaused && (
            <Button variant="secondary" onClick={() => onPauseRoom(room.code)}>
              Abend anhalten
            </Button>
          )}
          {open && room.canBeResumed && (
            <Button variant="secondary" onClick={() => onResumeRoom(room.code)}>
              Abend fortsetzen
            </Button>
          )}
          <Button variant="danger" onClick={() => setConfirming(true)}>
            Schließen
          </Button>
        </div>
      )}
    </section>
  )
}

function IdleHint({ room, now }: { room: RoomSummaryView; now: number }) {
  const admin = room.seats.find((seat) => seat.admin)
  const minutes = Math.floor((now - room.lastActivityAt) / MINUTE)
  const waiting = room.phase === 'ROUND' || room.phase === 'ROUND_BREAK' || room.phase === 'VOTE'
  if (!admin || !waiting || room.canBeResumed || minutes < IDLE_MINUTES) {
    return null
  }
  return (
    <p className="border border-gold p-3 text-sm">
      In diesem Raum hat seit {minutes} Minuten niemand etwas getan. Raum-Admin ist {admin.nickname}
      . Mach jemand anderen zum Raum-Admin, damit der Abend weitergeht.
    </p>
  )
}

function stateOf(seat: RoomSeatView) {
  return [
    TEAMS[seat.team],
    seat.admin && 'Raum-Admin',
    seat.bot ? 'Bot' : seat.connected ? 'verbunden' : 'nicht verbunden',
  ]
    .filter(Boolean)
    .join(' · ')
}

function SeatRow({
  seat,
  onAppoint,
  onRemove,
}: {
  seat: RoomSeatView
  onAppoint: () => void
  onRemove: () => void
}) {
  const [confirming, setConfirming] = useState(false)
  return (
    <li
      aria-label={seat.nickname}
      className={cn('flex flex-col gap-3 py-3', TEAM_COLOURS[seat.team].team)}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span aria-hidden className="size-3 shrink-0 bg-(--team)" />
          <div className="min-w-0">
            <p className="font-semibold break-words">{seat.nickname}</p>
            <p className="text-sm text-muted-foreground">{stateOf(seat)}</p>
          </div>
        </div>
        {!confirming && (
          <div className="flex flex-wrap gap-2">
            {seat.connected && !seat.admin && !seat.bot && (
              <Button size="sm" variant="secondary" onClick={onAppoint}>
                Zum Raum-Admin
              </Button>
            )}
            <Button size="sm" variant="danger" onClick={() => setConfirming(true)}>
              Entfernen
            </Button>
          </div>
        )}
      </div>
      {confirming && (
        <Confirmation
          question={`${seat.nickname} wirklich aus dem Raum entfernen?`}
          confirm="Ja, entfernen"
          onConfirm={() => {
            setConfirming(false)
            onRemove()
          }}
          onCancel={() => setConfirming(false)}
        />
      )}
    </li>
  )
}
