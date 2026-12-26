import type { UndercoverView } from '@/generated/messages'
import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { UndercoverSpectatorView } from '@/rounds/undercover/UndercoverSpectatorView'

const CLUES: UndercoverView = {
  passNumber: 1,
  passCount: 2,
  phase: 'clue',
  players: [
    { number: 0, nickname: 'Anna', team: 'RED' },
    { number: 2, nickname: 'Carla', team: 'BLUE' },
    { number: 1, nickname: 'Ben', team: 'RED' },
    { number: 3, nickname: 'Dirk', team: 'BLUE' },
  ],
  ownNumber: null,
  ownWord: null,
  clueRound: 1,
  clueRounds: 1,
  atClue: 'Ben',
  clues: [
    [
      { nickname: 'Anna', team: 'RED', text: 'heiß' },
      { nickname: 'Carla', team: 'BLUE', text: 'Tasse' },
    ],
  ],
  voted: [],
  ownVote: null,
  unmasked: null,
  roundPoints: { RED: 0, BLUE: 0 },
  suspense: null,
  reveal: null,
}

const VOTING: UndercoverView = {
  ...CLUES,
  phase: 'voting',
  clueRound: null,
  atClue: null,
  clues: [
    [
      { nickname: 'Anna', team: 'RED', text: 'heiß' },
      { nickname: 'Carla', team: 'BLUE', text: 'Tasse' },
      { nickname: 'Ben', team: 'RED', text: 'Frühstück' },
      { nickname: 'Dirk', team: 'BLUE', text: 'Bohne' },
    ],
  ],
  voted: ['Anna', 'Ben'],
}

const REVEALED: UndercoverView = {
  ...VOTING,
  phase: 'revealing',
  voted: [],
  unmasked: 'Carla',
  roundPoints: { RED: 20, BLUE: 10 },
  reveal: {
    spy: 'Carla',
    spyTeam: 'BLUE',
    civilianWord: 'Kaffee',
    undercoverWord: 'Tee',
    votes: [
      { voter: 'Anna', suspect: 'Carla' },
      { voter: 'Ben', suspect: 'Carla' },
      { voter: 'Dirk', suspect: 'Carla' },
      { voter: 'Carla', suspect: 'Ben' },
    ],
    unmasked: true,
    guess: null,
    guessRight: false,
    guessAccepted: false,
    withoutPoints: false,
    points: { RED: 20, BLUE: 10 },
  },
}

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[
        <UndercoverSpectatorView key="clues" content={CLUES} />,
        <UndercoverSpectatorView key="voting" content={VOTING} />,
        <UndercoverSpectatorView key="revealed" content={REVEALED} />,
      ]}
    />
  )
}
