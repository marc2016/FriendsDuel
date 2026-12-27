import type { QuizCakeView } from '@/generated/messages'

/** Question 5 of 12: Red is at turn and Anna chooses the topic. */
export const CHOOSING: QuizCakeView = {
  phase: 'choosing',
  questionNumber: 5,
  questionCount: 12,
  topics: ['Star Trek', 'Star Wars', 'Stargate', 'Technik & Computer', 'Weltraum', 'Videospiele'],
  vote: null,
  teamAtTurn: 'RED',
  chooser: 'Anna',
  topic: null,
  question: null,
  options: [],
  players: [
    { nickname: 'Anna', team: 'RED' },
    { nickname: 'Ben', team: 'RED' },
    { nickname: 'Carla', team: 'BLUE' },
    { nickname: 'Dirk', team: 'BLUE' },
  ],
  finished: [],
  picks: [],
  cakes: { RED: [1, 3], BLUE: [2] },
  me: null,
  reveal: null,
  roundPoints: { RED: 25, BLUE: 15 },
}

export const VOTING: QuizCakeView = {
  ...CHOOSING,
  phase: 'voting',
  questionNumber: 1,
  topics: [],
  vote: {
    topics: [
      { name: 'Star Trek', wishes: 3 },
      { name: 'Star Wars', wishes: 1 },
      { name: 'Stargate', wishes: 2 },
      { name: 'Technik & Computer', wishes: 0 },
      { name: 'Weltraum', wishes: 0 },
    ],
    own: [],
    most: 3,
  },
  teamAtTurn: null,
  chooser: null,
  finished: ['Ben'],
  cakes: { RED: [], BLUE: [] },
  roundPoints: { RED: 0, BLUE: 0 },
}

export const ANSWERING: QuizCakeView = {
  ...CHOOSING,
  phase: 'answering',
  chooser: null,
  topic: 0,
  question: 'Wie heißt das Raumschiff von Captain Janeway?',
  options: ['Defiant', 'Voyager', 'Enterprise', 'Titan'],
  finished: ['Anna', 'Carla'],
}

export const REVEALED: QuizCakeView = {
  ...ANSWERING,
  phase: 'revealing',
  finished: ['Anna', 'Ben', 'Carla', 'Dirk'],
  picks: [
    { nickname: 'Anna', team: 'RED', option: 1 },
    { nickname: 'Ben', team: 'RED', option: 1 },
    { nickname: 'Carla', team: 'BLUE', option: 2 },
    { nickname: 'Dirk', team: 'BLUE', option: 0 },
  ],
  cakes: { RED: [0, 1, 3], BLUE: [2] },
  reveal: {
    right: 1,
    teamOptions: { RED: 1, BLUE: 2 },
    points: { RED: 10, BLUE: 0 },
    pieceFor: 'RED',
    justFull: [],
  },
  roundPoints: { RED: 35, BLUE: 15 },
}
