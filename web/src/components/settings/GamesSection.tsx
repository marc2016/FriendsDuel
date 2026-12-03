import { useState } from 'react'
import { Button } from '@/components/ui/button'
import type { RoomView } from '@/generated/messages'
import {
  nameOfRoundType,
  ROUND_TYPE_BLOCKS,
  type RoundSettings,
  type RoundTypeBlocks,
  type SettingsFieldsProps,
} from '@/rounds/roundTypes'

export type GamesControls = {
  onSetPlaylistEntrySettings: (position: number, settings: RoundSettings) => void
}

type GamesSectionProps = {
  room: RoomView
  controls: GamesControls
}

export function GamesSection({ room, controls }: GamesSectionProps) {
  const editable = room.phase === 'LOBBY'
  return (
    <div className="flex flex-col gap-3">
      {!editable && (
        <p className="text-sm text-muted-foreground">
          Die Einstellungen der Runden stehen während des Abends fest.
        </p>
      )}
      {room.playlist.length === 0 && (
        <p className="text-sm text-muted-foreground">Es gibt noch keine Runden zum Einstellen.</p>
      )}
      <ol className="flex flex-col gap-2">
        {room.playlist.map((entry, position) => {
          const blocks = ROUND_TYPE_BLOCKS[entry.roundType]
          const roundTypeView = room.roundTypes.find((offered) => offered.id === entry.roundType)
          return (
            <li key={position} className="flex flex-col gap-1">
              <span className="font-medium">
                Runde {position + 1} · {nameOfRoundType(room.roundTypes, entry.roundType)}
              </span>
              {!blocks || !roundTypeView ? (
                <span className="text-sm text-muted-foreground">
                  Dieser Rundentyp ist nicht verfügbar.
                </span>
              ) : editable ? (
                <EntrySettingsForm
                  key={`${entry.roundType}:${JSON.stringify(entry.settings)}`}
                  blocks={blocks}
                  settings={entry.settings}
                  choices={roundTypeView.settingsChoices}
                  idPrefix={`entry-${position}`}
                  applyLabel={`Runde ${position + 1} übernehmen`}
                  onApply={(draft) => controls.onSetPlaylistEntrySettings(position, draft)}
                />
              ) : (
                <span className="text-sm text-muted-foreground">
                  {blocks.summary(entry.settings)}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </div>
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
      className="flex flex-col gap-2"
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
      <Button type="submit" variant="outline" aria-label={applyLabel}>
        Übernehmen
      </Button>
    </form>
  )
}
