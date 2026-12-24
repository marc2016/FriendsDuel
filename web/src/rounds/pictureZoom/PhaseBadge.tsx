import type { PictureZoomView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { usePictureZoomMoment } from '@/rounds/pictureZoom/pictureZoomEffects'
import { ShowBadge, type Badge } from '@/rounds/show/ShowBadge'

function badgeOf({ phase, answering, answeringTeam, solution }: PictureZoomView): Badge | null {
  switch (phase) {
    case 'countdown':
      return { text: 'Gleich geht’s los', muted: true }
    case 'zooming':
      return { text: 'Buzzer frei!' }
    case 'overtime':
      return { text: 'Nachspielzeit' }
    case 'answering':
      return { text: `${answering} antwortet`, team: answeringTeam ?? undefined }
    case 'resolving':
      return solution?.solvedBy ? { text: 'Erkannt!' } : { text: 'Nicht erkannt', muted: true }
    case 'unavailable':
    case 'over':
      return null
  }
}

export function PhaseBadge({ view, className }: { view: PictureZoomView; className?: string }) {
  const buzz = usePictureZoomMoment('buzzed')
  const badge = badgeOf(view)
  if (!badge) {
    return null
  }
  const popping = view.phase === 'answering' && buzz !== undefined
  return (
    <ShowBadge
      key={popping ? buzz.id : 'still'}
      badge={badge}
      className={cn('max-w-full', popping && 'motion-safe:animate-pop', className)}
    />
  )
}
