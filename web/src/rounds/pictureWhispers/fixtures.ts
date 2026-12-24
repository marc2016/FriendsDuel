import type {
  PictureWhispersChain,
  PictureWhispersPhase,
  PictureWhispersShownStep,
  PictureWhispersTask,
  PictureWhispersView,
} from '@/generated/messages'

export const PENGUIN = 'Ein Pinguin bestellt Pizza'

export const CHOOSING: PictureWhispersView = {
  phase: 'CHOOSING',
  passNumber: 0,
  passCount: 4,
  players: [
    { nickname: 'Anna', team: 'RED' },
    { nickname: 'Ben', team: 'RED' },
    { nickname: 'Eva', team: 'RED' },
    { nickname: 'Carla', team: 'BLUE' },
    { nickname: 'Dennis', team: 'BLUE' },
    { nickname: 'Finn', team: 'BLUE' },
  ],
  done: [],
  offer: null,
  task: null,
  chain: null,
}

const TASK: PictureWhispersTask = {
  chainOf: 'Anna',
  stepNumber: 2,
  stepCount: 5,
  sentence: null,
  strokes: null,
  ownStrokes: [],
  ownText: '',
  done: false,
}

export function drawing(task: Partial<PictureWhispersTask> = {}): PictureWhispersView {
  return {
    ...CHOOSING,
    phase: 'PASSING',
    passNumber: 1,
    task: { ...TASK, sentence: PENGUIN, ...task },
  }
}

export function describing(task: Partial<PictureWhispersTask> = {}): PictureWhispersView {
  return {
    ...CHOOSING,
    phase: 'PASSING',
    passNumber: 2,
    task: { ...TASK, stepNumber: 3, strokes: ['1:0:0a0b0c0d'], ...task },
  }
}

const NOTHING = { sentence: null, strokes: null, votes: null }

export const FIVE_STEPS: PictureWhispersShownStep[] = [
  { ...NOTHING, player: 'Anna', team: 'RED', sentence: PENGUIN },
  { ...NOTHING, player: 'Carla', team: 'BLUE', strokes: ['1:0:0a0b0c0d'] },
  { ...NOTHING, player: 'Ben', team: 'RED', sentence: 'Ein Kellner serviert Torte' },
  { ...NOTHING, player: 'Dennis', team: 'BLUE', strokes: ['1:1:0a0b0c0d', '2:1:0e0f'] },
  { ...NOTHING, player: 'Eva', team: 'RED', sentence: 'Opa hat heute Geburtstag!' },
]

/** The chain of Anna with its first steps on show, in the vote or with its votes. */
export function chainIn(
  phase: Extract<PictureWhispersPhase, 'SHOWING' | 'VOTING' | 'RESULT'>,
  chain: Partial<PictureWhispersChain> = {},
): PictureWhispersView {
  return {
    ...CHOOSING,
    phase,
    chain: {
      owner: 'Anna',
      number: 1,
      count: 6,
      stepCount: 5,
      steps: FIVE_STEPS,
      ownStep: null,
      ownVote: null,
      ...chain,
    },
  }
}

export function withVotes(...votes: number[]): PictureWhispersShownStep[] {
  return FIVE_STEPS.map((step, index) => ({ ...step, votes: votes[index] }))
}
