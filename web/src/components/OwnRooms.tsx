import { useEffect, useState } from 'react'
import type { SignedInPlayer } from '@/account/account'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import { showsOwnRooms } from '@/lib/ownRooms'
import { cn } from '@/lib/utils'
import { Confirmation } from '@/pages/siteAdmin/parts'
import type { RoomOfAccountView, RoomPhase } from '@/generated/messages'

const STAGES: Record<RoomPhase, string> = {
  LOBBY: 'Lobby',
  VOTE: 'Abstimmung',
  ROUND: 'Runde läuft',
  ROUND_BREAK: 'Zwischen zwei Spielen',
  RESULT: 'Ergebnis',
}
const DAY = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'numeric' })
const TIME = new Intl.DateTimeFormat('de-DE', { timeStyle: 'short' })
const REFRESH_MILLIS = 10_000

function momentOf(millis: number) {
  const today = new Date().toDateString() === new Date(millis).toDateString()
  return today ? `${TIME.format(millis)} Uhr` : `am ${DAY.format(millis)}`
}

export type OwnRoomsControls = {
  /** Undefined until the server has answered. */
  ownRooms?: RoomOfAccountView[]
  onShowOwnRooms: () => void
  onEnterRoom: (code: string) => void
  onCloseRoom: (code: string) => void
}

type OwnRoomsProps = OwnRoomsControls & {
  account: SignedInPlayer
  problem?: string
  shownWithoutRooms?: boolean
  className?: string
}

/** The rooms in which the signed-in player has a seat, to jump into or to close. */
export function OwnRooms({
  account,
  ownRooms,
  onShowOwnRooms,
  onEnterRoom,
  onCloseRoom,
  problem,
  shownWithoutRooms = false,
  className,
}: OwnRoomsProps) {
  // A device that signs in again, also after a lost connection, gets a new account object.
  useEffect(() => {
    onShowOwnRooms()
    const refreshing = setInterval(onShowOwnRooms, REFRESH_MILLIS)
    return () => clearInterval(refreshing)
  }, [account, onShowOwnRooms])

  if (!ownRooms || !(shownWithoutRooms || showsOwnRooms(ownRooms, problem))) {
    return null
  }
  return (
    <section
      aria-label="Meine Räume"
      className={cn(
        'flex min-w-0 flex-col gap-3 rounded-lg border bg-card p-5 text-card-foreground md:gap-2 md:py-3',
        className,
      )}
    >
      <h2 className="font-display text-xl">Meine Räume</h2>
      {problem && <Problem>{problem}</Problem>}
      {ownRooms.length === 0 ? (
        <p className="text-muted-foreground">Du hast gerade keine offenen Räume.</p>
      ) : (
        <ul className="flex flex-col divide-y md:max-h-44 md:min-h-0 md:overflow-y-auto">
          {ownRooms.map((room) => (
            <OwnRoom
              key={room.code}
              room={room}
              onEnter={() => onEnterRoom(room.code)}
              onClose={() => onCloseRoom(room.code)}
            />
          ))}
        </ul>
      )}
    </section>
  )
}

function OwnRoom({
  room,
  onEnter,
  onClose,
}: {
  room: RoomOfAccountView
  onEnter: () => void
  onClose: () => void
}) {
  const [confirming, setConfirming] = useState(false)
  if (confirming) {
    return (
      <li aria-label={`Raum ${room.code}`} className="py-3 first:pt-0 last:pb-0">
        <Confirmation
          question={`Raum ${room.code} wirklich schließen? Alle Spieler und Zuschaueransichten landen auf der Startseite.`}
          confirm="Ja, schließen"
          onConfirm={() => {
            setConfirming(false)
            onClose()
          }}
          onCancel={() => setConfirming(false)}
        />
      </li>
    )
  }
  return (
    <li
      aria-label={`Raum ${room.code}`}
      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 py-3 md:flex-nowrap md:py-2 first:pt-0 last:pb-0"
    >
      <div className="min-w-0 flex-1 basis-52 md:basis-0">
        <p className="flex flex-wrap items-baseline gap-x-3">
          <span className="font-display text-xl tracking-widest">{room.code}</span>
          <span>{room.game ? `${room.game} läuft` : STAGES[room.phase]}</span>
        </p>
        <p className="text-sm break-words text-muted-foreground">
          {room.others.length > 0 ? `Mit ${room.others.join(', ')}` : 'Nur du'}
          {' · '}
          zuletzt {momentOf(room.lastActivityAt)}
        </p>
      </div>
      <div className="flex shrink-0 gap-3 pb-1">
        <Button size="sm" onClick={onEnter} aria-label={`In Raum ${room.code} reinspringen`}>
          Reinspringen
        </Button>
        {room.closable && (
          <Button
            size="sm"
            variant="danger"
            aria-label={`Raum ${room.code} schließen`}
            onClick={() => setConfirming(true)}
          >
            Schließen
          </Button>
        )}
      </div>
    </li>
  )
}
