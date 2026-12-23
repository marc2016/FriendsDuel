import { cn } from '@/lib/utils'
import potato from '@/rounds/hotPotato/icon.svg'
import puff from '@/rounds/hotPotato/puff.svg'

/** The hot potato with its steam, a pixel graphic. */
export function Potato({ className }: { className?: string }) {
  return (
    <img
      src={potato}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={cn('[image-rendering:pixelated]', className)}
    />
  )
}

/** A harmless puff of steam with mashed potato flying about. */
export function Puff({ className }: { className?: string }) {
  return (
    <img
      src={puff}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={cn('[image-rendering:pixelated] motion-safe:animate-pop', className)}
    />
  )
}
