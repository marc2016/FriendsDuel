import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useLatestShowMoment } from '@/connection/showMoments'
import type { TestRoundSettings, TestRoundView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import type {
  PhoneViewProps,
  RoundContent,
  RoundTypeBlocks,
  SettingsFieldsProps,
  SpectatorViewProps,
} from '@/rounds/roundTypes'
import { ExampleClip } from '@/rounds/testRound/ExampleClip'

function TestRoundSettingsFields({ settings, onChange, idPrefix }: SettingsFieldsProps) {
  const { points } = settings as TestRoundSettings
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={`${idPrefix}-points`}>Punkte</Label>
      <Input
        id={`${idPrefix}-points`}
        type="number"
        min={1}
        value={points}
        onChange={(event) => onChange({ ...settings, points: Number(event.target.value) })}
      />
    </div>
  )
}

function FirstBuzzer({ content, className }: { content: RoundContent; className: string }) {
  const { firstBuzzer } = content as TestRoundView
  const buzz = useLatestShowMoment(
    (moment) => moment.type === 'roundEffect' && moment.roundType === 'testRound',
  )
  return (
    <p
      key={buzz?.id ?? 'no buzz'}
      className={cn('text-center', className, buzz && 'motion-safe:animate-pop')}
    >
      {firstBuzzer ? `${firstBuzzer} war zuerst` : 'Wer buzzert zuerst?'}
    </p>
  )
}

function TestRoundPhoneView({ content }: PhoneViewProps) {
  return <FirstBuzzer content={content} className="text-2xl font-extrabold" />
}

export function TestRoundSpectatorView({ content }: SpectatorViewProps) {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <FirstBuzzer
        content={content}
        className="font-display text-[12cqmin] tracking-wide wrap-anywhere uppercase"
      />
    </div>
  )
}

export const testRound: RoundTypeBlocks = {
  summary: (settings) => `${(settings as TestRoundSettings).points} Punkte`,
  SettingsFields: TestRoundSettingsFields,
  PhoneView: TestRoundPhoneView,
  SpectatorView: TestRoundSpectatorView,
  ExampleClip,
}
