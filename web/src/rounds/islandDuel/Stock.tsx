import type { IslandDice, IslandResource, IslandStock } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { DIE_ARTS, RESOURCE_ARTS } from '@/looks/islandDuel/islandArt'
import { StillPicture } from '@/rounds/moving/StillPicture'
import { RESOURCES, countIn, stockText } from './islandText'

export function ResourcePicture({
  resource,
  className,
}: {
  resource: IslandResource
  className?: string
}) {
  return <StillPicture art={RESOURCE_ARTS[resource]} colour="" className={className} />
}

/** All four resources with what there is of each, and what the harvest has just added. */
export function Stock({
  stock,
  harvest,
  label,
  large,
  className,
}: {
  stock: IslandStock
  harvest?: IslandStock | null
  label: string
  large?: boolean
  className?: string
}) {
  return (
    <div
      role="group"
      aria-label={`${label}: ${stockText(stock)}`}
      className={cn('grid grid-cols-4 gap-1', large && 'grid-cols-2 gap-[1cqmin]', className)}
    >
      {RESOURCES.map((resource) => {
        const added = harvest ? countIn(harvest, resource) : 0
        return (
          <span
            key={resource}
            className={cn(
              'flex items-center justify-center gap-1 font-display',
              large ? 'text-round-line' : 'text-lg',
              countIn(stock, resource) === 0 && 'opacity-50',
            )}
          >
            <ResourcePicture resource={resource} className={large ? 'size-[5cqmin]' : 'size-7'} />
            {countIn(stock, resource)}
            {added > 0 && <span className="text-gold">+{added}</span>}
          </span>
        )
      })}
    </div>
  )
}

export function Dice({ dice, className }: { dice: IslandDice; className?: string }) {
  return (
    <span
      role="img"
      aria-label={`Gewürfelt: ${dice.first} und ${dice.second}`}
      className="flex items-center justify-center gap-2"
    >
      {[dice.first, dice.second].map((number, index) => (
        <StillPicture key={index} art={DIE_ARTS[number]} colour="" className={className} />
      ))}
    </span>
  )
}
