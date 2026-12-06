import { cn } from '@/lib/utils'

const CONES = ['left-[24%] [--spotlight-tilt:14deg]', 'left-[76%] [--spotlight-tilt:-14deg]']

export function PrimetimeBackdrop({ sweeping = false }: { sweeping?: boolean }) {
  return (
    <div
      aria-hidden
      data-testid="look-backdrop"
      data-backdrop="primetime"
      className="stage-backdrop primetime-backdrop"
    >
      {CONES.map((placement) => (
        <span
          key={placement}
          data-testid="spotlight"
          className={cn(
            'primetime-cone',
            sweeping && 'motion-safe:animate-spotlight-sweep',
            placement,
          )}
        />
      ))}
      <span data-testid="stage-floor" className="primetime-floor" />
      <span data-testid="stage-horizon" className="primetime-horizon" />
    </div>
  )
}
