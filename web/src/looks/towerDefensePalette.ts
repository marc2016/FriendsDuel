// The colours of the tower defense field in the Pixel look: floor tiles, the cannon, the
// barrier, the monster colours the server draws lots for, and the marks for the way.

export const TOWER_DEFENSE_PALETTE = {
  ink: '#0b0716',
  floor: '#1b1240',
  floorAlternate: '#20164b',
  floorSeam: '#2a1f5c',
  floorSpeck: '#3d2d7a',
  gold: '#ffd23f',
  goldLight: '#fff0a0',
  metalLight: '#d8d3f0',
  metal: '#9a92c6',
  metalDark: '#5c5490',
  barrel: '#6d6699',
  barrier: '#ffb21f',
  barrierStripe: '#3a2410',
  barrierLight: '#fff0a0',
  barrierEdge: '#ffe07a',
  barrierShadow: '#8a5a0a',
  eye: '#ffffff',
  healthGood: '#3ee07a',
  healthLow: '#ff3b4f',
  blocked: '#ff3b4f',
} as const

export const MONSTER_COLOURS: Record<string, string> = {
  pink: '#ff5fb0',
  orange: '#ffa12e',
  lime: '#4be36b',
  violet: '#b77bff',
  cyan: '#3fe0e8',
  yellow: '#ffe14a',
  coral: '#ff7a6b',
  sky: '#5fb4ff',
  mint: '#9ff5c8',
  lavender: '#d9b8ff',
  peach: '#ffc59a',
  white: '#f2f0ff',
}

export function monsterColour(name: string) {
  return MONSTER_COLOURS[name] ?? MONSTER_COLOURS.pink
}

/** Lighter towards white for a positive share, darker towards black for a negative one. */
export function shade(hex: string, share: number) {
  const value = Number.parseInt(hex.slice(1), 16)
  const channels = [value >> 16, (value >> 8) & 255, value & 255].map((channel) =>
    Math.max(
      0,
      Math.min(
        255,
        Math.round(share > 0 ? channel + (255 - channel) * share : channel * (1 + share)),
      ),
    ),
  )
  return `#${channels.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`
}
