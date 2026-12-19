import { useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { RoomView } from '@/generated/messages'
import { invitationLink } from '@/lib/invitation'

export type RoomControls = {
  onSetMaxPlayers: (maxPlayers: number) => void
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
      <dl className="flex flex-col gap-1">
        <dt className="text-sm text-muted-foreground">Raum-Code</dt>
        <dd className="font-display text-4xl tracking-widest text-gold">{room.code}</dd>
        <dt className="mt-3 text-sm text-muted-foreground">Einladungslink</dt>
        <dd className="text-sm break-all select-all">{invitationLink(room.code)}</dd>
        {!editable && (
          <>
            <dt className="mt-3 text-sm text-muted-foreground">Spielerplätze</dt>
            <dd className="font-medium">{room.maxPlayers}</dd>
          </>
        )}
      </dl>
      {editable && (
        <MaxPlayersForm
          key={room.maxPlayers}
          maxPlayers={room.maxPlayers}
          onApply={controls.onSetMaxPlayers}
        />
      )}
      <CloseRoom code={room.code} onClose={controls.onCloseRoom} />
    </div>
  )
}

type MaxPlayersFormProps = {
  maxPlayers: number
  onApply: (maxPlayers: number) => void
}

function MaxPlayersForm({ maxPlayers, onApply }: MaxPlayersFormProps) {
  const [draft, changeDraft] = useState(String(maxPlayers))
  return (
    <form
      noValidate
      className="flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        onApply(Number(draft))
      }}
    >
      <Label htmlFor="max-players">Spielerplätze</Label>
      <Input
        id="max-players"
        type="number"
        min={2}
        max={12}
        value={draft}
        onChange={(event) => changeDraft(event.target.value)}
      />
      <Button type="submit" variant="secondary" aria-label="Spielerplätze übernehmen">
        Übernehmen
      </Button>
    </form>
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
