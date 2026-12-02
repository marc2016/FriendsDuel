import { useId, useState, type FormEvent, type ReactNode } from 'react'
import { Logo } from '@/components/Logo'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { RoomPhase, RoomSummaryView } from '@/generated/messages'

const STAGES: Record<RoomPhase, string> = {
  LOBBY: 'Lobby',
  ROUND: 'Runde läuft',
  ROUND_BREAK: 'Rundenpause',
  RESULT: 'Ergebnis',
}

const MOMENT = new Intl.DateTimeFormat('de-DE', { dateStyle: 'short', timeStyle: 'short' })

function byOpening(one: RoomSummaryView, other: RoomSummaryView) {
  return one.openedAt - other.openedAt || one.code.localeCompare(other.code)
}

type SiteAdminPageProps = {
  rooms?: RoomSummaryView[]
  overviewCurrent?: boolean
  problem?: string
  onSignIn: (secret: string) => void
  onCloseRoom: (code: string) => void
}

export function SiteAdminPage({
  rooms,
  overviewCurrent = true,
  problem,
  onSignIn,
  onCloseRoom,
}: SiteAdminPageProps) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-8 px-4 py-8">
      <header className="flex flex-col items-center gap-3 text-center">
        <Logo shape="compact" className="text-4xl" />
        <h1 className="font-display text-2xl tracking-wide uppercase">Admin-Bereich</h1>
      </header>
      {rooms ? (
        <Overview
          rooms={rooms}
          overviewCurrent={overviewCurrent}
          problem={problem}
          onCloseRoom={onCloseRoom}
        />
      ) : (
        <SignIn problem={problem} onSignIn={onSignIn} />
      )}
    </main>
  )
}

function SignIn({ problem, onSignIn }: Pick<SiteAdminPageProps, 'problem' | 'onSignIn'>) {
  const [secret, setSecret] = useState('')

  function signIn(event: FormEvent) {
    event.preventDefault()
    onSignIn(secret)
  }

  return (
    <form
      aria-label="Anmeldung"
      onSubmit={signIn}
      className="flex flex-col gap-3 rounded-lg border bg-card p-5 text-card-foreground"
    >
      <Label htmlFor="secret">Geheimnis</Label>
      <Input
        id="secret"
        type="password"
        value={secret}
        onChange={(event) => setSecret(event.target.value)}
        autoComplete="current-password"
      />
      <Button type="submit" size="lg">
        Anmelden
      </Button>
      {problem && <Problem>{problem}</Problem>}
    </form>
  )
}

function Overview({
  rooms,
  overviewCurrent,
  problem,
  onCloseRoom,
}: Pick<SiteAdminPageProps, 'overviewCurrent' | 'problem' | 'onCloseRoom'> & {
  rooms: RoomSummaryView[]
}) {
  return (
    <section aria-labelledby="rooms" className="flex flex-col gap-4">
      <h2 id="rooms" className="font-display text-xl tracking-wide uppercase">
        Räume
      </h2>
      {!overviewCurrent && (
        <p role="status" className="rounded-lg border bg-card p-4 text-card-foreground">
          Keine Verbindung zum Server. Die Übersicht ist nicht aktuell.
        </p>
      )}
      {problem && <Problem>{problem}</Problem>}
      {rooms.length === 0 && <p className="text-muted-foreground">Gerade gibt es keine Räume.</p>}
      {[...rooms].sort(byOpening).map((room) => (
        <RoomCard key={room.code} room={room} onClose={() => onCloseRoom(room.code)} />
      ))}
    </section>
  )
}

function RoomCard({ room, onClose }: { room: RoomSummaryView; onClose: () => void }) {
  const [confirming, setConfirming] = useState(false)
  const questionId = useId()

  return (
    <section
      aria-label={`Raum ${room.code}`}
      className="flex flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground"
    >
      <p className="font-display text-3xl tracking-widest text-gold">{room.code}</p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <Detail term="Stand">{STAGES[room.phase]}</Detail>
        <Detail term="Spieler">{room.players}</Detail>
        <Detail term="Verbunden">{room.connectedPlayers}</Detail>
        <Detail term="Eröffnet">{MOMENT.format(room.openedAt)}</Detail>
        <Detail term="Letzte Aktivität">{MOMENT.format(room.lastActivityAt)}</Detail>
      </dl>
      {confirming ? (
        <div role="alertdialog" aria-labelledby={questionId} className="flex flex-col gap-3">
          <p id={questionId}>
            Raum {room.code} wirklich schließen? Alle Spieler und Zuschaueransichten landen auf der
            Startseite.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button onClick={onClose}>Ja, schließen</Button>
            <Button variant="outline" onClick={() => setConfirming(false)}>
              Abbrechen
            </Button>
          </div>
        </div>
      ) : (
        <Button variant="outline" onClick={() => setConfirming(true)}>
          Schließen
        </Button>
      )}
    </section>
  )
}

function Detail({ term, children }: { term: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-muted-foreground">{term}</dt>
      <dd className="font-semibold tabular-nums">{children}</dd>
    </>
  )
}
