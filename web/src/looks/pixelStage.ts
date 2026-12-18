// The stage of Pixel, drawn pixel by pixel on a small canvas that the page scales up without
// smoothing: a night sky in hard bands with stars, a striped retro sun, a skyline with lit windows
// and a grid floor that is red on the side of team red, blue on the side of team blue and gold in
// between. Only this stage knows these colours.

const SKY = ['#0b0620', '#120a2e', '#1a0f3d', '#26124d', '#36165c', '#4a1a66']
const SUN = ['#ffe15a', '#ffc23f', '#ff9a3f', '#ff6a5a', '#ff3f86']

type Paint = {
  fillStyle: string | CanvasGradient | CanvasPattern
  fillRect: CanvasRect['fillRect']
}

function randomFrom(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function plot(paint: Paint, x: number, y: number, colour: string) {
  paint.fillStyle = colour
  paint.fillRect(Math.round(x), Math.round(y), 1, 1)
}

function line(
  paint: Paint,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  colour: string,
) {
  let x = Math.round(fromX)
  let y = Math.round(fromY)
  const endX = Math.round(toX)
  const endY = Math.round(toY)
  const dx = Math.abs(endX - x)
  const dy = -Math.abs(endY - y)
  const stepX = x < endX ? 1 : -1
  const stepY = y < endY ? 1 : -1
  let error = dx + dy
  for (;;) {
    plot(paint, x, y, colour)
    if (x === endX && y === endY) return
    const doubled = 2 * error
    if (doubled >= dy) {
      error += dy
      x += stepX
    }
    if (doubled <= dx) {
      error += dx
      y += stepY
    }
  }
}

export function paintPixelStage(paint: Paint, width: number, height: number, horizonShare: number) {
  const random = randomFrom(7)
  const horizon = Math.round(height * horizonShare)
  const band = Math.ceil(horizon / SKY.length)
  SKY.forEach((colour, index) => {
    paint.fillStyle = colour
    paint.fillRect(0, index * band, width, band)
    if (index === 0) return
    for (let x = 0; x < width; x++) {
      if (x % 2 === 0) plot(paint, x, index * band, SKY[index - 1])
      if (x % 4 === 1) plot(paint, x, index * band + 1, SKY[index - 1])
    }
  })

  for (let star = 0; star < (width * horizon) / 160; star++) {
    const x = Math.floor(random() * width)
    const y = Math.floor(random() * (horizon - 20))
    const colour = random() < 0.15 ? '#ffd23f' : random() < 0.3 ? '#9ad8ff' : '#e8e2ff'
    plot(paint, x, y, colour)
    if (random() < 0.08) {
      for (const [ox, oy] of [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ])
        plot(paint, x + ox, y + oy, '#6b5aa8')
    }
  }

  const radius = Math.round(Math.min(width, height) * 0.24)
  const centreX = Math.round(width / 2)
  const centreY = horizon - Math.round(radius * 0.25)
  for (let y = centreY - radius; y < horizon; y++) {
    const below = y - centreY + radius * 0.2
    if (below > 0 && (((y - centreY) % 5) + 5) % 5 < Math.min(3, 1 + Math.floor(below / 8)))
      continue
    const half = Math.floor(Math.sqrt(Math.max(0, radius * radius - (y - centreY) ** 2)))
    const share = (y - (centreY - radius)) / (2 * radius)
    paint.fillStyle = SUN[Math.min(SUN.length - 1, Math.floor(share * SUN.length * 1.15))]
    paint.fillRect(centreX - half, y, half * 2, 1)
  }

  const skyline = (from: number, to: number) => {
    let x = from
    while (x < to) {
      const buildingWidth = 6 + Math.floor(random() * 12)
      const buildingHeight = 10 + Math.floor(random() * height * 0.22)
      paint.fillStyle = random() < 0.5 ? '#160c30' : '#1d1040'
      paint.fillRect(x, horizon - buildingHeight, buildingWidth, buildingHeight)
      for (let wy = horizon - buildingHeight + 3; wy < horizon - 2; wy += 3) {
        for (let wx = x + 2; wx < x + buildingWidth - 1; wx += 3) {
          if (random() < 0.3) plot(paint, wx, wy, random() < 0.7 ? '#ffd23f' : '#ff8ad0')
        }
      }
      x += buildingWidth + Math.floor(random() * 3)
    }
  }
  skyline(0, Math.round(width * 0.3))
  skyline(Math.round(width * 0.7), width)

  paint.fillStyle = '#0a0618'
  paint.fillRect(0, horizon, width, height - horizon)
  paint.fillStyle = '#ff2f8e'
  paint.fillRect(0, horizon, width, 1)
  for (let row = 1; ; row++) {
    const y = horizon + Math.round(row * row * 0.35 + row * 1.2)
    if (y >= height) break
    paint.fillStyle = '#7a1830'
    paint.fillRect(0, y, Math.round(width * 0.38), 1)
    paint.fillStyle = '#6b4a12'
    paint.fillRect(Math.round(width * 0.38), y, Math.round(width * 0.24), 1)
    paint.fillStyle = '#123f7a'
    paint.fillRect(Math.round(width * 0.62), y, width, 1)
  }
  for (let ray = -14; ray <= 14; ray++) {
    const colour = ray < -3 ? '#a82040' : ray > 3 ? '#1f63b8' : '#b8862a'
    line(paint, width / 2 + ray * 4, horizon, width / 2 + ray * width * 0.09, height + 4, colour)
  }
}

// One picture for wide screens and one for tall ones, as data URLs; none where the browser cannot
// draw, as in tests.
export function pixelStagePictures(): { wide: string; tall: string } | null {
  const draw = (width: number, height: number, horizonShare: number) => {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const paint = /jsdom/.test(navigator.userAgent) ? null : canvas.getContext('2d')
    if (!paint) return null
    paintPixelStage(paint, width, height, horizonShare)
    return canvas.toDataURL()
  }
  const wide = draw(320, 180, 0.66)
  const tall = draw(130, 282, 0.86)
  return wide && tall ? { wide, tall } : null
}
