import { NumberSetting, SelectSetting, SettingsGroups } from '@/components/settings/fields'
import type { PictureZoomChoices, PictureZoomSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

export function PictureZoomSettingsFields({
  settings,
  onChange,
  idPrefix,
  choices,
}: SettingsFieldsProps) {
  const zoom = settings as PictureZoomSettings
  const { packs } = choices as PictureZoomChoices
  return (
    <SettingsGroups>
      <NumberSetting
        id={`${idPrefix}-pictures`}
        label="Zahl der Bilder"
        min={1}
        max={10}
        value={zoom.pictures}
        onChange={(pictures) => onChange({ ...zoom, pictures })}
      />
      <SelectSetting
        id={`${idPrefix}-pack`}
        label="Paket"
        value={zoom.pack ?? ''}
        onChange={(value) => {
          const chosen = packs.find((offered) => offered.id === value)
          onChange({ ...zoom, pack: chosen?.id ?? null, packName: chosen?.name ?? null })
        }}
      >
        <option value="">Alle Pakete</option>
        {packs.map((offered) => (
          <option key={offered.id} value={offered.id}>
            {offered.hasPictures ? offered.name : `${offered.name} (keine Bilder)`}
          </option>
        ))}
      </SelectSetting>
      <NumberSetting
        id={`${idPrefix}-seconds-to-full`}
        label="Sekunden, bis das Bild ganz zu sehen ist"
        min={15}
        max={40}
        value={zoom.secondsToFull}
        onChange={(secondsToFull) => onChange({ ...zoom, secondsToFull })}
      />
      <p className="text-xs text-muted-foreground">
        Die Bilder kommen von Wikimedia Commons, nur unter freien Lizenzen (gemeinfrei, CC0, CC BY,
        CC BY-SA). Urheber und Lizenz stehen nach jedem Bild.
      </p>
    </SettingsGroups>
  )
}
