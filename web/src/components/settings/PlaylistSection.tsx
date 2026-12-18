import { Badge } from '@/components/Badge'
import { GameCard } from '@/components/GameCard'
import { GameCover } from '@/components/GameCover'
import { EntryLabel } from '@/components/Playlist'
import { Button } from '@/components/ui/button'
import { NativeSelect } from '@/components/ui/native-select'
import type { RoomView, RoundTypeView } from '@/generated/messages'
import { ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'

export type PlaylistControls = {
  onAddPlaylistEntry: (roundType: string) => void
  onRemovePlaylistEntry: (position: number) => void
  onMovePlaylistEntry: (from: number, to: number) => void
  onSetMultiplier: (position: number, multiplier: number) => void
}

type PlaylistSectionProps = {
  room: RoomView
  controls: PlaylistControls
}

const MULTIPLIERS = [1, 2, 3, 4, 5]

export function PlaylistSection({ room, controls }: PlaylistSectionProps) {
  const playable = room.roundTypes.filter((roundType) => ROUND_TYPE_BLOCKS[roundType.id])
  const offered = playable.filter((roundType) => roundType.offered)
  const notOffered = playable.filter((roundType) => !roundType.offered)
  const editable = room.phase === 'LOBBY'

  return (
    <div className="flex flex-col gap-3">
      {!editable && (
        <p className="text-sm text-muted-foreground">Die Playlist steht während des Abends fest.</p>
      )}
      <ol className="flex flex-col gap-2">
        {room.playlist.map((entry, position) => (
          <li key={position} className="flex flex-wrap items-center gap-2">
            <EntryLabel room={room} entry={entry} position={position} />
            {editable ? (
              <EntryActions
                position={position}
                multiplier={entry.multiplier}
                isLast={position === room.playlist.length - 1}
                controls={controls}
              />
            ) : (
              <Badge>{`×${entry.multiplier}`}</Badge>
            )}
          </li>
        ))}
      </ol>
      {editable &&
        (offered.length > 0 ? (
          <NewEntry roundTypes={offered} onAdd={controls.onAddPlaylistEntry} />
        ) : (
          <p className="text-sm text-muted-foreground">Zurzeit ist kein Rundentyp verfügbar.</p>
        ))}
      {editable && notOffered.length > 0 && <NotOffered roundTypes={notOffered} />}
    </div>
  )
}

type EntryActionsProps = {
  position: number
  multiplier: number
  isLast: boolean
  controls: PlaylistControls
}

function EntryActions({ position, multiplier, isLast, controls }: EntryActionsProps) {
  const label = `Runde ${position + 1}`
  return (
    <>
      <NativeSelect
        aria-label={`Multiplikator ${label}`}
        className="h-8 w-auto text-sm"
        value={multiplier}
        onChange={(event) => controls.onSetMultiplier(position, Number(event.target.value))}
      >
        {MULTIPLIERS.map((choice) => (
          <option key={choice} value={choice}>
            ×{choice}
          </option>
        ))}
      </NativeSelect>
      {position > 0 && (
        <Button
          variant="outline"
          size="sm"
          aria-label={`${label} nach oben`}
          onClick={() => controls.onMovePlaylistEntry(position, position - 1)}
        >
          Nach oben
        </Button>
      )}
      {!isLast && (
        <Button
          variant="outline"
          size="sm"
          aria-label={`${label} nach unten`}
          onClick={() => controls.onMovePlaylistEntry(position, position + 1)}
        >
          Nach unten
        </Button>
      )}
      <Button
        variant="outline"
        size="sm"
        aria-label={`${label} entfernen`}
        onClick={() => controls.onRemovePlaylistEntry(position)}
      >
        Entfernen
      </Button>
    </>
  )
}

type NewEntryProps = {
  roundTypes: RoundTypeView[]
  onAdd: PlaylistControls['onAddPlaylistEntry']
}

function NewEntry({ roundTypes, onAdd }: NewEntryProps) {
  return (
    <div role="group" aria-label="Spiele" className="flex flex-col gap-2 border-t pt-3">
      <p className="font-medium">Spiel hinzufügen</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {roundTypes.map((roundType) => (
          <GameCard key={roundType.id} roundType={roundType} onAdd={() => onAdd(roundType.id)} />
        ))}
      </div>
    </div>
  )
}

function NotOffered({ roundTypes }: { roundTypes: RoundTypeView[] }) {
  // Plain paragraphs, not list items: the list items of this section are the rounds of the playlist.
  return (
    <div
      role="group"
      aria-label="Gerade nicht verfügbar"
      className="flex flex-col gap-1 text-sm text-muted-foreground"
    >
      <p>Gerade nicht verfügbar:</p>
      {roundTypes.map((roundType) => (
        <p key={roundType.id} className="flex items-center gap-2">
          <GameCover
            roundType={roundType.id}
            name={roundType.name}
            form="card"
            decorative
            className="w-10 shrink-0 opacity-60"
          />
          <span className="font-medium">{roundType.name}</span>
          {roundType.notOfferedReason && ` – ${roundType.notOfferedReason}`}
        </p>
      ))}
    </div>
  )
}
