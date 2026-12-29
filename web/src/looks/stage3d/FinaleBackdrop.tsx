import { useMemo } from 'react'
import { useTrophyRound } from '@/components/stage/useTrophyRound'
import { usePlayingShowMoment } from '@/connection/showMoments'
import type { RoomView } from '@/generated/messages'
import { Stage3dBackdrop } from '@/looks/stage3d/Stage3dBackdrop'

const CELEBRATION_MILLIS = 3_000

/** The end of the evening in the 3D show; its props are explained in stage3d/finale/finale_set.gd. */
export function FinaleBackdrop({
  room,
  serverClockOffset,
}: {
  room: RoomView
  serverClockOffset?: number
}) {
  const { scores, winner } = room.match!
  const winning = scores.find(({ team }) => team === winner)
  const winners = room.teams.find(({ id }) => id === winner)?.players.length ?? 0
  const trophy = useTrophyRound(winners)
  const finish = usePlayingShowMoment(({ type }) => type === 'eveningFinished', CELEBRATION_MILLIS)
  const trophyAt = trophy === 'host' ? -1 : trophy
  const celebrates = !winner && finish !== undefined
  const winnerName = winning?.name
  const result = scores.map(({ name, points }) => `${name} ${points}`).join(' · ')
  const props = useMemo(
    () => ({
      trophyAt,
      celebrates,
      lines: [
        winnerName ? 'Gewinner des Abends' : 'Das Ende des Abends',
        winnerName ? `${winnerName} gewinnt` : 'Unentschieden',
        `Endstand: ${result}`,
      ],
    }),
    [trophyAt, celebrates, winnerName, result],
  )
  return (
    <Stage3dBackdrop
      scene="finale"
      room={room}
      serverClockOffset={serverClockOffset}
      props={props}
    />
  )
}
