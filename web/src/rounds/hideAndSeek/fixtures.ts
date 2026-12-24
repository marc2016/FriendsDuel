import type { HideAndSeekFigure, HideAndSeekView } from '@/generated/messages'

export function figure(
  nickname: string,
  changes: Partial<HideAndSeekFigure> = {},
): HideAndSeekFigure {
  return {
    nickname,
    seeks: false,
    x: 710,
    y: 430,
    lookX: 100,
    lookY: 0,
    step: 0,
    costume: null,
    ducked: false,
    dark: false,
    found: false,
    ...changes,
  }
}

/** Anna and Ben of the red team hide, Carla and Dennis of the blue team seek. */
export function hideAndSeekView(changes: Partial<HideAndSeekView> = {}): HideAndSeekView {
  return {
    phase: 'hiding',
    half: 1,
    hiders: 'RED',
    me: null,
    ofTheHiders: false,
    hidden: 2,
    found: 0,
    edge: { left: 16, top: 34, right: 16, bottom: 28 },
    time: 0,
    figures: [],
    things: [
      { kind: 'BARREL', x: 640, y: 440 },
      { kind: 'HAY', x: 860, y: 470 },
    ],
    shown: 0,
    results: [],
    ...changes,
  }
}

export const SEEKERS = [
  figure('Carla', { seeks: true, x: 600, y: 430 }),
  figure('Dennis', { seeks: true, x: 900, y: 430, lookX: -100 }),
]
