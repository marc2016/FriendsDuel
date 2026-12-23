import type { ReactionRoundView } from '@/generated/messages'
import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { ReactionRoundSpectatorView } from '@/rounds/reactionRound/ReactionRoundSpectatorView'

const WAITING: ReactionRoundView = {
  heatNumber: 1,
  heatCount: 3,
  phase: 'waiting',
  players: [
    { nickname: 'Anna', team: 'RED' },
    { nickname: 'Ben', team: 'RED' },
    { nickname: 'Carla', team: 'BLUE' },
    { nickname: 'Dirk', team: 'BLUE' },
  ],
  ownPress: null,
  roundPoints: { RED: 0, BLUE: 0 },
  result: null,
}

const SCORED: ReactionRoundView = {
  ...WAITING,
  phase: 'showing',
  roundPoints: { RED: 0, BLUE: 10 },
  result: {
    ranking: [
      { nickname: 'Carla', team: 'BLUE', outcome: 'TIME', millis: 241, winner: true },
      { nickname: 'Anna', team: 'RED', outcome: 'TIME', millis: 312, winner: false },
      { nickname: 'Dirk', team: 'BLUE', outcome: 'TIME', millis: 405, winner: false },
      { nickname: 'Ben', team: 'RED', outcome: 'FALSE_START', millis: null, winner: false },
    ],
    winners: ['BLUE'],
    points: { BLUE: 10 },
  },
}

const LONG_AGO = 0

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[
        <ReactionRoundSpectatorView key="waiting" content={WAITING} signalAt={null} />,
        <ReactionRoundSpectatorView key="signal" content={WAITING} signalAt={LONG_AGO} />,
        <ReactionRoundSpectatorView key="scored" content={SCORED} />,
      ]}
    />
  )
}
