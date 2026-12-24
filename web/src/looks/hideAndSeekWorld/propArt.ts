export type Paint = (x: number, y: number, width: number, height: number, colour: string) => void

export type PropArt = {
  width: number
  height: number
  draw: (paint: Paint, colour: string) => void
}

const INK = '#0b0716'
const LIGHT = '#ffe48a'
const METAL = '#8a80a8'
const WOOD = '#7a4a2a'
const LEAVES = '#1f7a3f'
const BRIGHT_LEAVES = '#2f9a4f'
const SUNNY_LEAVES = '#46bf62'
const DARK_LEAVES = '#155c30'

function crate(paint: Paint, x: number, y: number) {
  paint(x, y, 30, 28, INK)
  paint(x + 2, y + 2, 26, 24, '#b8803c')
  paint(x + 2, y + 2, 26, 4, '#d8a050')
  paint(x + 2, y + 22, 26, 4, '#8a5a24')
  paint(x + 2, y + 2, 4, 24, '#d8a050')
  paint(x + 24, y + 2, 4, 24, '#8a5a24')
  for (let i = 0; i < 4; i += 1) {
    paint(x + 7 + i * 4, y + 8 + i * 4, 4, 3, '#7a4c1c')
  }
}

function wheelPoint(part: number) {
  const angle = part * 2 * Math.PI
  return { x: Math.round(Math.cos(angle) * 29) * 2, y: -74 + Math.round(Math.sin(angle) * 29) * 2 }
}

// Every thing of the world, drawn around the middle of its lower edge: y runs from minus its height
// up to 0.
export const PROP_ART: Record<string, PropArt> = {
  tree: {
    width: 68,
    height: 78,
    draw: (paint) => {
      paint(-10, -34, 20, 34, INK)
      paint(-8, -34, 16, 32, WOOD)
      paint(-8, -34, 4, 32, '#9a6236')
      paint(-34, -66, 68, 34, INK)
      paint(-26, -78, 52, 14, INK)
      paint(-32, -64, 64, 30, LEAVES)
      paint(-24, -76, 48, 14, BRIGHT_LEAVES)
      paint(-28, -60, 24, 8, BRIGHT_LEAVES)
      paint(-14, -74, 16, 6, SUNNY_LEAVES)
      paint(8, -58, 16, 6, SUNNY_LEAVES)
      paint(-32, -40, 64, 6, DARK_LEAVES)
    },
  },
  bush: {
    width: 52,
    height: 38,
    draw: (paint) => {
      paint(-26, -22, 52, 22, INK)
      paint(-22, -32, 44, 32, INK)
      paint(-12, -38, 26, 8, INK)
      paint(-24, -20, 48, 18, LEAVES)
      paint(-20, -30, 40, 14, BRIGHT_LEAVES)
      paint(-10, -36, 22, 8, SUNNY_LEAVES)
      paint(-18, -26, 8, 4, SUNNY_LEAVES)
      paint(6, -24, 10, 4, SUNNY_LEAVES)
      paint(-6, -16, 8, 4, BRIGHT_LEAVES)
      paint(12, -12, 8, 4, BRIGHT_LEAVES)
      paint(-22, -8, 44, 6, DARK_LEAVES)
      paint(-14, -18, 4, 4, '#ff6a8a')
      paint(16, -20, 4, 4, '#ff6a8a')
      paint(0, -10, 4, 4, '#ff6a8a')
    },
  },
  crates: {
    width: 60,
    height: 40,
    draw: (paint) => {
      crate(paint, -30, -28)
      crate(paint, 0, -28)
      crate(paint, -14, -40)
    },
  },
  hay: {
    width: 56,
    height: 38,
    draw: (paint) => {
      paint(-28, -38, 56, 38, INK)
      paint(-26, -36, 52, 34, '#d8a83a')
      paint(-26, -36, 52, 6, '#ffd86a')
      paint(-26, -8, 52, 6, '#a8781c')
      paint(-12, -36, 4, 34, '#8a3a2a')
      paint(10, -36, 4, 34, '#8a3a2a')
      for (let i = 0; i < 7; i += 1) {
        paint(-22 + i * 7, -26 + ((i * 13) % 16), 5, 2, '#a8781c')
      }
    },
  },
  barrel: {
    width: 32,
    height: 38,
    draw: (paint) => {
      paint(-16, -38, 32, 38, INK)
      paint(-14, -36, 28, 34, '#8a5230')
      paint(-14, -36, 6, 34, '#b0703e')
      paint(-14, -30, 28, 4, METAL)
      paint(-14, -12, 28, 4, METAL)
      paint(-12, -36, 24, 3, '#d09050')
    },
  },
  tent: {
    width: 84,
    height: 50,
    draw: (paint) => {
      for (let i = 0; i < 24; i += 1) {
        const half = 2 + Math.round(i * 1.7)
        paint(-half, -50 + i * 2, half * 2, 2, INK)
      }
      paint(-42, -2, 84, 2, INK)
      for (let i = 1; i < 22; i += 1) {
        const half = Math.round(i * 1.6)
        paint(-half, -46 + i * 2, half * 2, 2, '#e07a2f')
        paint(-half, -46 + i * 2, Math.round(half * 0.7), 2, '#ffa04a')
      }
      for (let i = 1; i < 13; i += 1) {
        const half = Math.round(i * 0.7)
        paint(-half, -28 + i * 2, half * 2 + 1, 2, '#4a1c10')
      }
    },
  },
  shed: {
    width: 92,
    height: 70,
    draw: (paint) => {
      paint(-38, -52, 76, 52, INK)
      paint(-36, -50, 72, 48, '#8a4a3a')
      for (let i = 0; i < 9; i += 1) {
        paint(-36 + i * 8, -50, 2, 48, '#6a3428')
      }
      paint(-46, -70, 92, 22, INK)
      paint(-44, -68, 88, 18, '#5a5a90')
      paint(-44, -68, 88, 4, '#8a8ac0')
      for (let i = 0; i < 8; i += 1) {
        paint(-40 + i * 11, -60, 6, 2, '#40406a')
      }
      paint(-10, -34, 20, 32, '#4a2418')
      paint(5, -20, 3, 3, '#ffd23f')
      paint(16, -40, 14, 12, LIGHT)
      paint(22, -40, 2, 12, INK)
    },
  },
  flowers: {
    width: 56,
    height: 10,
    draw: (paint) => {
      for (let i = 0; i < 7; i += 1) {
        const x = -24 + i * 8
        const y = -10 + ((i * 5) % 5)
        paint(x + 1, y + 2, 2, 4, BRIGHT_LEAVES)
        paint(x, y, 4, 3, ['#ff6a8a', '#ffd23f', '#f4f0ff'][i % 3])
      }
    },
  },
  house: {
    width: 108,
    height: 96,
    draw: (paint, colour) => {
      paint(-46, -62, 92, 62, INK)
      paint(-44, -60, 88, 58, '#d8c8a8')
      paint(-44, -60, 88, 6, '#a89878')
      paint(-54, -96, 108, 40, INK)
      paint(-52, -94, 104, 36, colour)
      for (let row = 0; row < 4; row += 1) {
        paint(-52, -94 + row * 9, 104, 2, 'rgba(0, 0, 0, 0.25)')
        for (let tile = 0; tile < 8; tile += 1) {
          paint(-50 + tile * 12 + (row % 2) * 6, -92 + row * 9, 2, 7, 'rgba(0, 0, 0, 0.18)')
        }
      }
      paint(-10, -38, 20, 38, INK)
      paint(-8, -36, 16, 34, '#6a3a24')
      paint(4, -20, 3, 3, '#ffd23f')
      for (const x of [-36, 20]) {
        paint(x, -44, 16, 16, INK)
        paint(x + 2, -42, 12, 12, LIGHT)
        paint(x + 7, -42, 2, 12, INK)
      }
    },
  },
  well: {
    width: 56,
    height: 64,
    draw: (paint) => {
      paint(-22, -22, 44, 22, INK)
      paint(-20, -20, 40, 18, METAL)
      paint(-20, -20, 40, 4, '#b8b0d0')
      paint(-18, -54, 4, 34, WOOD)
      paint(14, -54, 4, 34, WOOD)
      paint(-28, -64, 56, 14, INK)
      paint(-26, -62, 52, 10, '#a84a4a')
    },
  },
  lamp: {
    width: 16,
    height: 68,
    draw: (paint) => {
      paint(-3, -56, 6, 56, INK)
      paint(-1, -54, 2, 52, '#5a5070')
      paint(-8, -68, 16, 14, INK)
      paint(-6, -66, 12, 10, LIGHT)
    },
  },
  stall: {
    width: 96,
    height: 78,
    draw: (paint, colour) => {
      paint(-42, -60, 84, 60, INK)
      paint(-40, -58, 80, 56, '#3a2050')
      paint(-40, -26, 80, 24, '#b8803c')
      paint(-40, -26, 80, 4, '#d8a050')
      for (let i = 0; i < 8; i += 1) {
        const stripe = i % 2 === 0 ? colour : '#f4f0ff'
        paint(-48 + i * 12, -76, 12, 22, stripe)
        paint(-46 + i * 12, -54, 8, 4, stripe)
      }
      paint(-48, -78, 96, 3, INK)
      ;['#ff6a8a', '#3fffb0', '#ffd23f', '#2fa3ff'].forEach((prize, i) =>
        paint(-30 + i * 18, -38, 8, 12, prize),
      )
    },
  },
  wheel: {
    width: 136,
    height: 144,
    draw: (paint) => {
      paint(-40, -6, 80, 6, INK)
      for (let i = 0; i < 70; i += 2) {
        const out = Math.round(i * 0.4)
        paint(-3 - out, -72 + i, 5, 2, METAL)
        paint(-1 + out, -72 + i, 5, 2, METAL)
      }
      for (let i = 0; i < 64; i += 1) {
        const { x, y } = wheelPoint(i / 64)
        paint(x - 2, y, 5, 5, '#ff3b4f')
      }
      for (let spoke = 0; spoke < 4; spoke += 1) {
        const angle = (spoke / 4) * Math.PI
        for (let i = -28; i <= 28; i += 1) {
          const x = Math.round(Math.cos(angle) * i) * 2
          paint(x, -74 + Math.round(Math.sin(angle) * i) * 2, 2, 2, '#c9bff0')
        }
      }
      for (let i = 0; i < 8; i += 1) {
        const { x, y } = wheelPoint(i / 8)
        paint(x - 8, y - 1, 16, 13, INK)
        paint(x - 6, y + 1, 12, 9, ['#ffd23f', '#2fa3ff', '#3fffb0', '#ff6a8a'][i % 4])
      }
      paint(-5, -79, 10, 10, '#ffd23f')
    },
  },
}
