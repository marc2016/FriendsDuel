import { cn } from '@/lib/utils'

export function Logo({ className }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="FriendsDuel"
      className={cn(
        'inline-flex flex-col items-center gap-1 font-display leading-none tracking-wide uppercase motion-safe:animate-logo-float',
        className,
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 120 56" className="h-[1.1em] w-auto overflow-visible">
        <circle cx="36" cy="30" r="20" fill="var(--team-red)" />
        <circle cx="84" cy="30" r="20" fill="var(--team-blue)" />
        <path
          d="M66 0 L48 32 L59 32 L52 56 L74 22 L63 22 L70 0 Z"
          fill="var(--gold)"
          stroke="var(--ink)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>
      <span>
        Friends<span className="text-gold">Duel</span>
      </span>
    </span>
  )
}
