import { useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { RoomView } from '@/generated/messages'
import { invitationLink } from '@/lib/invitation'
import { LOOKS, type LookId } from '@/looks/looks'

export type RoomControls = {
  onSetMaxPlayers: (maxPlayers: number) => void
  onSetRoomLook: (look: LookId) => void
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
      <LookChoice look={room.look} onChoose={controls.onSetRoomLook} />
      <CloseRoom code={room.code} onClose={controls.onCloseRoom} />
    </div>
  )
}

type LookChoiceProps = {
  look: LookId
  onChoose: (look: LookId) => void
}

function LookChoice({ look, onChoose }: LookChoiceProps) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium">Look</legend>
      <div className="grid grid-cols-2 gap-3">
        {Object.values(LOOKS).map((choice) => (
          <label
            key={choice.id}
            className="relative flex h-12 items-center justify-center rounded-md border-2 border-input font-semibold has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring"
          >
            <input
              type="radio"
              name="look"
              className="absolute inset-0 cursor-pointer opacity-0"
              checked={look === choice.id}
              onChange={() => onChoose(choice.id)}
            />
            {choice.name}
          </label>
        ))}
      </div>
    </fieldset>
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
      <Button type="submit" variant="outline" aria-label="Spielerplätze übernehmen">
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
        <Button onClick={onClose}>Ja, schließen</Button>
        <Button variant="outline" onClick={() => setConfirming(false)}>
          Abbrechen
        </Button>
      </div>
    </div>
  ) : (
    <Button variant="outline" onClick={() => setConfirming(true)}>
      Raum schließen
    </Button>
  )
}
