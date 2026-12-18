import type { PictureZoomView } from '@/generated/messages'

export const ZOOMING: PictureZoomView = {
  phase: 'zooming',
  pictureNumber: 2,
  pictureCount: 5,
  stage: 4,
  stageSeconds: 1.25,
  imageUrl: '/picture-images/stage-4',
  nextImageUrl: '/picture-images/stage-5',
  zoomFrom: { left: 0.05, top: 0.05, size: 0.89 },
  pointsNow: 42,
  answering: null,
  answeringTeam: null,
  lockedOut: ['Anna'],
  wrongAnswers: [
    { player: 'Anna', text: 'Vogel', tooGeneral: true },
    { player: 'Anna', text: 'Blaukehlchen', tooGeneral: false },
  ],
  solution: null,
  scores: { RED: 0, BLUE: 36 },
}

export const ANSWERING: PictureZoomView = {
  ...ZOOMING,
  phase: 'answering',
  nextImageUrl: null,
  zoomFrom: null,
  answering: 'Carla',
  answeringTeam: 'BLUE',
}

export const SOLVED: PictureZoomView = {
  ...ZOOMING,
  phase: 'resolving',
  stage: 20,
  imageUrl: '/picture-images/whole',
  nextImageUrl: null,
  zoomFrom: null,
  pointsNow: 0,
  solution: {
    answer: 'Rotkehlchen',
    solvedBy: 'Carla',
    team: 'BLUE',
    points: 42,
    author: 'Francis C. Franklin',
    licence: 'CC BY-SA 3.0',
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
    filePage: 'https://commons.wikimedia.org/wiki/File:Erithacus_rubecula.jpg',
  },
  scores: { RED: 0, BLUE: 78 },
}
