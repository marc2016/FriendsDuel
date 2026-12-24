import type { PictureZoomSolution } from '@/generated/messages'
import { cn } from '@/lib/utils'

/** Author, licence and file page of the picture, as CC BY and CC BY-SA ask for. */
export function Attribution({
  solution,
  className,
}: {
  solution: PictureZoomSolution
  className?: string
}) {
  return (
    <p className={cn('text-muted-foreground wrap-anywhere', className)}>
      Bild: {solution.author ?? 'unbekannt'} ·{' '}
      {solution.licenceUrl ? (
        <a href={solution.licenceUrl} target="_blank" rel="noreferrer" className="underline">
          {solution.licence}
        </a>
      ) : (
        solution.licence
      )}{' '}
      · Ausschnitt ·{' '}
      <a href={solution.filePage} target="_blank" rel="noreferrer" className="underline">
        Wikimedia Commons
      </a>
    </p>
  )
}
