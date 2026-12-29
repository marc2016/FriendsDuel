import { InBar } from '@/components/InBar'
import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { useLatestShowMoment } from '@/connection/showMoments'
import { AvatarFigure } from '@/avatar/AvatarFigure'
import { useRoomPlayer } from '@/connection/roomPlayers'
import type { HotPotatoEffectUnion, HotPotatoPlayer, HotPotatoView } from '@/generated/messages'
import { Button } from '@/components/ui/button'
import { OnTheWall } from '@/rounds/OnTheWall'
import type { Act, PhoneViewProps } from '@/rounds/roundTypes'
import { PlayerRow } from '@/rounds/hotPotato/PlayerRow'
import {
  JUMP_LINE,
  coolLine,
  holderLine,
  passLine,
  popLine,
  popsLine,
} from '@/rounds/hotPotato/hotPotatoText'

export function HotPotatoPhoneView({ content, allowedActions, act }: PhoneViewProps) {
  const view = content as HotPotatoView
  const moment = useLatestShowMoment(
    (each) => each.type === 'roundEffect' && each.roundType === 'hotPotato',
  )
  const effect =
    moment?.moment.type === 'roundEffect'
      ? (moment.moment.effect as HotPotatoEffectUnion)
      : undefined
  const holds = view.phase === 'holding' && view.holder === view.me
  const mayAct = holds && allowedActions.includes('SUGGEST')
  useVibrationWhenReceived(holds)

  return (
    <div className="flex flex-col gap-3">
      <p className="flex justify-between text-sm text-muted-foreground uppercase">
        <span>{passLine(view)}</span>
        <span>{popsLine(view)}</span>
      </p>
      <div data-stage-spot="picture">
        <OnTheWall rest={holds ? 16 : 9}>
          {(size) => <PlayerRow view={view} size={size} effect={effect} momentId={moment?.id} />}
        </OnTheWall>
      </div>
      {view.phase === 'holding' && effect?.type === 'jumped' && (
        <p key={moment?.id} className="text-center text-sm text-gold">
          {JUMP_LINE}
        </p>
      )}
      {holds && <HolderControls view={view} enabled={mayAct} act={act} />}
      {view.phase === 'holding' && !holds && view.holder && (
        <p className="panel p-4 text-center font-display text-2xl" aria-live="polite">
          {holderLine(view.holder)}
        </p>
      )}
      {view.phase === 'popped' && view.lastPop && (
        <p className="panel-lit p-4 text-center font-display text-3xl" aria-live="assertive">
          {popLine(view.lastPop)}
        </p>
      )}
    </div>
  )
}

function HolderControls({
  view,
  enabled,
  act,
}: {
  view: HotPotatoView
  enabled: boolean
  act: Act
}) {
  const cool = view.taps >= view.tapsNeeded
  const opponents = view.players.filter(
    (player) => !player.removed && player.team !== teamOf(view, view.me),
  )
  return (
    <>
      <p className="text-center font-display text-2xl text-gold" aria-live="assertive">
        Du hast die Kartoffel!
      </p>
      <p className="text-center text-sm">{cool ? 'Abgekühlt – jetzt werfen!' : coolLine(view)}</p>
      <div
        role="progressbar"
        aria-label="Abkühlen"
        aria-valuemin={0}
        aria-valuemax={view.tapsNeeded}
        aria-valuenow={view.taps}
        className="h-3 w-full bg-muted"
      >
        <span
          className="block h-full bg-gold"
          style={{ width: `${(view.taps / view.tapsNeeded) * 100}%` }}
        />
      </div>
      <InBar>
        <TapButton enabled={enabled && !cool} act={act} taps={view.taps} needed={view.tapsNeeded} />
      </InBar>
      <ul aria-label="Werfen an" className="grid grid-cols-2 gap-2 md:grid-cols-3">
        {opponents.map((player) => (
          <li key={player.nickname}>
            <ThrowButton
              player={player}
              enabled={enabled && cool}
              onThrow={() =>
                act('SUGGEST', { text: 'throw', choice: view.players.indexOf(player) })
              }
            />
          </li>
        ))}
      </ul>
    </>
  )
}

function teamOf(view: HotPotatoView, nickname: string | null) {
  return view.players.find((player) => player.nickname === nickname)?.team
}

function TapButton({
  enabled,
  act,
  taps,
  needed,
}: {
  enabled: boolean
  act: Act
  taps: number
  needed: number
}) {
  function press(event: PointerEvent<HTMLButtonElement> | KeyboardEvent<HTMLButtonElement>) {
    event.preventDefault()
    if (enabled) {
      act('SUGGEST', { text: 'tap' })
    }
  }
  return (
    <button
      type="button"
      disabled={!enabled}
      onPointerDown={press}
      onKeyDown={(event) => {
        if (event.key === ' ' || event.key === 'Enter') press(event)
      }}
      onContextMenu={(event) => event.preventDefault()}
      className="frame-danger h-28 w-full self-center md:h-14 md:w-72 md:text-3xl bg-danger font-display text-5xl text-danger-foreground shadow-gloss-danger select-none [touch-action:none] [-webkit-touch-callout:none] active:translate-y-1 disabled:opacity-50"
    >
      Tipp! {taps}/{needed}
    </button>
  )
}

function ThrowButton({
  player,
  enabled,
  onThrow,
}: {
  player: HotPotatoPlayer
  enabled: boolean
  onThrow: () => void
}) {
  const roomPlayer = useRoomPlayer(player.nickname)
  return (
    <Button
      variant="secondary"
      data-stage-spot={`throw-${player.nickname}`}
      disabled={!enabled}
      onClick={onThrow}
      className="h-auto w-full flex-col gap-1 py-2 md:flex-row md:py-1"
    >
      {roomPlayer && (
        <span className="block h-12 md:h-10 [&>svg]:h-full [&>svg]:w-auto">
          <AvatarFigure avatar={roomPlayer.avatar} team={roomPlayer.team} name={player.nickname} />
        </span>
      )}
      <span className="max-w-full truncate">An {player.nickname}</span>
    </Button>
  )
}

/** The phone buzzes when its player gets the potato, where the device can. */
function useVibrationWhenReceived(holds: boolean) {
  const held = useRef(holds)
  useEffect(() => {
    if (holds && !held.current && typeof navigator.vibrate === 'function') {
      navigator.vibrate(200)
    }
    held.current = holds
  }, [holds])
}
