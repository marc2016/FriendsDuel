import { act, cleanup, render, screen } from '@testing-library/react'
import { ShowMomentsContext } from '@/connection/showMoments'
import type { RoomView } from '@/generated/messages'
import { LookOfTheScreen } from '@/looks/LookOfTheScreen'
import type { LookId } from '@/looks/looks'
import { forgetStage3d } from '@/looks/stage3d/engine'
import { layoutOf } from '@/looks/stage3d/layout'
import { figuresIn, freeIn, sceneOf } from '@/looks/stage3d/stageState'
import { StudioBackdrop } from '@/looks/studioRoom/StudioBackdrop'
import { ADMIN_CHOOSES, ANY_AVATAR, NOT_RATED } from '@/test/rooms'

function player(nickname: string, self: boolean) {
  return { bot: null, nickname, admin: self, self, connected: true, avatar: ANY_AVATAR }
}

const room = {
  type: 'roomView',
  code: 'K7QM',
  phase: 'ROUND',
  serverTime: 0,
  maxPlayers: 12,
  watched: false,
  directors: [],
  look: 'show3d',
  order: 'FIXED',
  preview: 'SHOWN',
  advance: 'AUTOMATIC',
  choice: ADMIN_CHOOSES,
  ratings: NOT_RATED,
  rating: null,
  vote: null,
  roundTypes: [],
  playlist: [],
  teams: [
    { id: 'RED', name: 'Rot', players: [player('Anna', true)] },
    { id: 'BLUE', name: 'Blau', players: [player('Ben', false)] },
  ],
  match: {
    scores: [],
    accepted: ['Ben'],
    pause: null,
    upcoming: null,
    round: { roundType: 'surveyBoard', atTurn: ['Ben'], everyoneAtTurn: false, content: {} },
  },
} as unknown as RoomView

const sent: Record<string, unknown>[] = []
const startGame = vi.fn(() => Promise.resolve())

function screenIs(large: boolean) {
  vi.stubGlobal('matchMedia', (media: string) => ({
    matches: large && media.includes('min-width'),
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
}

// jsdom has neither WebGL nor the export, so both are played here.
function deviceWithWebGl2(webGl2: boolean) {
  vi.stubGlobal('navigator', { userAgent: 'a browser' })
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue((webGl2 ? {} : null) as never)
  vi.stubGlobal('fetch', () =>
    Promise.resolve({ ok: true, headers: new Headers({ 'content-type': 'text/javascript' }) }),
  )
  vi.spyOn(document.head, 'append').mockImplementation((script) => {
    window.Engine = class {
      startGame = startGame
    }
    ;(script as HTMLScriptElement).onload?.(new Event('load'))
  })
}

function studio(look: LookId = 'show3d', shown = room) {
  return (
    <LookOfTheScreen look={look}>
      <StudioBackdrop room={shown} />
    </LookOfTheScreen>
  )
}

async function godotIsReady(games = ['surveyBoard']) {
  await vi.waitFor(() => expect(startGame).toHaveBeenCalled())
  act(() => {
    window.friendsduelStage!.listen((message) => sent.push(JSON.parse(message)))
    tell('ready', { scenes: ['studio'], games })
  })
}

function tell(type: string, data: object) {
  window.friendsduelStage!.tell(type, JSON.stringify(data))
}

const backdrop = () => screen.getByTestId('look-backdrop').dataset.backdrop

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  )
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  screenIs(true)
  deviceWithWebGl2(true)
})

afterEach(() => {
  cleanup()
  forgetStage3d()
  sent.length = 0
  startGame.mockClear()
  window.history.replaceState(null, '', '/')
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('the look 3D-Show', () => {
  it('shows Trickfilm until Godot is ready, and then the studio in 3D', async () => {
    render(studio())
    expect(document.documentElement.dataset.look).toBe('animated')
    expect(backdrop()).toBe('animated')

    await godotIsReady()

    expect(backdrop()).toBe('show3d')
    expect(document.documentElement.dataset).toMatchObject({
      stage3d: 'studio',
      stage3dWall: 'godot',
    })
    expect(sent).toContainEqual({
      type: 'state',
      state: expect.objectContaining({ scene: 'studio', wall: 'godot', viewer: 'Anna' }),
    })
  })

  it('leaves the wall to the page for a game that Godot does not draw', async () => {
    const round = { ...room.match!.round!, roundType: 'taboo', content: {} }
    render(studio('show3d', { ...room, match: { ...room.match!, round } }))
    await godotIsReady()

    expect(document.documentElement.dataset.stage3dWall).toBe('page')
  })

  it('keeps the page around the field for a player, but not on a television', async () => {
    const round = { ...room.match!.round!, roundType: 'cardGolf', content: { players: [], par: 3 } }
    const golf = { ...room, match: { ...room.match!, round } }
    const { rerender } = render(studio('show3d', golf))
    await godotIsReady(['cardGolf'])
    expect(document.documentElement.dataset.stage3dWall).toBe('field')

    const watched = golf.teams.map((team) => ({
      ...team,
      players: team.players.map((each) => ({ ...each, self: false })),
    }))
    rerender(studio('show3d', { ...golf, teams: watched }))
    expect(document.documentElement.dataset.stage3dWall).toBe('godot')
  })

  it('stays in Trickfilm for a scene that Godot does not draw', async () => {
    render(studio('show3d', { ...room, phase: 'LOBBY' }))
    await godotIsReady()

    expect(backdrop()).toBe('animated')
    expect(document.documentElement.dataset.stage3d).toBeUndefined()
  })

  it('stays in Trickfilm without WebGL 2 and loads nothing', () => {
    deviceWithWebGl2(false)
    render(studio())

    expect(backdrop()).toBe('animated')
    expect(startGame).not.toHaveBeenCalled()
  })

  it('stays in Trickfilm on a phone and loads nothing', () => {
    screenIs(false)
    render(studio())

    expect(backdrop()).toBe('animated')
    expect(startGame).not.toHaveBeenCalled()
  })

  it('goes back to Trickfilm when a scene gives up', async () => {
    render(studio())
    await godotIsReady()

    act(() => tell('gaveUp', { reason: 'too slow' }))

    expect(backdrop()).toBe('animated')
    expect(document.documentElement.dataset.stage3d).toBeUndefined()
  })

  it('goes back to Trickfilm when the engine does not start', async () => {
    startGame.mockRejectedValueOnce(new Error('no memory'))
    render(studio())
    await vi.waitFor(() => expect(console.warn).toHaveBeenCalled())

    expect(backdrop()).toBe('animated')
  })

  it('loads nothing in another look', () => {
    render(studio('animated'))

    expect(startGame).not.toHaveBeenCalled()
    expect(window.friendsduelStage).toBeUndefined()
  })

  it('plays every live moment once, after the state it belongs to', async () => {
    const struck = {
      type: 'roundEffect',
      roundType: 'surveyBoard',
      effect: { type: 'struck', team: 'RED', count: 1 },
    } as const
    const withMoments = (ids: number[]) => (
      <ShowMomentsContext value={ids.map((id) => ({ id, moment: struck }))}>
        {studio()}
      </ShowMomentsContext>
    )
    const { rerender } = render(withMoments([]))
    await godotIsReady()

    rerender(withMoments([1]))
    rerender(withMoments([1, 2]))

    expect(sent.filter(({ type }) => type === 'moment')).toHaveLength(2)
    expect(sent.findIndex(({ type }) => type === 'state')).toBeLessThan(
      sent.findIndex(({ type }) => type === 'moment'),
    )
  })

  it('shows the frame rate when the address asks for it', async () => {
    window.history.replaceState(null, '', '/?bildrate')
    render(studio())
    await godotIsReady()

    act(() =>
      tell('speed', { framesPerSecond: 58.7, longestMillis: 21, drawCalls: 160, triangles: 9 }),
    )

    expect(screen.getByTestId('frame-rate')).toHaveTextContent(
      '59 Bilder/s · längstes 21 ms · 160 Zeichenaufrufe',
    )
  })
})

describe('the state for Godot', () => {
  it('names the scene of every phase', () => {
    const inPhase = (phase: RoomView['phase']) => ({ ...room, phase })
    expect(sceneOf(inPhase('LOBBY'), 'game', false)).toBe('lobby')
    expect(sceneOf(inPhase('VOTE'), 'game', false)).toBe('vote')
    expect(sceneOf(inPhase('ROUND'), 'game', false)).toBe('studio')
    expect(sceneOf(inPhase('ROUND_BREAK'), 'game', false)).toBe('studio')
    expect(sceneOf(inPhase('ROUND_BREAK'), 'talk', false)).toBe('sofas')
    expect(sceneOf(inPhase('ROUND_BREAK'), 'game', true)).toBe('standings')
    expect(sceneOf(inPhase('RESULT'), 'game', false)).toBe('finale')
  })

  it('lights the player at turn, and lamps for the announced game', () => {
    expect(figuresIn(room)).toEqual({ spotlit: ['Ben'], finished: {}, notes: {} })
    const upcoming = { number: 1, count: 1, roundType: 'surveyBoard', hidden: false }
    const announced = {
      ...room,
      phase: 'ROUND_BREAK',
      match: { ...room.match!, round: null, upcoming },
    } as RoomView
    expect(figuresIn(announced).finished).toEqual({ Anna: false, Ben: true })
  })

  it('counts the free seats in the lobby alone', () => {
    expect(freeIn(room)).toEqual({})
    expect(freeIn({ ...room, phase: 'LOBBY' })).toEqual({ RED: 0, BLUE: 0 })
  })

  it('tells the places of wall and teams as parts of the canvas', () => {
    const stage = document.createElement('div')
    stage.innerHTML = '<div data-stage-part="wall"></div><div data-stage-part="RED"></div>'
    vi.spyOn(stage.children[0], 'getBoundingClientRect').mockReturnValue(
      new DOMRect(100, 50, 600, 200),
    )

    expect(layoutOf(stage, new DOMRect(0, 0, 1000, 500))).toEqual({
      width: 1000,
      height: 500,
      wall: [0.1, 0.1, 0.6, 0.4],
      teams: { RED: undefined, BLUE: undefined },
      host: undefined,
      spots: {},
    })
  })
})
