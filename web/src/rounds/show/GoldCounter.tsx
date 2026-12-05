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
        'relative flex min-w-[24cqmin] flex-col items-center rounded-[2cqmin] border-[0.5cqmin] border-gold bg-ink px-[3cqmin] pt-[0.6cqmin] pb-[0.4cqmin] shadow-[0_0_3cqmin_rgb(255_200_61/0.45),inset_0_0_2cqmin_rgb(255_200_61/0.18),0_0.7cqmin_0_var(--ink)]',
        className,
      )}
    >
      <span
        className={cn(
          'font-semibold tracking-[0.3em] whitespace-nowrap text-gold/80 uppercase',
          large ? 'text-[2.8cqmin]' : 'text-[2.2cqmin]',
        )}
      >
        {label}
      </span>
      <span
        key={bumpKey ?? 'still'}
        data-testid={testId}
        className={cn(
          'font-display leading-none text-gold tabular-nums [text-shadow:0_0_2.5cqmin_rgb(255_200_61/0.6)]',
          large ? 'text-[15cqmin]' : 'text-[10cqmin]',
          bumpKey !== undefined && 'motion-safe:animate-pot-bump',
        )}
      >
        {value}
      </span>
    </div>
  )
}
