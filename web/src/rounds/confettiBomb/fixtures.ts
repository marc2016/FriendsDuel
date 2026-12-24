import type { BombFront, BombPage, ConfettiBombView } from '@/generated/messages'

function front(extra: Partial<BombFront>): BombFront {
  return {
    kind: 'WIRES',
    wires: [],
    serial: null,
    symbols: [],
    word: null,
    lamp: null,
    lights: [],
    entered: 0,
    ...extra,
  }
}

function page(extra: Partial<BombPage>): BombPage {
  return {
    module: 1,
    kind: 'WIRES',
    wireRules: [],
    symbols: [],
    lamps: [],
    words: [],
    lights: [],
    ...extra,
  }
}

export const FRONTS = {
  wires: front({ wires: ['RED', 'BLUE', 'YELLOW', 'RED', 'WHITE'], serial: 'K7-42' }),
  symbols: front({
    kind: 'SYMBOLS',
    symbols: [
      { glyph: 'CAT', pressed: false },
      { glyph: 'OWL', pressed: true },
      { glyph: 'KEY', pressed: false },
      { glyph: 'SUN', pressed: false },
    ],
  }),
  button: front({ kind: 'BUTTON', word: 'PARTY' }),
  lights: front({
    kind: 'LIGHTS',
    lights: ['RED', 'BLUE', 'GREEN', 'PURPLE', 'WHITE'],
    entered: 2,
  }),
}

export const PAGES = {
  wires: page({
    wireRules: [
      { number: 2, when: 'Mehr als ein roter Draht?', then: 'Nimm den zweiten von oben.' },
      { number: 5, when: 'Stimmt keine andere Regel?', then: 'Nimm den untersten Draht.' },
    ],
  }),
  symbols: page({
    module: 2,
    kind: 'SYMBOLS',
    symbols: [
      { glyph: 'OWL', number: 12 },
      { glyph: 'BANANA', number: 48 },
    ],
  }),
  button: page({
    module: 3,
    kind: 'BUTTON',
    lamps: [{ lamp: 'BLUE', number: 4 }],
    words: [{ word: 'PARTY', number: 2 }],
  }),
  lights: page({
    module: 4,
    kind: 'LIGHTS',
    lights: [
      { light: 'RED', odd: true, press: 'GREEN' },
      { light: 'BLUE', odd: false, press: 'WHITE' },
    ],
  }),
}

/** A round as the main screen sees it: Ben is at the bomb. */
export function bombView(extra: Partial<ConfettiBombView> = {}): ConfettiBombView {
  return {
    phase: 'defusing',
    module: 1,
    modules: 4,
    kind: 'WIRES',
    solved: 0,
    faults: 0,
    faultsToPop: 3,
    faultSeconds: 20,
    points: 10,
    operator: 'Ben',
    front: null,
    pages: [],
    review: null,
    me: null,
    ...extra,
  }
}

export function reviewView(): ConfettiBombView {
  return bombView({
    phase: 'review',
    module: 3,
    solved: 2,
    faults: 3,
    operator: null,
    review: {
      outcome: 'FAULTS',
      module: 3,
      front: FRONTS.wires,
      page: page({ module: 3, wireRules: [PAGES.wires.wireRules[0]!] }),
      solution: 'Draht 2 (blau)',
      wire: 1,
    },
  })
}
