import type { MuseumFigure, MuseumNightView } from '@/generated/messages'

export function figure(nickname: string, changes: Partial<MuseumFigure> = {}): MuseumFigure {
  return {
    nickname,
    guards: false,
    x: 121,
    y: 462,
    lookX: 0,
    lookY: -100,
    step: 0,
    carries: 0,
    hanging: 0,
    lit: 0,
    onCamera: false,
    out: false,
    ...changes,
  }
}

export const DENNIS = figure('Dennis', { guards: true, x: 360, y: 300, lookX: 100, lookY: 0 })

/** Anna and Ben of the red team sneak, Carla has camera 1 and Dennis is the guard. */
export function museumNightView(changes: Partial<MuseumNightView> = {}): MuseumNightView {
  return {
    phase: 'playing',
    half: 1,
    sneakers: 'RED',
    me: null,
    role: null,
    operators: ['Carla'],
    time: 0,
    figures: [DENNIS],
    cameras: [
      { number: 0, angle: 45, by: 'Carla' },
      { number: 1, angle: 135, by: null },
      { number: 2, angle: 45, by: null },
    ],
    places: [0, 2, 5, 12, 15, 18, 20, 23],
    empty: [],
    out: 0,
    powerCut: false,
    dark: false,
    results: [],
    ...changes,
  }
}

export function sneaking(changes: Partial<MuseumNightView> = {}, anna: Partial<MuseumFigure> = {}) {
  return museumNightView({
    me: 'Anna',
    role: 'SNEAKER',
    figures: [figure('Anna', anna), figure('Ben', { x: 601 }), DENNIS],
    ...changes,
  })
}
