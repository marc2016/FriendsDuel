import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { ReactionRoundSettings } from '@/generated/messages'
import type { SettingsFieldsProps } from '@/rounds/roundTypes'

export function ReactionRoundSettingsFields({ settings, onChange, idPrefix }: SettingsFieldsProps) {
  const { heats, points } = settings as ReactionRoundSettings
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-heats`}>Durchgänge</Label>
        <Input
          id={`${idPrefix}-heats`}
          type="number"
          min={1}
          max={10}
          value={heats}
          onChange={(event) => onChange({ ...settings, heats: Number(event.target.value) })}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-points`}>Punkte je Durchgang</Label>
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
