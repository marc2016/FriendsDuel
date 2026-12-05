import type { PosterRoundView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { usePosterShowMoment } from '@/rounds/poster/posterEffects'
import { ShowBadge, type Badge } from '@/rounds/show/ShowBadge'

function badgeOf({ phase, answering, answeringTeam, solution }: PosterRoundView): Badge | null {
  switch (phase) {
    case 'revealing':
      return { text: 'Buzzer frei!' }
    case 'answering':
      return { text: `${answering} antwortet`, team: answeringTeam ?? undefined }
    case 'resolved':
      return solution?.solvedBy ? { text: 'Gelöst!' } : { text: 'Nicht erkannt', muted: true }
    case 'unavailable':
    case 'over':
      return null
  }
}

export function PosterPhaseBadge({ view }: { view: PosterRoundView }) {
  const buzz = usePosterShowMoment('buzzed')
  const badge = badgeOf(view)
  if (!badge) {
    return null
  }
  const popping = view.phase === 'answering' && buzz !== undefined
  return (
    <ShowBadge
      key={popping ? buzz.id : 'still'}
      badge={badge}
      className={cn('min-w-0 truncate', popping && 'motion-safe:animate-pop')}
    />
  )
}
