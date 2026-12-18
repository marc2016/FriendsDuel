import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import type { TowerDefenseSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

export function TowerDefenseSettingsFields({ settings, onChange, idPrefix }: SettingsFieldsProps) {
  const { seconds, fieldMode, points } = settings as TowerDefenseSettings
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-seconds`}>Spieldauer (Sekunden)</Label>
        <Input
          id={`${idPrefix}-seconds`}
          type="number"
          min={60}
          max={600}
          value={seconds}
          onChange={(event) => onChange({ ...settings, seconds: Number(event.target.value) })}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-field-mode`}>Spielfeld</Label>
        <NativeSelect
          id={`${idPrefix}-field-mode`}
          value={fieldMode}
          onChange={(event) => onChange({ ...settings, fieldMode: event.target.value })}
        >
          <option value="team">Teamfeld</option>
          <option value="player">Feld je Spieler</option>
        </NativeSelect>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-points`}>Punkte für den Sieg</Label>
        <Input
          id={`${idPrefix}-points`}
          type="number"
          min={1}
          max={100}
          value={points}
          onChange={(event) => onChange({ ...settings, points: Number(event.target.value) })}
        />
      </div>
    </div>
  )
}
