import { NumberSetting, SelectSetting, SettingsGroups } from '@/components/settings/fields'
import type { UndercoverChoices, UndercoverSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

export function UndercoverSettingsFields({
  settings,
  onChange,
  idPrefix,
  choices,
}: SettingsFieldsProps) {
  const current = settings as UndercoverSettings
  const { packs } = choices as UndercoverChoices
  const change = (changed: Partial<UndercoverSettings>) => onChange({ ...current, ...changed })
  return (
    <SettingsGroups>
      <NumberSetting
        id={`${idPrefix}-pairs`}
        label="Zahl der Wortpaare"
        min={1}
        max={5}
        value={current.pairs}
        onChange={(pairs) => change({ pairs })}
      />
      <SelectSetting
        id={`${idPrefix}-pack`}
        label="Paket"
        value={current.pack ?? ''}
        onChange={(value) => {
          const chosen = packs.find((offered) => offered.id === value)
          change({ pack: chosen?.id ?? null, packName: chosen?.name ?? null })
        }}
      >
        <option value="">Alle Pakete</option>
        {packs.map((offered) => (
          <option key={offered.id} value={offered.id}>
            {offered.hasPairs ? offered.name : `${offered.name} (keine Paare)`}
          </option>
        ))}
      </SelectSetting>
      <NumberSetting
        id={`${idPrefix}-clue-rounds`}
        label="Hinweisrunden"
        min={1}
        max={3}
        value={current.clueRounds}
        onChange={(clueRounds) => change({ clueRounds })}
      />
      <NumberSetting
        id={`${idPrefix}-seconds-per-clue`}
        label="Sekunden je Hinweis"
        min={10}
        max={90}
        value={current.secondsPerClue}
        onChange={(secondsPerClue) => change({ secondsPerClue })}
      />
      <NumberSetting
        id={`${idPrefix}-seconds-to-vote`}
        label="Sekunden zum Abstimmen"
        min={15}
        max={120}
        value={current.secondsToVote}
        onChange={(secondsToVote) => change({ secondsToVote })}
      />
      <NumberSetting
        id={`${idPrefix}-points`}
        label="Punkte je Wortpaar"
        min={1}
        max={100}
        value={current.points}
        onChange={(points) => change({ points })}
      />
    </SettingsGroups>
  )
}
