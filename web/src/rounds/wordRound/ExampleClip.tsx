import type { CheckStatus, Team, WordRoundCell, WordRoundView } from '@/generated/messages'
import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { WordRoundSpectatorView } from '@/rounds/wordRound/WordRoundSpectatorView'

const STARTED: WordRoundView = {
  turnNumber: 1,
  turnCount: 3,
  phase: 'writing',
  letter: 'B',
  categories: ['Stadt', 'Land', 'Fluss'],
  players: [
    { nickname: 'Anna', team: 'RED', filled: 0, points: 0 },
    { nickname: 'Ben', team: 'RED', filled: 0, points: 0 },
    { nickname: 'Carla', team: 'BLUE', filled: 0, points: 0 },
    { nickname: 'Dirk', team: 'BLUE', filled: 0, points: 0 },
  ],
  ownSheet: [],
  stoppedBy: null,
  table: [],
  turnPoints: {},
  roundPoints: {},
  ownVotes: [],
  done: [],
}

const WRITING: WordRoundView = {
  ...STARTED,
  players: [
    { nickname: 'Anna', team: 'RED', filled: 2, points: 0 },
    { nickname: 'Ben', team: 'RED', filled: 1, points: 0 },
    { nickname: 'Carla', team: 'BLUE', filled: 3, points: 0 },
    { nickname: 'Dirk', team: 'BLUE', filled: 2, points: 0 },
  ],
}

function cell(
  number: number,
  nickname: string,
  team: Team,
  text: string,
  group: number,
  points: number,
): WordRoundCell {
  const status: CheckStatus = 'LISTED'
  return { number, nickname, team, text, group, status, valid: 0, invalid: 0, points, own: false }
}

const CHECKING: WordRoundView = {
  ...WRITING,
  phase: 'checking',
  stoppedBy: 'Carla',
  table: [
    {
      category: 'Stadt',
      cells: [
        cell(1, 'Anna', 'RED', 'Berlin', 1, 5),
        cell(2, 'Ben', 'RED', 'Berlin', 1, 5),
        cell(3, 'Carla', 'BLUE', 'Bonn', 2, 10),
      ],
      likely: ['Bremen'],
    },
    {
      category: 'Land',
      cells: [
        cell(4, 'Anna', 'RED', 'Belgien', 1, 10),
        cell(5, 'Carla', 'BLUE', 'Brasilien', 2, 10),
        cell(6, 'Dirk', 'BLUE', 'Bulgarien', 3, 10),
      ],
      likely: [],
    },
    {
      category: 'Fluss',
      cells: [cell(7, 'Carla', 'BLUE', 'Bode', 1, 20)],
      likely: [],
    },
  ],
  turnPoints: { RED: 20, BLUE: 50 },
}

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[
        <WordRoundSpectatorView key="started" content={STARTED} />,
        <WordRoundSpectatorView key="writing" content={WRITING} />,
        <WordRoundSpectatorView key="checking" content={CHECKING} />,
      ]}
    />
  )
}
