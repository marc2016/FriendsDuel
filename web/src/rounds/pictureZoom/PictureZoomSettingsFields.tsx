import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import type { PictureZoomChoices, PictureZoomSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

type NumberFieldProps = {
  id: string
  label: string
  min: number
  max: number
  value: number
  onChange: (value: number) => void
}

function NumberField({ id, label, min, max, value, onChange }: NumberFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  )
}

export function PictureZoomSettingsFields({
  settings,
  onChange,
  idPrefix,
  choices,
}: SettingsFieldsProps) {
  const zoom = settings as PictureZoomSettings
  const { packs } = choices as PictureZoomChoices
  return (
    <div className="flex flex-col gap-3">
      <NumberField
        id={`${idPrefix}-pictures`}
        label="Zahl der Bilder"
        min={1}
        max={10}
        value={zoom.pictures}
        onChange={(pictures) => onChange({ ...zoom, pictures })}
      />
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-pack`}>Paket</Label>
        <NativeSelect
          id={`${idPrefix}-pack`}
          value={zoom.pack ?? ''}
          onChange={(event) => {
            const chosen = packs.find((offered) => offered.id === event.target.value)
            onChange({ ...zoom, pack: chosen?.id ?? null, packName: chosen?.name ?? null })
          }}
        >
          <option value="">Alle Pakete</option>
          {packs.map((offered) => (
            <option key={offered.id} value={offered.id}>
              {offered.hasPictures ? offered.name : `${offered.name} (keine Bilder)`}
            </option>
          ))}
        </NativeSelect>
      </div>
      <NumberField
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
    </div>
  )
}
