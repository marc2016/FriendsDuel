import type { PictureWhispersTask, PictureWhispersView } from '@/generated/messages'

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
