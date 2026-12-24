import type { TabooView } from '@/generated/messages'

export const READY: TabooView = {
  phase: 'READY',
  turnNumber: 1,
  turnCount: 4,
  team: 'RED',
  explainer: 'Anna',
  role: 'EXPLAINER',
  card: null,
  explaining: 'SPOKEN',
  lines: [],
  turnPoints: 0,
  doneCards: [],
  previousTurn: null,
  roundPoints: { RED: 0, BLUE: 0 },
  cardsLeft: 48,
}

const STRAND = { term: 'Strand', forbidden: ['Sand', 'Meer', 'Sonne', 'Urlaub', 'baden'] }

export const EXPLAINING: TabooView = {
  ...READY,
  phase: 'EXPLAINING',
  card: STRAND,
  turnPoints: 5,
  doneCards: [{ term: 'Zahnbürste', outcome: 'GUESSED', by: null }],
  roundPoints: { RED: 5, BLUE: 0 },
  cardsLeft: 46,
}

export const GUESSING: TabooView = { ...EXPLAINING, role: 'GUESSER', card: null }

export const GUARDING: TabooView = { ...EXPLAINING, role: 'GUARDIAN' }

export const ON_TV: TabooView = { ...EXPLAINING, role: null, card: null }

export const TYPED_GUESSING: TabooView = {
  ...GUESSING,
  explaining: 'TYPED',
  lines: [
    { player: 'Anna', text: 'Da liegt man im Liegestuhl', hint: true },
    { player: 'Ben', text: 'Küste', hint: false },
  ],
}

export const NEXT_READY: TabooView = {
  ...READY,
  turnNumber: 2,
  team: 'BLUE',
  explainer: 'Carla',
  role: 'GUARDIAN',
  roundPoints: { RED: 0, BLUE: 0 },
  previousTurn: {
    team: 'RED',
    explainer: 'Anna',
    points: 0,
    cards: [
      { term: 'Zahnbürste', outcome: 'GUESSED', by: null },
      { term: 'Strand', outcome: 'VIOLATION', by: 'Carla' },
      { term: 'Meer', outcome: 'TIME_UP', by: null },
    ],
  },
}
