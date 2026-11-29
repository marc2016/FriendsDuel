import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { TestRoundSettings, TestRoundView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import type { PhoneViewProps, RoundTypeBlocks, SettingsFieldsProps } from '@/rounds/roundTypes'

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

function TestRoundPhoneView({ content }: PhoneViewProps) {
  const { firstBuzzer } = content as TestRoundView
  return (
    <p
      key={firstBuzzer}
      className={cn(
        'text-center text-2xl font-extrabold',
        firstBuzzer && 'motion-safe:animate-pop',
      )}
    >
      {firstBuzzer ? `${firstBuzzer} war zuerst` : 'Wer buzzert zuerst?'}
    </p>
  )
}

export const testRound: RoundTypeBlocks = {
  summary: (settings) => `${(settings as TestRoundSettings).points} Punkte`,
  SettingsFields: TestRoundSettingsFields,
  PhoneView: TestRoundPhoneView,
}
