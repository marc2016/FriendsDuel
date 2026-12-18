import type { WhoAmILastResult } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { entryText } from '@/rounds/whoAmI/entryText'
import { useLatestEffectOf } from '@/rounds/whoAmI/whoAmIEffects'

export function LastResult({ result }: { result: WhoAmILastResult | null }) {
  const outcome = useLatestEffectOf('answered', 'missed')
  return (
    <p
      key={outcome?.id ?? 'no outcome'}
      role="status"
      className={cn(
        'panel w-full rounded-[1.4cqmin] px-[2cqmin] py-[0.8cqmin] text-center font-display text-round-line tracking-wide wrap-anywhere text-gold empty:invisible',
        outcome && 'motion-safe:animate-pop',
      )}
    >
      {result && `${result.player}: ${entryText(result.entry)}`}
    </p>
  )
}
