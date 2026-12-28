import { useEffect, useRef, useState } from 'react'
import { GameCover } from '@/components/GameCover'
import type { PlaylistEntryView, RoomView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import {
  ROUND_TYPE_BLOCKS,
  type RoundSettings,
  type RoundTypeBlocks,
  type SettingsFieldsProps,
} from '@/rounds/roundTypes'
import type { PlaylistControls } from './PlaylistSection'
import { RatingSetting, type RatingControls } from './RatingSetting'

type GamesSectionProps = {
  room: RoomView
  controls: Pick<PlaylistControls, 'onSetPlaylistEntrySettings'> & RatingControls
  round: number
  onShowRound: (position: number) => void
}

/** What applies to every game, then the settings of the rounds. */
export function GamesSection(props: GamesSectionProps) {
  return (
    <div className="flex flex-col gap-4">
      <RatingSetting
        ratings={props.room.ratings}
        onSetRatingSettings={props.controls.onSetRatingSettings}
      />
      <RoundsSettings {...props} />
    </div>
  )
}

/**
 * The settings of every round of the playlist, one round at a time: the rounds as numbered chips,
 * then the chosen round with its name, what it is about and its settings in groups.
 */
function RoundsSettings({ room, controls, round, onShowRound }: GamesSectionProps) {
  const entries = room.playlist
  if (entries.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Noch keine Runden. Füge unter „Playlist“ Spiele hinzu.
      </p>
    )
  }
  const position = Math.min(round, entries.length - 1)
  const entry = entries[position]
  const roundType = room.roundTypes.find((offered) => offered.id === entry.roundType)
  const editable = room.phase === 'LOBBY'
  return (
    <div className="flex flex-col gap-4">
      <div role="group" aria-label="Runden" className="flex flex-wrap gap-2">
        {entries.map((each, index) => {
          const name = room.roundTypes.find((offered) => offered.id === each.roundType)?.name
          const chosen = index === position
          return (
            <button
              key={index}
              type="button"
              aria-pressed={chosen}
              aria-label={`Runde ${index + 1}${name ? `: ${name}` : ''}`}
              onClick={() => onShowRound(index)}
              className={cn(
                'flex h-10 min-w-10 items-center justify-center gap-2 px-3 font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring',
                chosen
                  ? 'frame bg-primary text-primary-foreground shadow-gloss-gold'
                  : 'frame-quiet bg-secondary text-secondary-foreground shadow-gloss hover:brightness-110',
              )}
            >
              <span>{index + 1}</span>
              {chosen && name && <span>{name}</span>}
            </button>
          )
        })}
      </div>
      <section aria-label={`Runde ${position + 1}`} className="flex flex-col gap-3">
        <div className="flex items-start gap-3">
          {entry.roundType && roundType && (
            <GameCover
              roundType={entry.roundType}
              name={roundType.name}
              form="card"
              decorative
              className="hidden w-20 shrink-0 sm:block"
            />
          )}
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-sm text-gold">
              Runde {position + 1} von {entries.length}
            </p>
            <h3 className="font-display text-2xl tracking-widest uppercase">
              {roundType?.name ?? 'Unbekannte Runde'}
            </h3>
            {roundType?.description && (
              <p className="text-sm text-muted-foreground">{roundType.description}</p>
            )}
          </div>
        </div>
        {editable ? (
          <EntryEditor
            room={room}
            entry={entry}
            position={position}
            onSave={(settings) => controls.onSetPlaylistEntrySettings(position, settings)}
          />
        ) : (
          <p className="text-sm text-muted-foreground">
            Die Einstellungen stehen während des Abends fest.
          </p>
        )}
      </section>
    </div>
  )
}

type EntryEditorProps = {
  room: RoomView
  entry: PlaylistEntryView
  position: number
  onSave: (settings: RoundSettings) => void
}

function EntryEditor({ room, entry, position, onSave }: EntryEditorProps) {
  const blocks = entry.roundType === null ? undefined : ROUND_TYPE_BLOCKS[entry.roundType]
  const roundTypeView = room.roundTypes.find((offered) => offered.id === entry.roundType)
  if (!blocks || !roundTypeView || !entry.settings) {
    return <p className="text-sm text-muted-foreground">Dieser Rundentyp ist nicht verfügbar.</p>
  }
  return (
    <EntrySettingsForm
      // A new form for another round or another game, so that no draft carries over.
      key={`${position}:${entry.roundType}`}
      blocks={blocks}
      settings={entry.settings}
      choices={roundTypeView.settingsChoices}
      idPrefix={`entry-${position}`}
      onSave={onSave}
    />
  )
}

type EntrySettingsFormProps = {
  blocks: RoundTypeBlocks
  settings: RoundSettings
  choices: SettingsFieldsProps['choices']
  idPrefix: string
  onSave: (settings: RoundSettings) => void
}

// Long enough to type a number of two or three digits before it is sent.
export const SAVE_DELAY_MS = 400

/**
 * Sends every change on its own, a moment after the last one, as long as every field holds a
 * valid value. A change still waiting is sent when the form goes away. Settings that arrive from
 * the room replace the form's values only while nothing waits to be sent.
 */
function EntrySettingsForm({
  blocks,
  settings,
  choices,
  idPrefix,
  onSave,
}: EntrySettingsFormProps) {
  const form = useRef<HTMLFormElement>(null)
  const [draft, changeDraft] = useState(settings)
  const [received, receive] = useState(settings)
  const [state, changeState] = useState<'idle' | 'waiting' | 'sent'>('idle')
  const pending = useRef<{ settings: RoundSettings; timer: number } | null>(null)
  const save = useRef(onSave)
  useEffect(() => {
    save.current = onSave
  }, [onSave])

  if (JSON.stringify(received) !== JSON.stringify(settings)) {
    receive(settings)
    if (state !== 'waiting') {
      changeDraft(settings)
    }
  }

  useEffect(
    () => () => {
      if (pending.current) {
        window.clearTimeout(pending.current.timer)
        save.current(pending.current.settings)
      }
    },
    [],
  )

  function change(next: RoundSettings) {
    changeDraft(next)
    if (pending.current) {
      window.clearTimeout(pending.current.timer)
      pending.current = null
    }
    changeState('waiting')
    const timer = window.setTimeout(() => {
      pending.current = null
      // The fields check themselves through their min, max and required; a change is sent only
      // once every field holds a valid value.
      if (form.current && !form.current.checkValidity()) {
        changeState('idle')
        return
      }
      save.current(next)
      changeState('sent')
    }, SAVE_DELAY_MS)
    pending.current = { settings: next, timer }
  }

  return (
    <form
      ref={form}
      noValidate
      className="flex flex-col gap-3"
      onSubmit={(event) => event.preventDefault()}
    >
      <blocks.SettingsFields
        settings={draft}
        onChange={change}
        idPrefix={idPrefix}
        choices={choices}
      />
      <p role="status" className="min-h-5 text-sm text-gold">
        {state === 'sent' && '✓ Gespeichert'}
      </p>
    </form>
  )
}
