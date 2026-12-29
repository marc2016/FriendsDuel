import { cn } from '@/lib/utils'
import { useMediaQuery } from '@/lib/useWideScreen'
import type { TimelineView } from '@/generated/messages'
import { CardPicture } from '@/rounds/timeline/CardPicture'
import { gapInWords, isLong, tippersOf, yearText } from '@/rounds/timeline/timelineText'

// The wall of a tablet held upright is narrow, but has the height for more rows.
const CARDS_PER_ROW_UPRIGHT = 4
const UPRIGHT = '(orientation: portrait)'
// In percent of the width of the wall; the gaps between the cards take the rest. Once the card is
// revealed nobody chooses any more, so the gaps leave more room to the titles.
const WIDEST_CARD = 21
const ROOM_FOR_CARDS = 80
const ROOM_FOR_CARDS_REVEALED = 92

type TimelineBoardProps = {
  view: TimelineView
  /** Without it the gaps only show the tips. */
  onChoose?: (gap: number) => void
  /** The 3D show draws the cards of the own screen where they are here, below the buttons. */
  own?: boolean
}

/**
 * The line with its cards on a large screen, as on the television. The gaps lie between the cards;
 * a gap somebody is for is marked, and on the own screen a click chooses it.
 */
export function TimelineBoard({ view, onChoose, own }: TimelineBoardProps) {
  const { line } = view
  const spots = own && !view.reveal
  const upright = useMediaQuery(UPRIGHT)
  const rows = upright ? Math.ceil(line.length / CARDS_PER_ROW_UPRIGHT) : isLong(line) ? 2 : 1
  const perRow = Math.ceil(line.length / rows)
  const room = view.reveal ? ROOM_FOR_CARDS_REVEALED : ROOM_FOR_CARDS
  return (
    <div className="flex w-full shrink-0 flex-col gap-[1.2cqh]" data-testid="timeline">
      {Array.from({ length: rows }, (_, row) => {
        const first = row * perRow
        return (
          <ol
            key={row}
            aria-label={rows === 1 ? 'Zeitstrahl' : `Zeitstrahl, Reihe ${row + 1}`}
            className="relative flex items-stretch justify-center pb-[2.6cqh] before:absolute before:inset-x-0 before:bottom-[0.9cqh] before:h-[0.6cqh] before:bg-gold"
          >
            {row === 0 && <Gap view={view} gap={0} onChoose={onChoose} spots={spots} />}
            {line.slice(first, first + perRow).map((card, index) => {
              const position = first + index
              return [
                <li
                  key={card.title}
                  data-testid="line-card"
                  data-stage-spot={spots ? `card-${position}` : undefined}
                  style={{ maxWidth: `${Math.min(WIDEST_CARD, room / perRow)}cqw` }}
                  className={cn(
                    'relative flex min-w-0 flex-1 flex-col items-center border-[0.4cqmin] bg-card px-[0.5cqw] py-[0.8cqh] text-center',
                    'after:absolute after:-bottom-[2.6cqh] after:size-[1.8cqmin] after:bg-(--lamp-lit)',
                    view.reveal?.position === position
                      ? 'border-gold motion-safe:animate-pop'
                      : 'border-(--wall-frame)',
                  )}
                >
                  {rows < 3 && (
                    <CardPicture
                      icon={card.icon}
                      className={
                        rows === 1
                          ? 'size-[12cqmin]'
                          : 'size-[4cqmin] [@container_round-view_(max-height:30rem)]:hidden'
                      }
                    />
                  )}
                  <span
                    className={cn(
                      'my-auto line-clamp-6 w-full leading-[1.05] wrap-break-word hyphens-auto',
                      rows === 1
                        ? 'text-[max(0.875rem,3.3cqmin)]'
                        : 'text-[max(0.875rem,2.5cqmin)] [@container_round-view_(max-height:22rem)]:line-clamp-4 [@container_round-view_(max-height:22rem)]:text-xs',
                    )}
                  >
                    {card.title}
                  </span>
                  <span
                    className={cn(
                      'font-display leading-none text-balance text-gold',
                      rows === 1 ? 'text-[max(1rem,4.4cqmin)]' : 'text-[max(1rem,3.1cqmin)]',
                    )}
                  >
                    {yearText(card)}
                  </span>
                </li>,
                <Gap
                  key={`gap-${position + 1}`}
                  view={view}
                  gap={position + 1}
                  onChoose={onChoose}
                  spots={spots}
                />,
              ]
            })}
          </ol>
        )
      })}
    </div>
  )
}

type GapProps = {
  view: TimelineView
  gap: number
  onChoose?: (gap: number) => void
  spots?: boolean
}

function Gap({ view, gap, onChoose, spots }: GapProps) {
  const wrong = view.wrongGap === gap
  const tippers = tippersOf(view, gap)
  const mark = (
    <>
      {tippers.length > 0 && (
        <span className="relative z-1 flex size-[3.4cqmin] items-center justify-center bg-gold text-[3cqmin] leading-none text-primary-foreground">
          {tippers.length}
        </span>
      )}
      {wrong && <span className="text-[6cqmin] leading-none text-destructive">✗</span>}
      <span
        className={cn(
          'w-0 flex-1 border-l-[0.4cqmin] border-dashed',
          tippers.length > 0 ? 'border-gold' : 'border-transparent',
          onChoose && !wrong && 'border-(--wall-frame) group-hover:border-gold',
          onChoose && tippers.length > 0 && 'border-gold',
        )}
      />
    </>
  )
  const look = 'group flex w-full flex-1 flex-col items-center'
  return (
    <li
      className={cn(
        'flex shrink-0',
        onChoose ? 'w-[3.4cqw]' : view.reveal ? 'w-[0.9cqw]' : 'w-[2.4cqw]',
      )}
      data-testid={`gap-${gap}`}
      data-stage-spot={spots ? `gap-${gap}` : undefined}
    >
      {onChoose && !wrong ? (
        <button
          type="button"
          aria-label={`${gapInWords(view.line, gap)} einordnen`}
          aria-pressed={tippers.includes(view.me ?? '')}
          title={gapInWords(view.line, gap)}
          className={cn(
            look,
            'cursor-pointer outline-none hover:bg-gold/20 focus-visible:bg-gold/20 aria-pressed:bg-gold/30',
          )}
          onClick={() => onChoose(gap)}
        >
          {mark}
        </button>
      ) : (
        <span aria-hidden="true" className={look}>
          {mark}
        </span>
      )}
    </li>
  )
}
