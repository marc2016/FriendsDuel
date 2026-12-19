import { useLatestShowMoment } from '@/connection/showMoments'
import type { HotPotatoEffectUnion, HotPotatoView } from '@/generated/messages'
import type { SpectatorViewProps } from '@/rounds/roundTypes'
import { PlayerRow } from '@/rounds/hotPotato/PlayerRow'
import {
  FUSE_HINT,
  JUMP_LINE,
  TEAM_NAMES,
  passLine,
  popLine,
  ruleLine,
} from '@/rounds/hotPotato/hotPotatoText'

export function HotPotatoSpectatorView({ content }: SpectatorViewProps) {
  const view = content as HotPotatoView
  const moment = useLatestShowMoment(
    (each) => each.type === 'roundEffect' && each.roundType === 'hotPotato',
  )
  const effect =
    moment?.moment.type === 'roundEffect'
      ? (moment.moment.effect as HotPotatoEffectUnion)
      : undefined

  return (
    <div className="relative flex h-full w-full flex-col justify-center gap-[2cqmin] overflow-hidden p-[2cqmin]">
      <p className="stage-caption shrink-0 text-round-line font-semibold tracking-[0.2em] text-muted-foreground uppercase">
        Minispiel · Heiße Kartoffel · {passLine(view)}
      </p>
      <PlayerRow view={view} size="large" effect={effect} momentId={moment?.id} />
      <div className="panel shrink-0 p-[1.5cqmin] text-center text-round-detail">
        {view.phase === 'holding' && view.holder && (
          <>
            <p className="font-display text-round-label" aria-live="polite">
              {view.holder}: {view.taps} von {view.tapsNeeded}
            </p>
            {effect?.type === 'jumped' && (
              <p key={moment?.id} className="text-gold">
                {JUMP_LINE}
              </p>
            )}
            <p>{ruleLine(view)}</p>
          </>
        )}
        {view.phase === 'popped' && view.lastPop && (
          <p className="font-display text-round-label text-gold" aria-live="assertive">
            {popLine(view.lastPop)}
          </p>
        )}
        <p className="text-muted-foreground">{FUSE_HINT}</p>
        <ul className="flex justify-center gap-[4cqmin]">
          <li className="text-team-red">
            Platzer {TEAM_NAMES.RED}: {view.redPops}
          </li>
          <li className="text-team-blue">
            Platzer {TEAM_NAMES.BLUE}: {view.bluePops}
          </li>
        </ul>
      </div>
    </div>
  )
}
