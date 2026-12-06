import { cn } from '@/lib/utils'

export function ComicPopBackdrop({ sweeping = false }: { sweeping?: boolean }) {
  return (
    <div
      aria-hidden
      data-testid="look-backdrop"
      data-backdrop="comic-pop"
      className="stage-backdrop comic-pop-backdrop"
    >
      <span data-testid="halftone" className="comic-pop-halftone" />
      <span
        data-testid="ray-burst"
        className={cn('comic-pop-rays', sweeping && 'motion-safe:animate-ray-turn')}
      />
    </div>
  )
}
