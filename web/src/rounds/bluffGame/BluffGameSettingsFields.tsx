import { NumberSetting, SelectSetting, SettingsGroups } from '@/components/settings/fields'
import type { BluffGameChoices, BluffGameSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

export function BluffGameSettingsFields({
  settings,
  onChange,
  idPrefix,
  choices,
}: SettingsFieldsProps) {
  const { questions, pack, secondsToBluff, secondsToVote, pointsForTruth, pointsPerFooled } =
    settings as BluffGameSettings
  const { packs } = choices as BluffGameChoices
  return (
    <SettingsGroups>
      <p className="text-sm text-muted-foreground">Am meisten Spaß ab 3 Spielern.</p>
      <NumberSetting
        id={`${idPrefix}-questions`}
        label="Zahl der Fragen"
        min={1}
        max={10}
        value={questions}
        onChange={(value) => onChange({ ...settings, questions: value })}
      />
      <SelectSetting
        id={`${idPrefix}-pack`}
        label="Paket"
        value={pack ?? ''}
        onChange={(value) => {
          const chosen = packs.find((offered) => offered.id === value)
          onChange({ ...settings, pack: chosen?.id ?? null, packName: chosen?.name ?? null })
        }}
      >
        <option value="">Alle Pakete</option>
        {packs.map((offered) => (
          <option key={offered.id} value={offered.id}>
            {offered.hasQuestions ? offered.name : `${offered.name} (keine Fragen)`}
          </option>
        ))}
      </SelectSetting>
      <NumberSetting
        id={`${idPrefix}-seconds-to-bluff`}
        label="Sekunden zum Bluffen"
        min={20}
        max={180}
        value={secondsToBluff}
        onChange={(value) => onChange({ ...settings, secondsToBluff: value })}
      />
      <NumberSetting
        id={`${idPrefix}-seconds-to-vote`}
        label="Sekunden zum Abstimmen"
        min={10}
        max={90}
        value={secondsToVote}
        onChange={(value) => onChange({ ...settings, secondsToVote: value })}
      />
      <NumberSetting
        id={`${idPrefix}-points-for-truth`}
        label="Punkte für die Wahrheit"
        min={1}
        max={100}
        value={pointsForTruth}
        onChange={(value) => onChange({ ...settings, pointsForTruth: value })}
      />
      <NumberSetting
        id={`${idPrefix}-points-per-fooled`}
        label="Punkte je hereingelegtem Spieler"
        min={1}
        max={100}
        value={pointsPerFooled}
        onChange={(value) => onChange({ ...settings, pointsPerFooled: value })}
      />
    </SettingsGroups>
  )
}
