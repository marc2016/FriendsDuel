import type { TimelineView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { CardPicture } from '@/rounds/timeline/CardPicture'
import { gapInWords, namesInWords, tippersOf, yearText } from '@/rounds/timeline/timelineText'

type GapListProps = {
  view: TimelineView
  /** Without it the line is only shown, with the tips of the others. */
  onChoose?: (gap: number) => void
}

// Up to this many cards and the gaps between them stand below each other without scrolling.
const CARDS_BELOW_EACH_OTHER = 2
// More gaps than this need a third column.
const GAPS_IN_TWO_COLUMNS = 8

/** The line on a phone, with a button in every gap that can be chosen. */
export function GapList({ view, onChoose }: GapListProps) {
  if (view.line.length > CARDS_BELOW_EACH_OTHER) {
    return onChoose ? <GapButtons view={view} onChoose={onChoose} /> : <LineInColumns view={view} />
  }
  return (
    <ol aria-label="Zeitstrahl" className="flex w-full flex-col gap-1 bg-background p-2">
      <GapRow view={view} gap={0} onChoose={onChoose} />
      {view.line.map((card, position) => [
        <li
          key={card.title}
          className={cn(
            'flex items-center gap-2 px-2 leading-tight',
            view.reveal?.position === position &&
              'border-3 border-gold py-1 motion-safe:animate-pop',
          )}
        >
          <CardPicture icon={card.icon} className="size-6" />
          <span className="shrink-0 font-display text-xl text-gold">{yearText(card)}</span>
          <span className="min-w-0 wrap-anywhere">{card.title}</span>
        </li>,
        <GapRow key={`gap-${position + 1}`} view={view} gap={position + 1} onChoose={onChoose} />,
      ])}
    </ol>
  )
}

/** A long line while choosing: only its gaps, each named after the years around it. */
function GapButtons({ view, onChoose }: Required<GapListProps>) {
  const { line } = view
  const gaps = Array.from({ length: line.length + 1 }, (_, gap) => gap)
  return (
    <ol
      aria-label="Zeitstrahl"
      className={cn(
        'grid w-full gap-1 bg-background p-1',
        gaps.length > GAPS_IN_TWO_COLUMNS ? 'grid-cols-3' : 'grid-cols-2',
      )}
    >
      {gaps.map((gap) => {
        if (view.wrongGap === gap) {
          return (
            <li key={gap} className="self-center text-center text-sm text-destructive">
              ✗ Hier war es falsch
            </li>
          )
        }
        const tippers = tippersOf(view, gap)
        return (
          <li key={gap} className="min-w-0">
            <button
              type="button"
              aria-label={`${gapInWords(line, gap)} einordnen`}
              aria-pressed={tippers.includes(view.me ?? '')}
              className={cn(GAP_BUTTON, 'h-full px-1')}
              onClick={() => onChoose(gap)}
            >
              <span className="block leading-tight">{yearsAround(view, gap)}</span>
              {tippers.length > 0 && (
                <span className="block truncate text-sm leading-tight">
                  {namesInWords(tippers)}
                </span>
              )}
            </button>
          </li>
        )
      })}
    </ol>
  )
}

function yearsAround({ line }: TimelineView, gap: number) {
  if (gap === 0) return `vor ${yearText(line[0])}`
  if (gap === line.length) return `nach ${yearText(line[gap - 1])}`
  return `${yearText(line[gap - 1])} – ${yearText(line[gap])}`
}

/** A long line to look at, row by row, with the tips of the others in between. */
function LineInColumns({ view }: { view: TimelineView }) {
  return (
    <ol aria-label="Zeitstrahl" className="grid w-full grid-cols-2 gap-1 bg-background p-1 text-sm">
      <GapRow view={view} gap={0} />
      {view.line.map((card, position) => [
        <li
          key={card.title}
          className={cn(
            'flex min-w-0 items-center gap-1 leading-tight',
            view.reveal?.position === position &&
              'border-3 border-gold px-1 motion-safe:animate-pop',
          )}
        >
          <span className="shrink-0 font-display text-lg leading-tight text-gold">
            {yearText(card)}
          </span>
          <span className="truncate">{card.title}</span>
        </li>,
        <GapRow key={`gap-${position + 1}`} view={view} gap={position + 1} />,
      ])}
    </ol>
  )
}

const GAP_BUTTON =
  'frame-quiet min-h-11 w-full bg-secondary py-1 text-secondary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring active:translate-y-0.5 aria-pressed:border-gold aria-pressed:font-bold'

function GapRow({ view, gap, onChoose }: GapListProps & { gap: number }) {
  const tippers = tippersOf(view, gap)
  const names = namesInWords(tippers)
  if (view.wrongGap === gap) {
    return <li className="py-1 text-center text-sm text-destructive">✗ Hier war es falsch</li>
  }
  if (!onChoose) {
    return names === '' ? null : (
      <li className="border-3 border-dashed border-gold py-1 text-center">hier: {names}</li>
    )
  }
  const place = gap === 0 ? 'davor' : gap === view.line.length ? 'danach' : 'hier dazwischen'
  return (
    <li>
      <button
        type="button"
        aria-label={`${gapInWords(view.line, gap)} einordnen`}
        aria-pressed={tippers.includes(view.me ?? '')}
        className={cn(GAP_BUTTON, 'px-3')}
        onClick={() => onChoose(gap)}
      >
        {names === '' ? place : `${place}: ${names}`}
      </button>
    </li>
  )
}
