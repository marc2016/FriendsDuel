import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { TestRoundSettings } from '@/generated/messages'
import type { RoundTypeBlocks, SettingsFieldsProps } from '@/rounds/roundTypes'

function TestRoundSettingsFields({ settings, onChange }: SettingsFieldsProps) {
  const { points } = settings as TestRoundSettings
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="test-round-points">Punkte</Label>
      <Input
        id="test-round-points"
        type="number"
        min={1}
        value={points}
        onChange={(event) => onChange({ ...settings, points: Number(event.target.value) })}
      />
    </div>
  )
}

export const testRound: RoundTypeBlocks = {
  summary: (settings) => `${(settings as TestRoundSettings).points} Punkte`,
  SettingsFields: TestRoundSettingsFields,
}
