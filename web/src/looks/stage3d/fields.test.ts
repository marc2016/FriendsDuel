import { insideOf, inTurns, startField3d, turnedTowards, wholeField } from '@/looks/stage3d/fields'

const { sent, handlers, stopped } = vi.hoisted(() => ({
  sent: [] as { picture: unknown; scenery?: object }[],
  handlers: new Map<string, () => void>(),
  stopped: vi.fn(),
}))

vi.mock('@/looks/stage3d/engine', () => ({
  canvasBox: () => new DOMRect(0, 0, 1000, 500),
  sendToStage3d: (message: (typeof sent)[number]) => sent.push(message),
  onStage3d: (type: string, handler: () => void) => {
    handlers.set(type, handler)
    return stopped
  },
  useStage3d: vi.fn(),
}))

let frame: (() => void) | undefined
let now = 0

function nextFrame(millis = 16) {
  now += millis
  frame?.()
}

beforeEach(() => {
  now = 0
  sent.length = 0
  stopped.mockClear()
  vi.spyOn(performance, 'now').mockImplementation(() => now)
  vi.stubGlobal('requestAnimationFrame', (next: () => void) => {
    frame = next
    return 1
  })
  vi.stubGlobal('cancelAnimationFrame', () => {
    frame = undefined
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function element(box = new DOMRect(100, 50, 400, 200)) {
  const made = document.createElement('div')
  vi.spyOn(made, 'getBoundingClientRect').mockReturnValue(box)
  return made
}

describe('a playing field for Godot', () => {
  it('goes out with every picture, its windows as parts of the canvas', () => {
    const scenery = { width: 480 }
    const stop = startField3d({
      element: element(),
      game: 'sockHunt',
      scenery: () => scenery,
      picture: (size, millis) => ({
        windows: [{ box: { x: 0.5, y: 0, width: 0.5, height: 1 }, seen: [1.234, 2, 3] }],
        size,
        millis,
      }),
    })
    nextFrame()
    nextFrame(20)

    expect(sent[0]).toEqual({
      type: 'field',
      game: 'sockHunt',
      part: 'main',
      scenery,
      picture: {
        windows: [{ place: [0.3, 0.1, 0.2, 0.4], seen: [1.2, 2, 3] }],
        size: { width: 400, height: 200 },
        millis: 16,
      },
    })
    // What stands still goes out only once.
    expect(sent[1]).not.toHaveProperty('scenery')

    handlers.get('fieldWanted')!()
    nextFrame()
    expect(sent[2]).toHaveProperty('scenery', scenery)

    stop()
    expect(sent.at(-1)).toEqual({ type: 'field', game: 'sockHunt', part: 'main', picture: null })
    expect(stopped).toHaveBeenCalled()
    expect(frame).toBeUndefined()
  })

  it('goes out less often for a map, and not at all without a place', () => {
    const picture = vi.fn(() => ({ windows: [] }))
    const scenery = () => ({})
    startField3d({ element: element(), game: 'a', everyMillis: 100, scenery, picture })
    for (let at = 0; at < 12; at += 1) nextFrame(20)
    expect(picture).toHaveBeenCalledTimes(2)

    sent.length = 0
    startField3d({ element: element(new DOMRect()), game: 'a', scenery, picture })
    nextFrame()
    expect(sent).toEqual([])
    // The game itself goes on.
    expect(picture).toHaveBeenCalledTimes(3)
  })
})

describe('what a window shows', () => {
  it('is the whole field, in the middle', () => {
    expect(wholeField({ width: 400, height: 100 }, { width: 200, height: 100 })).toEqual([
      100, 50, 100,
    ])
    expect(wholeField({ width: 100, height: 100 }, { width: 200, height: 100 })).toEqual([
      100, 50, 200,
    ])
  })

  it('stays inside of the field as long as that is large enough', () => {
    expect(insideOf(10, 100, 0, 400)).toBe(50)
    expect(insideOf(390, 100, 0, 400)).toBe(350)
    expect(insideOf(200, 100, 0, 400)).toBe(200)
    expect(insideOf(10, 500, 0, 400)).toBe(200)
  })

  it('turns the short way round', () => {
    expect(turnedTowards(0.1, -0.1 + 2 * Math.PI, 0.5)).toBeCloseTo(0)
    expect(turnedTowards(1, 2, 3)).toBeCloseTo(2)
    expect(inTurns(-Math.PI)).toBeCloseTo(Math.PI, 2)
  })
})
