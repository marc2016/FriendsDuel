import { useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import type { RoomView, ShowAdvance } from '@/generated/messages'
import { invitationLink } from '@/lib/invitation'
import { DelayedNumberSetting } from './DelayedNumberSetting'
import { SwitchSetting } from './fields'

const MIN_PLAYERS = 2
const MAX_PLAYERS = 12

export type RoomControls = {
  onSetMaxPlayers: (maxPlayers: number) => void
  onSetShowAdvance: (advance: ShowAdvance) => void
  onCloseRoom: () => void
}

type RoomSectionProps = {
  room: RoomView
  controls: RoomControls
}

export function RoomSection({ room, controls }: RoomSectionProps) {
  const editable = room.phase === 'LOBBY'
  return (
    <div className="flex flex-col gap-4">
      <section aria-label="Einladung" className="panel flex flex-col gap-3 p-4">
        <dl className="flex flex-col gap-1">
          <dt className="text-sm text-muted-foreground">Raum-Code</dt>
          <dd className="font-display text-5xl tracking-[0.3em] text-gold">{room.code}</dd>
          <dt className="mt-3 text-sm text-muted-foreground">Einladungslink</dt>
          <dd className="text-sm break-all select-all">{invitationLink(room.code)}</dd>
          {!editable && (
            <>
              <dt className="mt-3 text-sm text-muted-foreground">Spielerplätze</dt>
              <dd className="font-medium">{room.maxPlayers}</dd>
            </>
          )}
        </dl>
        <CopyLink code={room.code} />
      </section>
      {editable && (
        <section aria-label="Plätze" className="panel flex flex-col gap-3 p-4">
          <DelayedNumberSetting
            key={room.maxPlayers}
            id="max-players"
            label="Spielerplätze"
            min={MIN_PLAYERS}
            max={MAX_PLAYERS}
            value={room.maxPlayers}
            onSave={controls.onSetMaxPlayers}
          />
        </section>
      )}
      <section aria-label="Ablauf der Show" className="panel flex flex-col gap-3 p-4">
        <SwitchSetting
          id="show-advance"
          label="Automatisch weiter"
          hint={
            room.advance === 'AUTOMATIC'
              ? 'Nach jeder Frage und nach der Begrüßung geht es von selbst weiter.'
              : 'Nach jeder Frage und nach der Begrüßung wartet die Show, bis du „Weiter“ drückst.'
          }
          checked={room.advance === 'AUTOMATIC'}
          onChange={(automatic) => controls.onSetShowAdvance(automatic ? 'AUTOMATIC' : 'MANUAL')}
        />
      </section>
      <CloseRoom code={room.code} onClose={controls.onCloseRoom} />
    </div>
  )
}

function CopyLink({ code }: { code: string }) {
  const [copied, markCopied] = useState(false)
  if (!navigator.clipboard) return null
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        variant="secondary"
        size="sm"
        onClick={() =>
          navigator.clipboard.writeText(invitationLink(code)).then(() => markCopied(true))
        }
      >
        Link kopieren
      </Button>
      <span role="status" className="text-sm text-gold">
        {copied && '✓ Kopiert'}
      </span>
    </div>
  )
}

type CloseRoomProps = {
  code: string
  onClose: () => void
}

function CloseRoom({ code, onClose }: CloseRoomProps) {
  const [confirming, setConfirming] = useState(false)
  const questionId = useId()
  return confirming ? (
    <div role="alertdialog" aria-labelledby={questionId} className="flex flex-col gap-3">
      <p id={questionId}>
        Raum {code} wirklich schließen? Alle Spieler und Zuschaueransichten landen auf der
        Startseite.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button variant="danger" onClick={onClose}>
          Ja, schließen
        </Button>
        <Button variant="secondary" onClick={() => setConfirming(false)}>
          Abbrechen
        </Button>
      </div>
    </div>
  ) : (
    <Button variant="danger" onClick={() => setConfirming(true)}>
      Raum schließen
    </Button>
  )
}
