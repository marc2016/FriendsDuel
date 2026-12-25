import type { ReactNode } from 'react'
import { GameCover } from '@/components/GameCover'
import { GameIcon } from '@/components/GameIcon'
import { LevelBadge } from '@/components/LevelBadge'
import { Button } from '@/components/ui/button'
import type { RoundTypeView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { factsLine } from '@/rounds/presentation'

type GameCardProps = {
  roundType: RoundTypeView
  /** Shows a button "Hinzufügen" whose accessible name is "<Name> hinzufügen". */
  onAdd?: () => void
  /** Extra content under the facts line, such as why the game is not offered. */
  children?: ReactNode
  className?: string
}

/** A game as a card: small cover, name, short description, facts line and level. */
export function GameCard({ roundType, onAdd, children, className }: GameCardProps) {
  return (
    <article
      aria-label={roundType.name}
      className={cn('flex gap-3 rounded-lg border bg-card p-3 text-card-foreground', className)}
    >
      <GameCover
        roundType={roundType.id}
        name={roundType.name}
        form="card"
        decorative
        className="w-20 shrink-0 self-start"
      />
      <div className="flex min-w-0 flex-col gap-1">
        <h3 className="flex items-center gap-2 font-display text-lg leading-tight">
          <GameIcon roundType={roundType.id} size={16} />
          <span>{roundType.name}</span>
        </h3>
        <p className="text-sm">{roundType.description}</p>
        <p className="text-sm text-muted-foreground">{factsLine(roundType)}</p>
        <LevelBadge level={roundType.level} />
        {children}
        {onAdd && (
          <Button
            size="sm"
            className="mt-1 self-start"
            aria-label={`${roundType.name} hinzufügen`}
            onClick={onAdd}
          >
            Hinzufügen
          </Button>
        )}
      </div>
    </article>
  )
}
