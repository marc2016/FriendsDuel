import { NumberSetting, SelectSetting, SettingsGroups } from '@/components/settings/fields'
import type { EstimationDuelChoices, EstimationDuelSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

export function EstimationDuelSettingsFields({
  settings,
  onChange,
  idPrefix,
  choices,
}: SettingsFieldsProps) {
  const { questions, pack, secondsToEstimate, points, bullseyeBonus } =
    settings as EstimationDuelSettings
  const { packs } = choices as EstimationDuelChoices
  return (
    <SettingsGroups>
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
        id={`${idPrefix}-seconds-to-estimate`}
        label="Sekunden zum Schätzen"
        min={10}
        max={120}
        value={secondsToEstimate}
        onChange={(value) => onChange({ ...settings, secondsToEstimate: value })}
      />
      <NumberSetting
        id={`${idPrefix}-points`}
        label="Punkte je Frage"
        min={1}
        max={100}
        value={points}
        onChange={(value) => onChange({ ...settings, points: value })}
      />
      <NumberSetting
        id={`${idPrefix}-bullseye-bonus`}
        label="Bonus für einen Volltreffer"
        min={0}
        max={100}
        value={bullseyeBonus}
        onChange={(value) => onChange({ ...settings, bullseyeBonus: value })}
      />
    </SettingsGroups>
  )
}
