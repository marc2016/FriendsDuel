import type { TimelineView } from '@/generated/messages'

const card = (title: string, year: number, icon: string, about = false) => ({
  title,
  event: 'erschienen',
  year,
  icon,
  about,
})

/** Card 6 of 12, Red looks for the gap: Anna and Ben have a tip, Eva has none yet. */
export const PLACING: TimelineView = {
  cardNumber: 6,
  cardCount: 12,
  phase: 'placing',
  card: { title: 'Erste SMS', event: 'in Großbritannien verschickt', icon: 'phone' },
  line: [
    card('Buchdruck', 1450, 'book', true),
    card('Eiffelturm', 1889, 'tower'),
    card('Mondlandung', 1969, 'moon'),
    card('Toy Story', 1995, 'film'),
    card('Erstes iPhone', 2007, 'phone'),
  ],
  teamAtTurn: 'RED',
  wrongGap: null,
  points: 10,
  countsTwice: false,
  players: [
    { nickname: 'Anna', team: 'RED' },
    { nickname: 'Ben', team: 'RED' },
    { nickname: 'Eva', team: 'RED' },
    { nickname: 'Carla', team: 'BLUE' },
    { nickname: 'Dennis', team: 'BLUE' },
    { nickname: 'Finn', team: 'BLUE' },
  ],
  tips: [
    { nickname: 'Anna', gap: 3, locked: true },
    { nickname: 'Ben', gap: 4, locked: false },
  ],
  me: null,
  reveal: null,
  roundPoints: { RED: 40, BLUE: 30 },
}

export const STEALING: TimelineView = {
  ...PLACING,
  phase: 'stealing',
  teamAtTurn: 'BLUE',
  wrongGap: 4,
  points: 5,
  tips: [{ nickname: 'Carla', gap: 3, locked: false }],
}

export const REVEALED: TimelineView = {
  ...PLACING,
  phase: 'revealing',
  teamAtTurn: null,
  tips: [],
  line: [
    ...PLACING.line.slice(0, 3),
    { ...card('Erste SMS', 1992, 'phone'), event: 'in Großbritannien verschickt' },
    ...PLACING.line.slice(3),
  ],
  reveal: {
    position: 3,
    fact: 'Der Text lautete „Merry Christmas“.',
    source: 'Wikipedia: Short Message Service',
    placer: 'RED',
    scorer: 'BLUE',
    points: 5,
  },
  roundPoints: { RED: 40, BLUE: 35 },
}
