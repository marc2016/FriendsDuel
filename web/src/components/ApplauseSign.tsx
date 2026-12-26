import { cn } from '@/lib/utils'
import { useAudience } from '@/looks/studioRoom/useAudience'

/** The sign that asks the audience of the studio to applaud; it is lit as long as they do. */
export function ApplauseSign({ large }: { large: boolean }) {
  const reaction = useAudience()
  if (!reaction || reaction === 'ooh') return null
  return (
    <p
      data-testid="applause-sign"
      aria-hidden="true"
      className={cn('applause-sign', large && 'applause-sign-large')}
    >
      Applaus
    </p>
  )
}
