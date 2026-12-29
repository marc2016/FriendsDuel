import { act, render, screen, within } from '@testing-library/react'
import { BreakScene } from '@/components/stage/BreakScene'
import type { PauseView, RoomView } from '@/generated/messages'
import { GreetingScene } from '@/looks/host/GreetingScene'
import { hostWalkTo } from '@/looks/host/greetingTimeline'
import { StudioBackdrop } from '@/looks/studioRoom/StudioBackdrop'
import { ANY_AVATAR } from '@/test/rooms'
import { numberedLine } from './breakSentences'
import { SENTENCE_MILLIS } from './breakTimeline'
import type { SofaPlaces } from './sofaPlaces'
import type { SofaPlan } from './sofaPlan'
import { WayToTheDesks } from './WayToTheDesks'

type Backdrop = { scene: string; props?: SofaPlan }

const godot = vi.hoisted(() => ({
  backdrops: [] as unknown[],
  tell: undefined as ((places: unknown) => void) | undefined,
}))

vi.mock('@/looks/stage3d/stage3dContext', async (original) => ({
  ...(await original<object>()),
  useStage3dScene: () => true,
}))
vi.mock('@/looks/stage3d/Stage3dBackdrop', () => ({
  Stage3dBackdrop: (backdrop: Backdrop) => {
    godot.backdrops.push(backdrop)
    return <div data-testid="godot" data-scene={backdrop.scene} />
  },
}))
vi.mock('@/looks/stage3d/engine', async (original) => ({
  ...(await original<object>()),
  onStage3d: (_: string, handler: (places: unknown) => void) => {
    godot.tell = handler
    return () => {}
  },
}))

const player = (nickname: string) => ({
  bot: null,
  nickname,
  admin: false,
  self: false,
  connected: true,
  avatar: ANY_AVATAR,
})
const room = {
  phase: 'ROUND_BREAK',
  teams: [
    { id: 'RED', name: 'Rot', players: [player('Anna')] },
    { id: 'BLUE', name: 'Blau', players: [player('Ben')] },
  ],
  roundTypes: [],
  match: {
    scores: [
      { team: 'RED', name: 'Rot', points: 50 },
      { team: 'BLUE', name: 'Blau', points: 40 },
    ],
    round: null,
    upcoming: null,
    pause: null,
  },
} as unknown as RoomView
const pause = { since: 6_000_000, missingTeams: [], endsAt: null } as unknown as PauseView
const PLACES: SofaPlaces = {
  names: { Anna: [0.25, 0.7], Ben: [0.75, 0.7] },
  host: [0.5, 0.4],
}

const lastPlan = () => (godot.backdrops.at(-1) as Backdrop).props!
const tell = (places: SofaPlaces) => act(() => godot.tell!(places))

describe('the sofa corner in 3D', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: !query.includes('reduced-motion'),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }))
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    godot.backdrops.length = 0
  })

  const breakAt = (number: number) => {
    vi.setSystemTime(pause.since + number * SENTENCE_MILLIS + 100)
    render(<BreakScene room={room} pause={pause} serverClockOffset={0} />)
  }

  it('puts the names of the page below the guests that Godot shows', () => {
    breakAt(1)
    expect(screen.queryByTestId('break-canvas')).not.toBeInTheDocument()

    tell(PLACES)

    const names = within(screen.getByRole('list', { name: 'Auf den Sofas' }))
    expect(names.getByText('Anna')).toHaveStyle({ left: '25%', top: '70%' })
    expect(names.getByText('Ben')).toHaveStyle({ left: '75%', top: '70%' })
  })

  it('sends the camera and the host to the guest of the interview', () => {
    const { to } = numberedLine(room, pause, 2)
    breakAt(2)
    tell(PLACES)

    expect(lastPlan().shot.to).toEqual({ name: 'guest', guest: to })
    expect(lastPlan().host.to).toBe(to)
    expect(screen.getByTestId('name-band')).toHaveTextContent(to!)
    expect(screen.queryByRole('list', { name: 'Auf den Sofas' })).not.toBeInTheDocument()
  })

  it('gives Godot a new plan only when something new begins', () => {
    breakAt(1)
    const plan = lastPlan()
    act(() => vi.advanceTimersByTime(5_000))
    expect(lastPlan()).toBe(plan)
  })

  it('lets the host of the greeting walk on to the next guest', () => {
    const greetings = [
      { nickname: 'Anna', sentence: 4 },
      { nickname: 'Ben', sentence: 5 },
    ]
    const intro = { ...pause, greetings, greetingStartsAt: 10_000 } as PauseView
    expect(hostWalkTo(greetings[0], intro)).toMatchObject({ from: 'Anna', to: 'Anna' })
    const host = hostWalkTo(greetings[1], intro)
    render(
      <GreetingScene
        greeting={greetings[1]}
        teams={room.teams}
        for3d={{ room, serverClockOffset: 0, host }}
        waving
      />,
    )

    expect(lastPlan().host).toEqual({ from: 'Anna', to: 'Ben', startedAt: 14_000, millis: 800 })
    expect(lastPlan().waving).toBe('Ben')
  })

  it('leads everyone to the desks and then goes away', () => {
    const arrive = vi.fn()
    render(<WayToTheDesks room={room} lastGuest="Ben" serverClockOffset={0} onArrival={arrive} />)
    expect(lastPlan().way.map(({ share }) => share)).toEqual([1, 0])
    act(() => vi.advanceTimersByTime(3_000))
    expect(arrive).toHaveBeenCalledOnce()
  })

  it('has the one canvas for itself while it lies over a page', () => {
    vi.setSystemTime(pause.since)
    const page = (covered: boolean) => (
      <>
        <StudioBackdrop room={room} />
        {covered && <BreakScene room={room} pause={pause} serverClockOffset={0} />}
      </>
    )
    const { rerender } = render(page(false))
    expect(screen.getAllByTestId('godot')).toHaveLength(1)
    rerender(page(true))
    expect(screen.getAllByTestId('godot')).toHaveLength(1)
    expect(within(screen.getByTestId('break-scene')).getByTestId('godot')).toBeInTheDocument()
    rerender(page(false))
    expect(screen.getAllByTestId('godot')).toHaveLength(1)
  })
})
