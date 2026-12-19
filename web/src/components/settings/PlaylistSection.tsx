import { useState, type DragEvent } from 'react'
import { Badge } from '@/components/Badge'
import { GameCard } from '@/components/GameCard'
import { GameCover } from '@/components/GameCover'
import { EntryLabel } from '@/components/Playlist'
import { Button } from '@/components/ui/button'
import { NativeSelect } from '@/components/ui/native-select'
import type {
  EveningOrder,
  EveningPreview,
  PlaylistEntryView,
  RoomView,
  RoundTypeView,
} from '@/generated/messages'
import { cn } from '@/lib/utils'
import {
  ORDER_EXPLANATIONS,
  ORDER_LABELS,
  PREVIEW_EXPLANATIONS,
  PREVIEW_LABELS,
} from '@/rounds/evening'
import {
  ROUND_TYPE_BLOCKS,
  type RoundSettings,
  type RoundTypeBlocks,
  type SettingsFieldsProps,
} from '@/rounds/roundTypes'

export type PlaylistControls = {
  /** Without a position, the entry is appended. */
  onAddPlaylistEntry: (roundType: string, position?: number) => void
  onRemovePlaylistEntry: (position: number) => void
  onMovePlaylistEntry: (from: number, to: number) => void
  onSetMultiplier: (position: number, multiplier: number) => void
  onSetPlaylistEntrySettings: (position: number, settings: RoundSettings) => void
  onSetEveningOrder: (order: EveningOrder) => void
  onSetEveningPreview: (preview: EveningPreview) => void
}

type PlaylistSectionProps = {
  room: RoomView
  controls: PlaylistControls
}

const MULTIPLIERS = [1, 2, 3, 4, 5]
const GAME = 'application/x-friendsduel-game'
const ENTRY = 'application/x-friendsduel-entry'

/**
 * The editor for the whole evening: how it is played, the evening itself and the library of
 * games. On a large screen games are dragged from the library into the evening and entries are
 * dragged into place; buttons do the same everywhere, for phones and keyboards.
 */
export function PlaylistSection({ room, controls }: PlaylistSectionProps) {
  const playable = room.roundTypes.filter((roundType) => ROUND_TYPE_BLOCKS[roundType.id])
  const offered = playable.filter((roundType) => roundType.offered)
  const notOffered = playable.filter((roundType) => !roundType.offered)
  const editable = room.phase === 'LOBBY'

  return (
    <div className="flex flex-col gap-4">
      {!editable && (
        <p className="text-sm text-muted-foreground">Die Playlist steht während des Abends fest.</p>
      )}
      <EveningSettings room={room} controls={controls} editable={editable} />
      <div className="grid gap-4 md:grid-cols-2">
        {/* On a large screen the evening stays in view while the library scrolls past. */}
        <section
          aria-label="Der Abend"
          className="flex flex-col gap-2 bg-background md:sticky md:top-0 md:max-h-[calc(100dvh-3rem)] md:self-start md:overflow-y-auto"
        >
          <h3 className="font-display text-xl uppercase">Der Abend</h3>
          <EveningLineUp room={room} controls={controls} editable={editable} />
        </section>
        {editable && (
          <section aria-label="Spielebibliothek" className="flex flex-col gap-2">
            <h3 className="font-display text-xl uppercase">Spielebibliothek</h3>
            {offered.length > 0 ? (
              <GameLibrary roundTypes={offered} onAdd={controls.onAddPlaylistEntry} />
            ) : (
              <p className="text-sm text-muted-foreground">Zurzeit ist kein Rundentyp verfügbar.</p>
            )}
            {notOffered.length > 0 && <NotOffered roundTypes={notOffered} />}
          </section>
        )}
      </div>
    </div>
  )
}

type EveningSettingsProps = {
  room: RoomView
  controls: PlaylistControls
  editable: boolean
}

function EveningSettings({ room, controls, editable }: EveningSettingsProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Choice
        legend="Reihenfolge"
        name="evening-order"
        value={room.order}
        labels={ORDER_LABELS}
        explanations={ORDER_EXPLANATIONS}
        disabled={!editable}
        onChange={controls.onSetEveningOrder}
      />
      <Choice
        legend="Vorschau"
        name="evening-preview"
        value={room.preview}
        labels={PREVIEW_LABELS}
        explanations={PREVIEW_EXPLANATIONS}
        disabled={!editable}
        onChange={controls.onSetEveningPreview}
      />
    </div>
  )
}

type ChoiceProps<T extends string> = {
  legend: string
  name: string
  value: T
  labels: Record<T, string>
  explanations: Record<T, string>
  disabled: boolean
  onChange: (value: T) => void
}

function Choice<T extends string>({
  legend,
  name,
  value,
  labels,
  explanations,
  disabled,
  onChange,
}: ChoiceProps<T>) {
  const options = Object.keys(labels) as T[]
  return (
    <fieldset className="flex flex-col gap-2 rounded-lg border bg-card p-3 text-card-foreground">
      <legend className="px-1 font-semibold">{legend}</legend>
      {options.map((option) => (
        <label key={option} className="flex items-start gap-2">
          <input
            type="radio"
            name={name}
            value={option}
            checked={value === option}
            disabled={disabled}
            onChange={() => onChange(option)}
            className="mt-1 size-4 accent-(--primary)"
          />
          <span className="flex flex-col">
            <span className="font-medium">{labels[option]}</span>
            <span className="text-sm text-muted-foreground">{explanations[option]}</span>
          </span>
        </label>
      ))}
    </fieldset>
  )
}

type EveningLineUpProps = {
  room: RoomView
  controls: PlaylistControls
  editable: boolean
}

// Where a dragged game or entry would land: before the entry at this index, or at the end.
function insertionIndexOf(event: DragEvent<HTMLElement>, index: number): number {
  const box = event.currentTarget.getBoundingClientRect()
  return event.clientY < box.top + box.height / 2 ? index : index + 1
}

function EveningLineUp({ room, controls, editable }: EveningLineUpProps) {
  const [insertAt, setInsertAt] = useState<number | null>(null)
  const [openEntry, setOpenEntry] = useState<number | null>(null)
  const entries = room.playlist

  function dropAt(event: DragEvent<HTMLElement>, index: number) {
    event.preventDefault()
    setInsertAt(null)
    const game = event.dataTransfer.getData(GAME)
    const entry = event.dataTransfer.getData(ENTRY)
    if (game) {
      controls.onAddPlaylistEntry(game, index)
    } else if (entry !== '') {
      const from = Number(entry)
      const to = index > from ? index - 1 : index
      if (to !== from) {
        controls.onMovePlaylistEntry(from, to)
      }
    }
  }

  function acceptsDrop(event: DragEvent<HTMLElement>) {
    return [...event.dataTransfer.types].some((type) => type === GAME || type === ENTRY)
  }

  return (
    <div
      className={cn(
        'flex min-h-24 flex-col gap-2 rounded-lg border border-dashed p-2',
        editable && insertAt === entries.length && 'border-primary',
      )}
      data-testid="evening-line-up"
      onDragOver={(event) => {
        if (!editable || !acceptsDrop(event)) return
        event.preventDefault()
        if (event.target === event.currentTarget) setInsertAt(entries.length)
      }}
      onDragLeave={(event) => {
        if (event.target === event.currentTarget) setInsertAt(null)
      }}
      onDrop={(event) => editable && dropAt(event, insertAt ?? entries.length)}
    >
      {entries.length === 0 && (
        <p className="p-2 text-sm text-muted-foreground">
          {editable
            ? 'Noch keine Runden. Füge Spiele aus der Bibliothek hinzu oder zieh sie hierher.'
            : 'Noch keine Runden.'}
        </p>
      )}
      <ol className="flex flex-col gap-2">
        {entries.map((entry, position) => (
          <li
            key={position}
            data-insert-before={insertAt === position || undefined}
            className={cn(
              'flex flex-col gap-2 rounded-md border-t-4 border-transparent bg-card p-2 text-card-foreground',
              insertAt === position && 'border-primary',
            )}
            draggable={editable}
            onDragStart={(event) => {
              event.dataTransfer.setData(ENTRY, String(position))
              event.dataTransfer.effectAllowed = 'move'
            }}
            onDragOver={(event) => {
              if (!editable || !acceptsDrop(event)) return
              event.preventDefault()
              event.stopPropagation()
              setInsertAt(insertionIndexOf(event, position))
            }}
            onDrop={(event) => {
              if (!editable) return
              event.stopPropagation()
              dropAt(event, insertionIndexOf(event, position))
            }}
            onDragEnd={() => setInsertAt(null)}
          >
            <div className="flex flex-wrap items-center gap-2">
              <EntryLabel room={room} entry={entry} position={position} />
              {editable ? (
                <EntryActions
                  position={position}
                  multiplier={entry.multiplier}
                  isLast={position === entries.length - 1}
                  open={openEntry === position}
                  onToggle={() => setOpenEntry(openEntry === position ? null : position)}
                  controls={controls}
                />
              ) : (
                <Badge>{`×${entry.multiplier}`}</Badge>
              )}
            </div>
            {editable && openEntry === position && (
              <EntryEditor
                room={room}
                entry={entry}
                position={position}
                onApply={(settings) => controls.onSetPlaylistEntrySettings(position, settings)}
              />
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}

type EntryActionsProps = {
  position: number
  multiplier: number
  isLast: boolean
  open: boolean
  onToggle: () => void
  controls: PlaylistControls
}

function EntryActions({
  position,
  multiplier,
  isLast,
  open,
  onToggle,
  controls,
}: EntryActionsProps) {
  const label = `Runde ${position + 1}`
  return (
    <div className="flex flex-wrap items-center gap-2">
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
      <Button
        variant="secondary"
        size="sm"
        aria-label={`${label} einstellen`}
        aria-expanded={open}
        onClick={onToggle}
      >
        Einstellen
      </Button>
      {position > 0 && (
        <Button
          variant="secondary"
          size="sm"
          aria-label={`${label} nach oben`}
          onClick={() => controls.onMovePlaylistEntry(position, position - 1)}
        >
          Nach oben
        </Button>
      )}
      {!isLast && (
        <Button
          variant="secondary"
          size="sm"
          aria-label={`${label} nach unten`}
          onClick={() => controls.onMovePlaylistEntry(position, position + 1)}
        >
          Nach unten
        </Button>
      )}
      <Button
        variant="danger"
        size="sm"
        aria-label={`${label} entfernen`}
        onClick={() => controls.onRemovePlaylistEntry(position)}
      >
        Entfernen
      </Button>
    </div>
  )
}

type EntryEditorProps = {
  room: RoomView
  entry: PlaylistEntryView
  position: number
  onApply: (settings: RoundSettings) => void
}

function EntryEditor({ room, entry, position, onApply }: EntryEditorProps) {
  const blocks = entry.roundType === null ? undefined : ROUND_TYPE_BLOCKS[entry.roundType]
  const roundTypeView = room.roundTypes.find((offered) => offered.id === entry.roundType)
  if (!blocks || !roundTypeView || !entry.settings) {
    return <p className="text-sm text-muted-foreground">Dieser Rundentyp ist nicht verfügbar.</p>
  }
  return (
    <EntrySettingsForm
      key={`${entry.roundType}:${JSON.stringify(entry.settings)}`}
      blocks={blocks}
      settings={entry.settings}
      choices={roundTypeView.settingsChoices}
      idPrefix={`entry-${position}`}
      applyLabel={`Runde ${position + 1} übernehmen`}
      onApply={onApply}
    />
  )
}

type EntrySettingsFormProps = {
  blocks: RoundTypeBlocks
  settings: RoundSettings
  choices: SettingsFieldsProps['choices']
  idPrefix: string
  applyLabel: string
  onApply: (settings: RoundSettings) => void
}

function EntrySettingsForm({
  blocks,
  settings,
  choices,
  idPrefix,
  applyLabel,
  onApply,
}: EntrySettingsFormProps) {
  const [draft, changeDraft] = useState(settings)
  return (
    <form
      noValidate
      className="flex flex-col gap-2 border-t pt-2"
      onSubmit={(event) => {
        event.preventDefault()
        onApply(draft)
      }}
    >
      <blocks.SettingsFields
        settings={draft}
        onChange={changeDraft}
        idPrefix={idPrefix}
        choices={choices}
      />
      <Button type="submit" variant="secondary" aria-label={applyLabel}>
        Übernehmen
      </Button>
    </form>
  )
}

type GameLibraryProps = {
  roundTypes: RoundTypeView[]
  onAdd: PlaylistControls['onAddPlaylistEntry']
}

function GameLibrary({ roundTypes, onAdd }: GameLibraryProps) {
  return (
    <div role="group" aria-label="Spiele" className="grid gap-2 lg:grid-cols-2">
      {roundTypes.map((roundType) => (
        <div
          key={roundType.id}
          draggable
          onDragStart={(event) => {
            event.dataTransfer.setData(GAME, roundType.id)
            event.dataTransfer.effectAllowed = 'copy'
          }}
          className="cursor-grab"
        >
          <GameCard roundType={roundType} onAdd={() => onAdd(roundType.id)} className="h-full" />
        </div>
      ))}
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
