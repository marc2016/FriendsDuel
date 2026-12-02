import { useState } from 'react'
import { Badge } from '@/components/Badge'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import type { RoomView, RoundTypeView } from '@/generated/messages'
import {
  nameOfRoundType,
  ROUND_TYPE_BLOCKS,
  type RoundSettings,
  type RoundTypeBlocks,
} from '@/rounds/roundTypes'

export type PlaylistControls = {
  onAddPlaylistEntry: (roundType: string, settings: RoundSettings) => void
  onRemovePlaylistEntry: (position: number) => void
  onMovePlaylistEntry: (from: number, to: number) => void
  onSetMultiplier: (position: number, multiplier: number) => void
}

const MULTIPLIERS = [1, 2, 3, 4, 5]

type PlaylistProps = {
  room: RoomView
  controls?: PlaylistControls
}

type SettableRoundType = RoundTypeView & Pick<RoundTypeBlocks, 'SettingsFields'>

function settableAmong(roundTypes: RoundTypeView[]): SettableRoundType[] {
  return roundTypes.flatMap((roundType) => {
    const blocks = ROUND_TYPE_BLOCKS[roundType.id]
    return blocks ? [{ ...roundType, SettingsFields: blocks.SettingsFields }] : []
  })
}

export function Playlist({ room, controls }: PlaylistProps) {
  const nameOf = (roundType: string) => nameOfRoundType(room.roundTypes, roundType)
  const settable = settableAmong(room.roundTypes)

  return (
    <section
      aria-label="Playlist"
      className="flex flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground"
    >
      <h2 className="title-band font-display text-2xl tracking-wide uppercase">Playlist</h2>
      {room.playlist.length === 0 && (
        <p className="text-sm text-muted-foreground">Noch keine Runden</p>
      )}
      <ol className="flex flex-col gap-2">
        {room.playlist.map((entry, position) => (
          <li key={position} className="flex flex-wrap items-center gap-2">
            <span className="font-medium">
              {position + 1}. {nameOf(entry.roundType)}
            </span>
            <span className="text-sm text-muted-foreground">
              {ROUND_TYPE_BLOCKS[entry.roundType]?.summary(entry.settings)}
            </span>
            {!controls && <Badge>{`×${entry.multiplier}`}</Badge>}
            {controls && (
              <EntryActions
                position={position}
                multiplier={entry.multiplier}
                isLast={position === room.playlist.length - 1}
                controls={controls}
              />
            )}
          </li>
        ))}
      </ol>
      {controls &&
        (settable.length > 0 ? (
          <NewEntry roundTypes={settable} onAdd={controls.onAddPlaylistEntry} />
        ) : (
          <p className="text-sm text-muted-foreground">Zurzeit ist kein Rundentyp verfügbar.</p>
        ))}
    </section>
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
  roundTypes: SettableRoundType[]
  onAdd: PlaylistControls['onAddPlaylistEntry']
}

function NewEntry({ roundTypes, onAdd }: NewEntryProps) {
  const [draft, setDraft] = useState<{ roundType: string; settings?: RoundSettings }>({
    roundType: roundTypes[0].id,
  })
  const chosen = roundTypes.find((offered) => offered.id === draft.roundType) ?? roundTypes[0]
  const settings =
    (chosen.id === draft.roundType ? draft.settings : undefined) ?? chosen.defaultSettings
  const { SettingsFields } = chosen

  const choose = (roundType: string) => setDraft({ roundType })
  const changeSettings = (changed: RoundSettings) =>
    setDraft({ roundType: chosen.id, settings: changed })

  return (
    <div className="flex flex-col gap-3 border-t pt-3">
      <div className="flex flex-col gap-2">
        <Label htmlFor="round-type">Rundentyp</Label>
        <NativeSelect
          id="round-type"
          value={chosen.id}
          onChange={(event) => choose(event.target.value)}
        >
          {roundTypes.map((roundType) => (
            <option key={roundType.id} value={roundType.id}>
              {roundType.name}
            </option>
          ))}
        </NativeSelect>
      </div>
      <SettingsFields settings={settings} onChange={changeSettings} />
      <Button onClick={() => onAdd(chosen.id, settings)}>Zur Playlist hinzufügen</Button>
    </div>
  )
}
