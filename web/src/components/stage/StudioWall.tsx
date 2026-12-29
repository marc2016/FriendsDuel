import type { ReactNode } from 'react'
import { FullScreenButton } from '@/components/FullScreenButton'
import { HowOftenItCounts } from '@/components/HowOftenItCounts'
import { RoundStartBand } from '@/components/RoundStartBand'
import type { RoundTypeView, RoundView } from '@/generated/messages'
import { roundTypeOf } from '@/rounds/roundTypes'

type StudioWallProps = {
  round: RoundView
  roundTypes: RoundTypeView[]
  /** Stands beside the number of the round, such as "Frage 2 von 5". */
  progress?: string
  /** Stands in the upper right corner of the wall, beside the button for the full screen. */
  corner?: ReactNode
  children: ReactNode
}

/** A word this long leaves no room beside it in the head on a phone. */
const LONG_WORD = 17

/** The LED wall of the studio: a frame with bulbs, a head with round and game, and the game itself. */
export function StudioWall({ round, roundTypes, progress, corner, children }: StudioWallProps) {
  const roundType = roundTypeOf(roundTypes, round.roundType)
  const longTitle = roundType?.name.split(' ').some((word) => word.length >= LONG_WORD)
  return (
    <div data-testid="studio-wall" data-stage-part="wall" className="studio-wall">
      {/* The band announcing the round lies over this head alone, which is tall enough for it. */}
      <header
        data-testid="round-head"
        className="studio-wall-head"
        data-long-title={longTitle || undefined}
      >
        <p className="studio-wall-round">
          <span className="studio-wall-number">
            Runde {round.number} von {round.count}
            {progress && ' · '}
          </span>
          {progress && <span>{progress}</span>}
        </p>
        {roundType && <p className="studio-wall-title">{roundType.name}</p>}
        <div className="studio-wall-counts">
          <HowOftenItCounts multiplier={round.multiplier} />
          {corner}
          <FullScreenButton />
        </div>
        <RoundStartBand large />
      </header>
      {children}
    </div>
  )
}
