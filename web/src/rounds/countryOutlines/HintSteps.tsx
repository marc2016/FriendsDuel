import type { CountryOutlinesView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { pointsText, stepsOf } from '@/rounds/countryOutlines/texts'

/** The outline and its three hints in a row, the current one lit. */
export function HintSteps({ view }: { view: CountryOutlinesView }) {
  return (
    <ol aria-label="Hinweise" className="grid w-full shrink-0 grid-cols-4 gap-[1cqmin]">
      {stepsOf(view).map(({ name, points }, index) => (
        <li
          key={name}
          aria-current={index === view.hints ? 'step' : undefined}
          className={cn(
            'flex flex-col items-center justify-center border-[0.4cqmin] px-[0.6cqmin] py-[0.8cqmin] text-center text-round-caption leading-tight font-semibold in-data-[look=animated]:rounded-[1.6cqmin]',
            index === view.hints
              ? 'border-gold bg-gold text-primary-foreground'
              : 'border-border bg-secondary text-secondary-foreground',
            index < view.hints && 'opacity-55',
          )}
        >
          <span>{name}</span>
          <span>{pointsText(points)}</span>
        </li>
      ))}
    </ol>
  )
}
