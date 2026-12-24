import { pixelFigure } from '@/avatar/pixel/pixelFigure'
import { randomAvatar } from '@/avatar/randomAvatar'
import type { Avatar, Team } from '@/generated/messages'
import type { Paint } from './propArt'

export const FIGURE = { width: 32, height: 44 }

// Below this row a figure has its feet, which take turns when it walks.
const FEET_ROW = 40

const CANVAS_COLOURS: Record<string, string> = {
  'var(--team-red)': '#ff3b4f',
  'var(--team-blue)': '#2fa3ff',
  'var(--gold)': '#ffd23f',
  'var(--figure-outline)': '#0b0716',
  'var(--figure-shadow)': 'rgba(0, 0, 0, 0.4)',
}

/** The prototype has no lobby, so every number gets a figure of its own, the same on each device. */
export function avatarOf(id: number): Avatar {
  let seed = id * 7919
  return randomAvatar(() => (seed = (seed * 16807) % 2147483647) / 2147483647)
}

export function teamOf(id: number): Team {
  return id % 2 === 1 ? 'RED' : 'BLUE'
}

// A canvas knows neither the colour variables of the page nor mixed colours made from them.
export function canvasColour(fill: string) {
  const mixed = /^color-mix\(in srgb, (.+) ([\d.]+)%, black\)$/.exec(fill)
  if (!mixed) {
    return CANVAS_COLOURS[fill] ?? fill
  }
  const base = CANVAS_COLOURS[mixed[1]] ?? mixed[1]
  const channels = [1, 3, 5].map((at) =>
    Math.round((parseInt(base.slice(at, at + 2), 16) * Number(mixed[2])) / 100),
  )
  return `rgb(${channels.join(', ')})`
}

/** One picture of the walk: 0 stands, 1 and 2 lift one foot each. */
export function drawWalker(paint: Paint, id: number, picture: 0 | 1 | 2) {
  for (const { testId, runs } of pixelFigure(avatarOf(id), 'idle', teamOf(id))) {
    const shadow = testId === 'avatar-shadow'
    for (const { x, y, width, height, fill } of runs) {
      const rightFoot = x >= FIGURE.width / 2
      const foot = y + height > FEET_ROW && !shadow && width < FIGURE.width / 2
      const lifted = picture !== 0 && foot && rightFoot === (picture === 2)
      const lift = shadow ? 0 : lifted ? 3 : picture === 0 ? 0 : 1
      paint(x, y - lift, width, height, canvasColour(fill))
    }
  }
}
