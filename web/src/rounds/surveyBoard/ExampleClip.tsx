import type { SurveyBoardSlot, SurveyBoardView } from '@/generated/messages'
import { ExampleClipLoop } from '@/rounds/ExampleClipLoop'
import { SurveyBoardSpectatorView } from '@/rounds/surveyBoard/SurveyBoardSpectatorView'

function hidden(position: number): SurveyBoardSlot {
  return { position, revealed: false, scored: false, text: null, points: null }
}

function shown(position: number, text: string, points: number): SurveyBoardSlot {
  return { position, revealed: true, scored: true, text, points }
}

const BUZZING: SurveyBoardView = {
  phase: 'BUZZING',
  questionNumber: 1,
  questionCount: 3,
  question: 'Nenne etwas, das man morgens als Erstes macht.',
  slots: [hidden(1), hidden(2), hidden(3), hidden(4), hidden(5)],
  front: { RED: 'Anna', BLUE: 'Carla' },
  actor: null,
  pot: 0,
  strikes: 0,
  controlTeam: null,
  stealingTeam: null,
  potWinner: null,
  lastResult: null,
  rankToBeat: null,
  roundPoints: { RED: 0, BLUE: 0 },
  suggestions: [],
  correction: null,
}

const FACEOFF: SurveyBoardView = {
  ...BUZZING,
  phase: 'FACEOFF_ANSWER',
  slots: [hidden(1), shown(2, 'Kaffee kochen', 24), hidden(3), hidden(4), hidden(5)],
  actor: 'Anna',
  pot: 24,
  lastResult: {
    player: 'Anna',
    input: 'Kaffee',
    outcome: 'HIT',
    position: 2,
    text: 'Kaffee kochen',
    points: 24,
  },
}

const TEAM_TURN: SurveyBoardView = {
  ...FACEOFF,
  phase: 'TEAM_TURN',
  slots: [
    shown(1, 'Wecker ausmachen', 31),
    shown(2, 'Kaffee kochen', 24),
    hidden(3),
    hidden(4),
    hidden(5),
  ],
  actor: 'Ben',
  pot: 55,
  controlTeam: 'RED',
  lastResult: {
    player: 'Ben',
    input: 'Wecker',
    outcome: 'HIT',
    position: 1,
    text: 'Wecker ausmachen',
    points: 31,
  },
}

const STRIKE: SurveyBoardView = {
  ...TEAM_TURN,
  actor: 'Anna',
  strikes: 1,
  lastResult: {
    player: 'Ben',
    input: 'Singen',
    outcome: 'STRIKE',
    position: null,
    text: null,
    points: null,
  },
}

export function ExampleClip() {
  return (
    <ExampleClipLoop
      frames={[
        <SurveyBoardSpectatorView key="buzzing" content={BUZZING} />,
        <SurveyBoardSpectatorView key="faceoff" content={FACEOFF} />,
        <SurveyBoardSpectatorView key="turn" content={TEAM_TURN} />,
        <SurveyBoardSpectatorView key="strike" content={STRIKE} />,
      ]}
    />
  )
}
