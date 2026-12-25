import { cn } from '@/lib/utils'
import potato from '@/rounds/hotPotato/icon.svg'
import puff from '@/rounds/hotPotato/puff.svg'
import softPuff from '@/looks/trickfilm/puff.svg'
import { useLook } from '@/looks/lookContext'
import { softIconSource } from '@/components/GameIcon'

/** The hot potato with its steam, drawn as the look has it. */
export function Potato({ className }: { className?: string }) {
  const look = useLook()
  return (
    <img
      src={look === 'animated' ? softIconSource('hotPotato') : potato}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={cn('pixel-picture', className)}
    />
  )
}

/** A harmless puff of steam with mashed potato flying about. */
export function Puff({ className }: { className?: string }) {
  const look = useLook()
  return (
    <img
      src={look === 'animated' ? softPuff : puff}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={cn('pixel-picture motion-safe:animate-pop', className)}
    />
  )
}
