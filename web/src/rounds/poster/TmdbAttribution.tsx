import { cn } from '@/lib/utils'

export function TmdbAttribution({ className }: { className?: string }) {
  return (
    <p className={cn('text-xs text-muted-foreground', className)}>
      Diese Anwendung verwendet die TMDB-API, wird aber von TMDB weder unterstützt noch
      zertifiziert.
    </p>
  )
}
