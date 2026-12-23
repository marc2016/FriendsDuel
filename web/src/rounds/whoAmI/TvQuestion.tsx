import type { WhoAmITurn } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { questionText } from '@/rounds/whoAmI/entryText'
import { useLatestEffectOf } from '@/rounds/whoAmI/whoAmIEffects'

export function TvQuestion({ turn }: { turn: WhoAmITurn }) {
  const asked = useLatestEffectOf('asked')
  return (
    <p
      key={asked?.id ?? 'not asked'}
      className={cn(
        'wide-wall:text-[11cqmin] wide-wall:leading-tight panel-lit rounded-[2cqmin] px-[3cqmin] py-[1.4cqmin] text-center font-display text-round-answer wrap-anywhere',
        asked && 'motion-safe:animate-pop',
      )}
    >
      {questionText(turn)}
    </p>
  )
}
