import type { WhoAmIView } from '@/generated/messages'
import type { SpectatorViewProps } from '@/rounds/roundTypes'
import { History } from '@/rounds/whoAmI/History'
import { LastResult } from '@/rounds/whoAmI/LastResult'
import { TvQuestion } from '@/rounds/whoAmI/TvQuestion'
import { TvReveal } from '@/rounds/whoAmI/TvReveal'
import { TvStandings } from '@/rounds/whoAmI/TvStandings'
import { Voters } from '@/rounds/whoAmI/Voters'

export function WhoAmISpectatorView({ content }: SpectatorViewProps) {
  const view = content as WhoAmIView
  const { turn } = view
  return (
    <div className="relative grid h-full w-full grid-cols-[minmax(0,1fr)_minmax(0,0.42fr)] gap-[2cqmin] overflow-hidden p-[2cqmin]">
      <div className="flex min-h-0 flex-col items-center gap-[1.6cqmin]">
        {view.reveal && <TvReveal reveal={view.reveal} />}
        {turn && (
          <>
            <h2 className="font-display text-[9cqmin] leading-none tracking-wide wrap-anywhere uppercase">
              {turn.player}
            </h2>
            {turn.phase === 'VOTING' && (
              <>
                <TvQuestion turn={turn} />
                <Voters players={view.players} turn={turn} />
              </>
            )}
            <LastResult result={view.lastResult} />
            <History
              label={`Frageverlauf von ${turn.player}`}
              entries={view.histories[turn.player]}
              className="flex min-h-0 w-full flex-col gap-[0.8cqmin] overflow-hidden"
              entryClassName="panel-quiet rounded-[1.2cqmin] px-[2cqmin] py-[0.6cqmin] text-round-line wrap-anywhere"
            />
          </>
        )}
      </div>
      <TvStandings players={view.players} />
    </div>
  )
}
