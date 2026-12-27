import type { CardGolfView } from '@/generated/messages'
import type { GroundLetter } from '@/looks/cardGolfPalette'
import { Balls } from '@/rounds/cardGolf/Balls'
import { averagesText, captionOf, GROUND_RULES, resultText } from '@/rounds/cardGolf/cardGolfText'
import { COURSE_RATIO, GROUND_NAMES } from '@/rounds/cardGolf/course'
import { Course } from '@/rounds/cardGolf/Course'
import { Scorecard } from '@/rounds/cardGolf/Scorecard'
import type { SpectatorViewProps } from '@/rounds/roundTypes'

const COURSE_SIZE = { width: `min(52cqw, calc((100cqh - 3cqmin) * ${COURSE_RATIO}))` }
const GROUNDS: GroundLetter[] = ['F', 'R', 'B', 'G']

/** The hole as tall as the wall with every ball, the strokes beside it. Nobody's cards. */
export function CardGolfSpectatorView({ content }: SpectatorViewProps) {
  const view = content as CardGolfView
  const { players, par, holeNumber, result } = view
  return (
    <div className="flex h-full w-full items-center justify-center gap-[3cqmin] overflow-hidden p-[1.5cqmin]">
      <div className="shrink-0" style={COURSE_SIZE}>
        <Course key={holeNumber} view={view}>
          <Balls players={players} />
        </Course>
      </div>
      <div className="flex min-w-0 flex-1 flex-col items-center gap-[2cqmin] text-center">
        <p className="stage-caption text-round-caption font-semibold tracking-[0.2em] text-muted-foreground uppercase">
          {captionOf(view)}
        </p>
        <h2 className="panel w-full px-[2cqmin] py-[1.4cqmin] font-display text-[6cqmin] leading-[1.15]">
          Par {par}
        </h2>
        <Scorecard
          players={players}
          par={par}
          sorted={result !== null}
          className={players.length > 6 ? 'text-[2.9cqmin]' : 'text-[3.4cqmin]'}
        />
        {result ? (
          <>
            <p className="text-round-badge font-semibold text-gold">{resultText(result)}</p>
            <p className="text-round-line">{averagesText(result)}</p>
          </>
        ) : (
          <dl
            aria-label="So weit fliegt der Ball"
            className="grid grid-cols-[auto_1fr] gap-x-[1.5cqmin] text-left text-round-note leading-snug"
          >
            {GROUNDS.map((letter) => (
              <div key={letter} className="contents">
                <dt className="font-semibold">{GROUND_NAMES[letter]}</dt>
                <dd className="text-muted-foreground">{GROUND_RULES[letter]}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  )
}
