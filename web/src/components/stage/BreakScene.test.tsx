import { act, render, screen, within } from '@testing-library/react'
import type { PauseView, RoomView } from '@/generated/messages'
import { numberedLine } from '@/looks/studioBreak/breakSentences'
import { SENTENCE_MILLIS, WAY_BACK_MILLIS } from '@/looks/studioBreak/breakTimeline'
import { CLOSE_UP_MILLIS } from '@/looks/studioBreak/interview'
import { ANY_AVATAR } from '@/test/rooms'
import { BreakScene } from './BreakScene'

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
const asked = numberedLine(room, pause, 2)

function wideScreen(wide: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: wide && !query.includes('reduced-motion'),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }))
}

describe('the break in the talk show corner', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    wideScreen(true)
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  const showAt = (number: number, changes: Partial<PauseView> = {}) => {
    vi.setSystemTime(pause.since + number * SENTENCE_MILLIS + 100)
    return render(<BreakScene room={room} pause={{ ...pause, ...changes }} serverClockOffset={0} />)
  }
  const scene = () => screen.getByTestId('break-scene')

  it('shows both sofas with all names while the host talks to everyone', () => {
    showAt(1)
    expect(scene()).not.toHaveAttribute('data-close-up')
    expect(within(scene()).getByRole('list', { name: 'Auf den Sofas' })).toBeInTheDocument()
    expect(screen.queryByTestId('name-band')).not.toBeInTheDocument()
  })

  it('goes close to the guest of the interview, names them, and shows everyone again', () => {
    showAt(2)
    expect(scene()).toHaveAttribute('data-close-up', asked.to)
    expect(screen.getByTestId('name-band')).toHaveTextContent(`Im Interview${asked.to}`)
    expect(screen.getByTestId('break-sentence')).toHaveTextContent(asked.says)
    expect(screen.queryByRole('list', { name: 'Auf den Sofas' })).not.toBeInTheDocument()

    act(() => vi.advanceTimersByTime(CLOSE_UP_MILLIS))

    expect(scene()).not.toHaveAttribute('data-close-up')
    expect(screen.getByRole('list', { name: 'Auf den Sofas' })).toBeInTheDocument()
    expect(screen.getByTestId('break-sentence')).toHaveTextContent(asked.says)
  })

  it('leaves the close-up when the evening goes on', () => {
    showAt(2, { endsAt: pause.since + 2 * SENTENCE_MILLIS + WAY_BACK_MILLIS })
    expect(scene()).not.toHaveAttribute('data-close-up')
  })

  it('lights the name on the sofa instead of the band on a phone', () => {
    wideScreen(false)
    showAt(2)
    expect(scene()).toHaveAttribute('data-close-up', asked.to)
    expect(screen.queryByTestId('name-band')).not.toBeInTheDocument()
    expect(screen.getByText(asked.to!)).toHaveAttribute('data-highlighted', 'true')
  })
})
