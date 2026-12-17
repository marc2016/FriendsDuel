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
      <span data-testid="led-wall" className="primetime-wall" />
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
      <span data-testid="centre-spotlight" className="primetime-cone primetime-cone-centre" />
      <span data-testid="stage-floor" className="primetime-floor" />
      <span data-testid="stage-horizon" className="primetime-horizon" />
      <span data-testid="team-wash" data-team="RED" className="primetime-wash primetime-wash-red" />
      <span
        data-testid="team-wash"
        data-team="BLUE"
        className="primetime-wash primetime-wash-blue"
      />
    </div>
  )
}
