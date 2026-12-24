import type { TimelineView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { CardPicture } from '@/rounds/timeline/CardPicture'
import { gapInWords, namesInWords, tippersOf, yearText } from '@/rounds/timeline/timelineText'

type GapListProps = {
  view: TimelineView
  /** Without it the line is only shown, with the tips of the others. */
  onChoose?: (gap: number) => void
}

/** The line on a phone, from top to bottom, with a button in every gap that can be chosen. */
export function GapList({ view, onChoose }: GapListProps) {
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
        className="frame-quiet min-h-11 w-full bg-secondary px-3 py-1 text-secondary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring active:translate-y-0.5 aria-pressed:border-gold aria-pressed:font-bold"
        onClick={() => onChoose(gap)}
      >
        {names === '' ? place : `${place}: ${names}`}
      </button>
    </li>
  )
}
