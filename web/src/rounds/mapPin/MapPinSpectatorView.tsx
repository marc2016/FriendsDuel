import type { MapPinView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { cn } from '@/lib/utils'
import { GermanyMap } from '@/rounds/mapPin/GermanyMap'
import { MAP_RATIO } from '@/rounds/mapPin/germanyMap'
import { useRevealMoment } from '@/rounds/mapPin/mapPinEffects'
import { RankedPins } from '@/rounds/mapPin/RankedPins'
import { RevealedMap } from '@/rounds/mapPin/RevealedMap'
import { bonusTextOf, captionOf, NO_PLACES, resultTextOf } from '@/rounds/mapPin/texts'
import type { SpectatorViewProps } from '@/rounds/roundTypes'

const MAP_SIZE = { width: `min(52cqw, calc((100cqh - 3cqmin) * ${MAP_RATIO}))` }

/** The map as tall as the wall, the place and who has pinned beside it. No pin before the reveal. */
export function MapPinSpectatorView({ content }: SpectatorViewProps) {
  const view = content as MapPinView
  const revealed = useRevealMoment()
  const { question, reveal, players, locked, showStates } = view
  if (question === null) {
    return <p className="m-auto text-center font-display text-[5cqmin]">{NO_PLACES}</p>
  }
  const bonus = reveal && bonusTextOf(reveal)
  return (
    <div className="flex h-full w-full items-center justify-center gap-[3cqmin] overflow-hidden p-[1.5cqmin]">
      <div className="shrink-0" style={MAP_SIZE}>
        {reveal ? (
          <RevealedMap reveal={reveal} showStates={showStates} live={revealed} />
        ) : (
          <div role="img" aria-label="Deutschlandkarte">
            <GermanyMap showStates={showStates} />
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col items-center gap-[2cqmin] text-center">
        <p className="stage-caption text-round-caption font-semibold tracking-[0.2em] text-muted-foreground uppercase">
          {captionOf(view)}
        </p>
        <h2 className="panel w-full px-[2cqmin] py-[1.4cqmin] font-display text-[6cqmin] leading-[1.15] wrap-anywhere hyphens-auto">
          {reveal ? reveal.answer : question}
        </h2>
        {reveal ? (
          <>
            <p className="text-round-line text-muted-foreground">{reveal.region}</p>
            {question !== reveal.answer && <p className="text-round-line">„{question}“</p>}
            <RankedPins pins={reveal.pins} className="text-[3.4cqmin]" />
            <p className="text-round-line font-semibold text-gold">{resultTextOf(reveal)}</p>
            {bonus && <p className="text-round-line">{bonus}</p>}
          </>
        ) : (
          <>
            <p className="text-round-line">Wo liegt das? Steckt eure Nadeln!</p>
            <ul
              aria-label="Wer fertig ist"
              className="flex flex-wrap justify-center gap-[1.2cqmin] text-[3.4cqmin]"
            >
              {players.map(({ nickname, team }) => (
                <li
                  key={nickname}
                  className={cn(
                    'border-l-6 border-(--team) bg-muted px-[1cqmin]',
                    TEAM_COLOURS[team].team,
                    !locked.includes(nickname) && 'text-muted-foreground',
                  )}
                >
                  {nickname} {locked.includes(nickname) ? '✓' : '…'}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}
