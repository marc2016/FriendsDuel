import { cn } from '@/lib/utils'

type GoldCounterProps = {
  label: string
  value: number
  // A new key bumps the number once, as when points change during the show.
  bumpKey?: number
  testId?: string
  large?: boolean
  className?: string
}

// The big gold number of a show, such as the pot. Screen readers get the value elsewhere.
export function GoldCounter({
  label,
  value,
  bumpKey,
  testId,
  large = false,
  className,
}: GoldCounterProps) {
  return (
    <div
      aria-hidden
      className={cn(
        'panel relative flex min-w-[24cqmin] flex-col items-center overflow-hidden rounded-[2cqmin] px-[3cqmin] pt-[0.6cqmin] pb-[0.4cqmin] wide-wall:flex-row wide-wall:justify-center wide-wall:gap-[2cqmin]',
        className,
      )}
    >
      <span
        className={cn(
          'font-semibold tracking-[0.4em] whitespace-nowrap text-gold uppercase',
          large ? 'text-round-detail' : 'text-round-caption',
        )}
      >
        {label}
      </span>
      <span
        key={bumpKey ?? 'still'}
        data-testid={testId}
        className={cn(
          'show-number leading-none',
          large ? 'text-[15cqmin]' : 'text-[10cqmin]',
          bumpKey !== undefined && 'motion-safe:animate-pot-bump',
        )}
      >
        {value}
      </span>
    </div>
  )
}
