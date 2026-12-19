import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { TapRaceSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'
import { MODES } from '@/rounds/tapRace/tapRaceText'

export function TapRaceSettingsFields({ settings, onChange, idPrefix }: SettingsFieldsProps) {
  const { mode, heats, points } = settings as TapRaceSettings
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-mode`}>Ablauf</Label>
        <select
          id={`${idPrefix}-mode`}
          value={mode}
          onChange={(event) => onChange({ ...settings, mode: event.target.value })}
          className="h-12 w-full rounded-md border border-input bg-muted px-3 text-base text-foreground"
        >
          {MODES.map((each) => (
            <option key={each.value} value={each.value}>
              {each.name}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-heats`}>Läufe</Label>
        <Input
          id={`${idPrefix}-heats`}
          type="number"
          min={1}
          max={5}
          value={heats}
          onChange={(event) => onChange({ ...settings, heats: Number(event.target.value) })}
        />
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
