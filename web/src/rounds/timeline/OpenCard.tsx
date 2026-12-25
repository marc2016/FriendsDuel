import type { TimelineView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { CardPicture } from '@/rounds/timeline/CardPicture'
import { isLong, resultLine, yearText } from '@/rounds/timeline/timelineText'

// A low wall, such as that of a small laptop, needs the height for the line.
const LOW_WALL_HIDES = '[@container_round-view_(max-height:30rem)]:hidden'

type OpenCardProps = {
  view: TimelineView
  size: 'large' | 'small'
}

/** The card in play: without its year while a team looks for the gap, with everything after. */
export function OpenCard({ view, size }: OpenCardProps) {
  const { card, reveal } = view
  if (!card) return null
  const large = size === 'large'
  // A long line below needs the height, so the card gets flatter.
  const flat = large && isLong(view.line)
  return (
    <div
      key={`${view.cardNumber}-${reveal ? 'revealed' : 'open'}`}
      data-testid="open-card"
      className={cn(
        'flex items-center border-gold bg-card text-center motion-safe:animate-pop',
        large
          ? 'max-w-[96cqw] min-w-[60cqw] shrink-0 gap-[3cqmin] self-center border-[0.6cqmin] px-[3cqmin] py-[1cqmin] in-data-[look=animated]:rounded-3xl'
          : 'w-full gap-3 border-4 px-3 py-2 in-data-[look=animated]:rounded-2xl',
      )}
    >
      <CardPicture
        icon={card.icon}
        className={flat ? 'size-[11cqmin]' : large ? 'size-[15cqmin]' : 'size-16'}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <h2
          className={cn(
            'font-display leading-[1.05] text-balance wrap-anywhere text-gold',
            flat
              ? 'text-[max(1.125rem,4.6cqmin)]'
              : large
                ? 'text-[max(1.125rem,5.6cqmin)]'
                : 'text-2xl',
          )}
        >
          {card.title}
        </h2>
        <div
          className={cn(
            'leading-tight',
            large && 'text-[max(0.875rem,3.4cqmin)]',
            flat && 'flex flex-wrap items-baseline justify-center gap-x-[2cqmin]',
          )}
        >
          <p>{card.event}</p>
          {reveal ? (
            <p
              className={cn(
                'font-display leading-none text-gold',
                flat
                  ? 'text-[max(1.5rem,6.4cqmin)]'
                  : large
                    ? 'text-[max(1.5rem,8cqmin)]'
                    : 'text-4xl',
              )}
            >
              {yearText(view.line[reveal.position])}
            </p>
          ) : (
            <p className="text-muted-foreground">Jahr: ????</p>
          )}
        </div>
      </div>
    </div>
  )
}

/** Who found the gap, and the sentence about the event. */
export function RevealText({ view, size }: OpenCardProps) {
  const { reveal } = view
  if (!reveal) return null
  const large = size === 'large'
  return (
    <div
      className={cn('flex flex-col text-center leading-tight', large ? 'gap-[0.6cqmin]' : 'gap-1')}
    >
      <p
        role="status"
        className={cn(
          'font-semibold',
          large ? 'text-[max(1rem,4cqmin)]' : 'text-lg leading-tight',
          reveal.scorer === 'RED' && 'text-team-red-soft',
          reveal.scorer === 'BLUE' && 'text-team-blue-soft',
        )}
      >
        {resultLine(view)}
      </p>
      <p className={cn(large && 'text-[max(0.875rem,3.2cqmin)]')}>{reveal.fact}</p>
      <p
        className={cn(
          'text-muted-foreground',
          large ? cn('text-[max(0.8125rem,2.2cqmin)]', LOW_WALL_HIDES) : 'spare-on-phones text-sm',
        )}
      >
        Quelle: {reveal.source}
      </p>
    </div>
  )
}
