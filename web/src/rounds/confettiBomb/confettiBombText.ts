import type {
  BombColour,
  BombGlyph,
  BombKind,
  BombReview,
  ConfettiBombSettings,
  ConfettiBombView,
} from '@/generated/messages'

export const KIND_NAMES: Record<BombKind, string> = {
  WIRES: 'Drähte',
  SYMBOLS: 'Zeichen',
  BUTTON: 'Knopf',
  LIGHTS: 'Lichtfolge',
}

export const COLOUR_NAMES: Record<BombColour, string> = {
  RED: 'Rot',
  BLUE: 'Blau',
  YELLOW: 'Gelb',
  GREEN: 'Grün',
  WHITE: 'Weiß',
  PURPLE: 'Lila',
}

/** In the order of the server, which takes a colour by its place. */
export const COLOURS: BombColour[] = ['RED', 'BLUE', 'YELLOW', 'GREEN', 'WHITE', 'PURPLE']

/** For screen readers only: on the screen the signs have no name, the players have to find one. */
export const GLYPH_NAMES: Record<BombGlyph, string> = {
  CAT: 'Katze',
  OWL: 'Eule',
  MOON: 'Mond',
  BANANA: 'Banane',
  STAR: 'Stern',
  SUN: 'Sonne',
  KEY: 'Schlüssel',
  SPOON: 'Löffel',
  MUSHROOM: 'Pilz',
  UMBRELLA: 'Schirm',
  GHOST: 'Gespenst',
  JELLYFISH: 'Qualle',
  FISH: 'Fisch',
  ROCKET: 'Rakete',
  CROWN: 'Krone',
  CASTLE: 'Burg',
}

function counted(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`
}

export function summary({ minutes, modules, points }: ConfettiBombSettings) {
  return `${counted(modules, 'Modul', 'Module')} · ${minutes} Minuten · ${counted(points, 'Punkt', 'Punkte')} je Modul`
}

export function moduleLine(view: ConfettiBombView) {
  return `Modul ${view.module} von ${view.modules}: ${KIND_NAMES[view.kind]}`
}

export function faultsLine(view: ConfettiBombView) {
  return `Fehler: ${view.faults} von ${view.faultsToPop}`
}

export function solvedLine(view: ConfettiBombView) {
  return view.solved === 0
    ? 'Noch kein Modul entschärft'
    : `${counted(view.solved, 'Modul', 'Module')} entschärft`
}

/** 134 seconds as 2:14. */
export function clockText(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

export function outcomeTitle(review: BombReview) {
  return review.outcome === 'DEFUSED' ? 'Entschärft!' : 'Konfetti!'
}

export function outcomeLine(view: ConfettiBombView, review: BombReview) {
  const solved = view.solved === 0 ? 'Kein Modul entschärft' : solvedLine(view)
  switch (review.outcome) {
    case 'DEFUSED':
      return `Zusammen habt ihr ${view.modules === 1 ? 'das Modul' : `alle ${view.modules} Module`} geschafft.`
    case 'FAULTS':
      return `Das war der ${view.faultsToPop}. Fehler. ${solved}.`
    case 'TIME':
      return `Die Zeit ist um. ${solved}.`
  }
}

export function pointsLine(view: ConfettiBombView) {
  const points = view.solved * view.points
  return points === 0 ? 'Keine Punkte' : `+${points} für beide Teams`
}
