import { useId, useState } from 'react'
import { InvitationQrCode } from '@/components/InvitationQrCode'
import { CopyLink } from '@/components/ShareLink'
import { Button } from '@/components/ui/button'
import type { RoomView, ShowAdvance } from '@/generated/messages'
import { invitationLink } from '@/lib/invitation'
import { LOOKS, type LookId } from '@/looks/looks'
import { useOwnLook } from '@/looks/ownLook'
import { CrtFilterSetting } from './CrtFilterSetting'
import { DelayedNumberSetting } from './DelayedNumberSetting'
import { SwitchSetting } from './fields'
import { PlayingSetting, type PlayingControls } from './PlayingSetting'

const MIN_PLAYERS = 2
const MAX_PLAYERS = 12

export type RoomControls = {
  onSetMaxPlayers: (maxPlayers: number) => void
  onSetShowAdvance: (advance: ShowAdvance) => void
  onSetRoomLook: (look: LookId) => void
  onCloseRoom: () => void
  playing: PlayingControls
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
        <InvitationQrCode code={room.code} />
        <CopyLink code={room.code} />
      </section>
      {editable && <PlayingSetting room={room} controls={controls.playing} />}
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
  const ownLook = useOwnLook()
  return (
    <section aria-label="Look" className="panel flex flex-col gap-4 p-4">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">Look</legend>
        <div className="grid grid-cols-3 gap-3">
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
      {look === 'show3d' && (
        <p className="text-xs text-muted-foreground">
          Die 3D-Show läuft auf Fernseher, PC und Tablet. Handys zeigen Trickfilm.
        </p>
      )}
      {ownLook && (
        <p className="text-xs text-muted-foreground">
          Dein Gerät zeigt weiter {LOOKS[ownLook].name}, denn du hast unter „Konto“ oder auf der
          Startseite einen eigenen Look gewählt.
        </p>
      )}
      <CrtFilterSetting />
    </section>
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
