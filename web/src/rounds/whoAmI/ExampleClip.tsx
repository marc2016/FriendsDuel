import type { WhoAmIPlayerView, WhoAmIView } from '@/generated/messages'
import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { WhoAmISpectatorView } from '@/rounds/whoAmI/WhoAmISpectatorView'

function player(nickname: string, team: WhoAmIPlayerView['team'], used = 0): WhoAmIPlayerView {
  return {
    nickname,
    team,
    questionsUsed: used,
    questionsLeft: 5 - used,
    status: 'OPEN',
    points: null,
    term: null,
  }
}

const ASKING: WhoAmIView = {
  you: null,
  players: [player('Anna', 'RED', 1), player('Carla', 'BLUE'), player('Ben', 'RED')],
  turn: {
    player: 'Anna',
    phase: 'VOTING',
    kind: 'TYPED_QUESTION',
    text: 'Kann ich fliegen?',
    voted: ['Carla'],
  },
  ownVote: null,
  histories: {
    Anna: [
      {
        kind: 'TYPED_QUESTION',
        text: 'Bin ich ein Tier?',
        answer: 'YES',
        counts: { yes: 2, no: 0, dontKnow: 0 },
        correct: null,
      },
    ],
    Carla: [],
    Ben: [],
  },
  lastResult: null,
  reveal: null,
}

const ANSWERED: WhoAmIView = {
  ...ASKING,
  players: [player('Anna', 'RED', 2), player('Carla', 'BLUE'), player('Ben', 'RED')],
  turn: {
    player: 'Anna',
    phase: 'VOTING',
    kind: 'GUESS',
    text: 'Bin ich ein Pinguin?',
    voted: [],
  },
  histories: {
    ...ASKING.histories,
    Anna: [
      ...(ASKING.histories.Anna ?? []),
      {
        kind: 'TYPED_QUESTION',
        text: 'Kann ich fliegen?',
        answer: 'NO',
        counts: { yes: 0, no: 2, dontKnow: 0 },
        correct: null,
      },
    ],
  },
  lastResult: {
    player: 'Anna',
    entry: {
      kind: 'TYPED_QUESTION',
      text: 'Kann ich fliegen?',
      answer: 'NO',
      counts: { yes: 0, no: 2, dontKnow: 0 },
      correct: null,
    },
  },
}

const REVEALED: WhoAmIView = {
  ...ANSWERED,
  turn: null,
  reveal: {
    terms: [
      { player: 'Anna', team: 'RED', term: 'Pinguin', points: 16 },
      { player: 'Carla', team: 'BLUE', term: 'Toaster', points: 12 },
      { player: 'Ben', team: 'RED', term: 'Gartenzwerg', points: 0 },
    ],
    teamPoints: { RED: 16, BLUE: 12 },
  },
}

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[
        <WhoAmISpectatorView key="asking" content={ASKING} />,
        <WhoAmISpectatorView key="answered" content={ANSWERED} />,
        <WhoAmISpectatorView key="revealed" content={REVEALED} />,
      ]}
    />
  )
}
