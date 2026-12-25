import { NumberSetting, SelectSetting, SettingsGroups } from '@/components/settings/fields'
import type { TimelineChoices, TimelineSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

// An even number, so that both teams place as many cards.
const CARD_COUNTS = [4, 6, 8, 10, 12]

export function TimelineSettingsFields({
  settings,
  onChange,
  idPrefix,
  choices,
}: SettingsFieldsProps) {
  const { cards, pack, secondsToPlace, secondsToSteal, points, stealPoints } =
    settings as TimelineSettings
  const { packs } = choices as TimelineChoices
  return (
    <SettingsGroups>
      <SelectSetting
        id={`${idPrefix}-cards`}
        label="Zahl der Karten"
        value={String(cards)}
        onChange={(value) => onChange({ ...settings, cards: Number(value) })}
      >
        {CARD_COUNTS.map((count) => (
          <option key={count} value={count}>
            {count}
          </option>
        ))}
      </SelectSetting>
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
            {offered.hasCards ? offered.name : `${offered.name} (keine Karten)`}
          </option>
        ))}
      </SelectSetting>
      <NumberSetting
        id={`${idPrefix}-seconds-to-place`}
        label="Sekunden zum Einordnen"
        min={10}
        max={120}
        value={secondsToPlace}
        onChange={(value) => onChange({ ...settings, secondsToPlace: value })}
      />
      <NumberSetting
        id={`${idPrefix}-seconds-to-steal`}
        label="Sekunden zum Klauen"
        min={5}
        max={60}
        value={secondsToSteal}
        onChange={(value) => onChange({ ...settings, secondsToSteal: value })}
      />
      <NumberSetting
        id={`${idPrefix}-points`}
        label="Punkte je richtiger Karte"
        min={1}
        max={100}
        value={points}
        onChange={(value) => onChange({ ...settings, points: value })}
      />
      <NumberSetting
        id={`${idPrefix}-steal-points`}
        label="Punkte fürs Klauen"
        min={1}
        max={100}
        value={stealPoints}
        onChange={(value) => onChange({ ...settings, stealPoints: value })}
      />
      <p className="text-sm text-muted-foreground">
        In der zweiten Hälfte der Karten zählen alle Punkte doppelt.
      </p>
    </SettingsGroups>
  )
}
