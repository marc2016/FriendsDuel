import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { randomAvatar } from '@/avatar/randomAvatar'
import type { ComponentProps } from 'react'
import type { PauseView, RoomView, TeamView } from '@/generated/messages'
import { LookContext } from '@/looks/lookContext'
import { WAY_BACK_MILLIS } from '@/looks/studioBreak/breakTimeline'
import { RedCarpetIntro } from './RedCarpetIntro'

// Godot needs a real browser; here only what the page hands over counts.
const stage3d = vi.hoisted(() => ({ draws: false, backdrop: vi.fn() }))
vi.mock('@/looks/stage3d/stage3dContext', () => ({
  useStage3dScene: (scene: string) => stage3d.draws && scene === 'arrival',
}))
vi.mock('@/looks/stage3d/Stage3dBackdrop', () => ({
  Stage3dBackdrop: (props: object) => {
    stage3d.backdrop(props)
    return <div data-testid="arrival-3d" />
  },
}))

const START = 1_000_000

function Intro({
  pause,
  teams,
  advance = 'AUTOMATIC',
  phase = 'ROUND_BREAK',
  ...rest
}: Omit<ComponentProps<typeof RedCarpetIntro>, 'room'> & {
  pause: PauseView | null
  teams: TeamView[]
  advance?: RoomView['advance']
  phase?: RoomView['phase']
}) {
  const room = { phase, teams, advance, match: { pause } } as unknown as RoomView
  return <RedCarpetIntro room={room} {...rest} />
}

const teams: TeamView[] = [
  {
    id: 'RED',
    name: 'Rot',
    players: [
      {
        bot: null,
        nickname: 'Anna',
        admin: true,
        self: true,
        connected: true,
        avatar: randomAvatar(() => 0),
      },
    ],
  },
  {
    id: 'BLUE',
    name: 'Blau',
    players: [
      {
        bot: null,
        nickname: 'Ben',
        admin: false,
        self: false,
        connected: true,
        avatar: randomAvatar(() => 0.5),
      },
    ],
  },
]

const introPause: PauseView = {
  since: START,
  missingTeams: [],
  forMissingTeam: false,
  intro: true,
  reading: false,
  standings: false,
  introEndsAt: START + 13_500,
  greetingStartsAt: null,
  greetings: [],
  endsAt: null,
}

function at(millis: number) {
  vi.setSystemTime(START + millis)
}

describe('the red carpet intro', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows nothing outside the intro pause', () => {
    render(
      <Intro
        pause={{ ...introPause, intro: false, introEndsAt: null }}
        teams={teams}
        serverClockOffset={0}
      />,
    )

    expect(screen.queryByTestId('red-carpet-intro')).not.toBeInTheDocument()
  })

  describe('drawn by Godot', () => {
    beforeEach(() => {
      stage3d.draws = true
      stage3d.backdrop.mockClear()
    })
    afterEach(() => {
      stage3d.draws = false
    })

    it('hands over the start and the guests, and writes who arrives over the picture', () => {
      at(3_000 + 4_000 + 1_000)
      render(<Intro pause={introPause} teams={teams} serverClockOffset={0} />)

      expect(screen.getByTestId('arrival-3d')).toBeInTheDocument()
      expect(screen.queryByTestId('red-carpet-scene')).not.toBeInTheDocument()
      expect(screen.getByTestId('lower-third')).toHaveTextContent('Ben')
      expect(screen.getByRole('status')).toHaveTextContent('Ben aus Team Blau')
      const { props } = stage3d.backdrop.mock.lastCall![0]
      expect(props.since).toBe(START)
      expect(props.arrivals.map(({ nickname }: { nickname: string }) => nickname)).toEqual([
        'Anna',
        'Ben',
      ])
    })

    it('hands over the same object while the time goes on, so that Godot hears nothing new', () => {
      at(1_000)
      render(<Intro pause={introPause} teams={teams} serverClockOffset={0} />)
      act(() => vi.advanceTimersByTime(400))

      const handed = stage3d.backdrop.mock.calls.map(([{ props }]) => props)
      expect(handed.length).toBeGreaterThan(1)
      expect(new Set(handed).size).toBe(1)
    })

    it('can be skipped as in every look', () => {
      at(1_000)
      const onSkip = vi.fn()
      render(<Intro pause={introPause} teams={teams} serverClockOffset={0} onSkip={onSkip} />)
      fireEvent.click(screen.getByRole('button', { name: 'Intro überspringen' }))

      expect(onSkip).toHaveBeenCalledOnce()
    })
  })

  it('opens with the title of the evening', () => {
    at(1_000)
    render(<Intro pause={introPause} teams={teams} serverClockOffset={0} />)

    expect(screen.getByTestId('red-carpet-intro')).toHaveAttribute('data-part', 'opening')
    expect(screen.getByTestId('intro-title')).toHaveTextContent('DER ABEND BEGINNT')
    expect(screen.getByTestId('building-crest')).toBeInTheDocument()
  })

  it('lets the second player arrive by limousine with a name tag while cameras flash', () => {
    at(3_000 + 4_000 + 2_000)
    render(<Intro pause={introPause} teams={teams} serverClockOffset={0} />)

    expect(screen.getByTestId('arriving-star')).toHaveAttribute('data-nickname', 'Ben')
    expect(screen.getByTestId('name-tag')).toHaveTextContent('BEN')
    expect(screen.getByTestId('lower-third')).toHaveTextContent('TEAM BLAU')
    expect(screen.getByTestId('limousine')).toBeInTheDocument()
    expect(screen.getByTestId('camera-flash')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(
      'Ben aus Team Blau kommt über den roten Teppich.',
    )
  })

  it('follows the clock of the server', () => {
    at(0)
    render(<Intro pause={introPause} teams={teams} serverClockOffset={3_500} />)

    expect(screen.getByTestId('red-carpet-intro')).toHaveAttribute('data-part', 'arrival')
  })

  it('closes with the stage free once everyone is inside', () => {
    at(3_000 + 2 * 4_000 + 500)
    render(<Intro pause={introPause} teams={teams} serverClockOffset={0} />)

    expect(screen.getByTestId('intro-title')).toHaveTextContent('BÜHNE FREI!')
  })

  it('draws the red carpet in pixels with crisp edges in Pixel', () => {
    at(3_000 + 2_000)
    render(<Intro pause={introPause} teams={teams} serverClockOffset={0} />)

    const scene = screen.getByTestId('red-carpet-scene')
    expect(scene).toHaveAttribute('shape-rendering', 'crispEdges')
    expect(scene).not.toHaveAttribute('data-scene', 'soft')
    expect(within(scene).getByTestId('arriving-star').querySelector('[data-soft]')).toBeNull()
  })

  it('draws the limousine, the red carpet, the palace and the arriving guest soft and round in Trickfilm, on the same time line', () => {
    at(3_000 + 1_300)
    render(
      <LookContext value="animated">
        <Intro pause={introPause} teams={teams} serverClockOffset={0} />
      </LookContext>,
    )

    const intro = screen.getByTestId('red-carpet-intro')
    expect(intro).toHaveAttribute('data-part', 'arrival')
    const scene = within(intro).getByTestId('red-carpet-scene')
    expect(scene).toHaveAttribute('data-scene', 'soft')
    expect(scene).toHaveAttribute('shape-rendering', 'geometricPrecision')
    expect(within(scene).getByTestId('limousine')).toBeInTheDocument()
    expect(within(scene).getAllByTestId('photographer')).toHaveLength(4)
    expect(scene.querySelector('[data-crest="soft"]')).not.toBeNull()
    const star = within(scene).getByTestId('arriving-star')
    expect(star).toHaveAttribute('data-nickname', 'Anna')
    expect(star.querySelector('[data-soft="body"]')).not.toBeNull()
    expect(within(scene).getByTestId('name-tag')).toHaveTextContent('Anna')
    expect(within(scene).getByTestId('lower-third')).toHaveTextContent('Team Rot')
  })

  it('closes Trickfilm with the stage free as well', () => {
    at(3_000 + 2 * 4_000 + 500)
    render(
      <LookContext value="animated">
        <Intro pause={introPause} teams={teams} serverClockOffset={0} />
      </LookContext>,
    )

    expect(screen.getByTestId('intro-title')).toHaveTextContent('BÜHNE FREI!')
  })

  it('lets the room admin skip it', () => {
    at(500)
    const skip = vi.fn()
    render(<Intro pause={introPause} teams={teams} serverClockOffset={0} onSkip={skip} />)

    fireEvent.click(screen.getByRole('button', { name: 'Intro überspringen' }))

    expect(skip).toHaveBeenCalled()
  })

  it('offers no skipping to the others', () => {
    at(500)
    render(<Intro pause={introPause} teams={teams} serverClockOffset={0} />)

    expect(screen.queryByRole('button', { name: 'Intro überspringen' })).not.toBeInTheDocument()
  })
})

const GREETING_START = START + 20_000

const guest = (nickname: string, self = false) => ({
  bot: null,
  nickname,
  admin: false,
  self,
  connected: true,
  avatar: randomAvatar(() => 0),
})

const teamsOfAnnaBenAndCarla: TeamView[] = [
  { id: 'RED', name: 'Rot', players: [guest('Anna'), guest('Ben')] },
  { id: 'BLUE', name: 'Blau', players: [guest('Carla')] },
]

const greetingPause: PauseView = {
  ...introPause,
  introEndsAt: GREETING_START + 3 * 4_000,
  greetingStartsAt: GREETING_START,
  greetings: [
    { nickname: 'Anna', sentence: 4 },
    { nickname: 'Ben', sentence: 0 },
    { nickname: 'Carla', sentence: 9 },
  ],
}

describe('the greeting after the red carpet', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('lets the show host greet Anna, Ben and Carla one after the other once the red carpet is over', () => {
    at(20_000 - 1)
    render(<Intro pause={greetingPause} teams={teamsOfAnnaBenAndCarla} serverClockOffset={0} />)
    expect(screen.getByTestId('red-carpet-scene')).toBeInTheDocument()
    expect(screen.queryByTestId('greeting-scene')).not.toBeInTheDocument()

    const greeted = [
      ['Anna', 'Da ist ja Anna! Team Rot freut sich auf dich.', 'Team Rot'],
      ['Ben', 'Applaus für Ben aus Team Rot! Schön, dass du da bist.', 'Team Rot'],
      ['Carla', 'Und hier ist Carla, frisch gestylt für Team Blau!', 'Team Blau'],
    ]
    greeted.forEach(([nickname, sentence, team], place) => {
      act(() => vi.advanceTimersByTime(place === 0 ? 40 : 4_000))

      expect(screen.queryByTestId('red-carpet-scene')).not.toBeInTheDocument()
      expect(screen.getByTestId('speech-bubble')).toHaveTextContent(sentence)
      expect(screen.getByRole('img', { name: nickname })).toBeInTheDocument()
      const nameBand = screen.getByTestId('name-band')
      expect(within(nameBand).getByText(nickname)).toBeInTheDocument()
      expect(within(nameBand).getByText(team)).toBeInTheDocument()
    })
  })

  it('shows a device that loads the page again during the greeting of the second guest the same guest as the TV', () => {
    at(20_000 + 4_000 + 1_500 - 60_000)
    render(
      <Intro pause={greetingPause} teams={teamsOfAnnaBenAndCarla} serverClockOffset={60_000} />,
    )

    expect(screen.getByTestId('speech-bubble')).toHaveTextContent(
      'Applaus für Ben aus Team Rot! Schön, dass du da bist.',
    )
    expect(within(screen.getByTestId('name-band')).getByText('Ben')).toBeInTheDocument()
  })

  it('keeps the last guest on the stage without controls until the server ends the pause', () => {
    at(20_000 + 3 * 4_000 + 200)
    render(
      <Intro
        pause={greetingPause}
        teams={teamsOfAnnaBenAndCarla}
        serverClockOffset={0}
        viewerNickname="Carla"
        onWave={vi.fn()}
      />,
    )

    expect(screen.getByTestId('greeting-scene')).toHaveTextContent('Carla')
    expect(screen.queryByRole('button', { name: 'Winken' })).not.toBeInTheDocument()
    expect(screen.queryByTestId('red-carpet-intro')).not.toBeInTheDocument()
  })

  it('lets the last guest wait for the room admin to press "Weiter" when the room admin moves the show on', () => {
    at(20_000 + 3 * 4_000 + 200)
    const moveOn = vi.fn()
    render(
      <Intro
        pause={greetingPause}
        teams={teamsOfAnnaBenAndCarla.map((team, index) =>
          index === 0
            ? { ...team, players: [{ ...team.players[0], admin: true }, team.players[1]] }
            : team,
        )}
        serverClockOffset={0}
        advance="MANUAL"
        onSkip={moveOn}
      />,
    )

    expect(screen.getByRole('status')).toHaveTextContent(
      "Gleich geht's weiter: Anna (Raum-Admin) drückt „Weiter“.",
    )
    // The notice takes the place of the name band, away from the speech bubble of the host.
    expect(screen.getByRole('region', { name: 'Begrüßung der Gäste' })).toHaveAttribute(
      'data-waiting',
      'true',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Weiter' }))
    expect(moveOn).toHaveBeenCalled()
  })

  it('shows no waiting while a guest is still greeted', () => {
    at(20_000 + 4_000 + 500)
    render(
      <Intro
        pause={greetingPause}
        teams={teamsOfAnnaBenAndCarla}
        serverClockOffset={0}
        advance="MANUAL"
      />,
    )

    expect(screen.queryByText(/Gleich geht's weiter/)).not.toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Begrüßung der Gäste' })).not.toHaveAttribute(
      'data-waiting',
    )
  })

  it('lets the room admin skip the greeting at the second of three guests', () => {
    at(20_000 + 4_000 + 500)
    const skip = vi.fn()
    render(
      <Intro
        pause={greetingPause}
        teams={teamsOfAnnaBenAndCarla}
        serverClockOffset={0}
        onSkip={skip}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Fortsetzen' }))

    expect(skip).toHaveBeenCalled()
  })

  it('lets the greeted player wave from their phone, while the TV shows no controls', () => {
    at(20_000 + 500)
    const wave = vi.fn()
    const { unmount } = render(
      <Intro
        pause={greetingPause}
        teams={teamsOfAnnaBenAndCarla}
        serverClockOffset={0}
        viewerNickname="Anna"
        onWave={wave}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Winken' }))
    expect(wave).toHaveBeenCalledOnce()
    unmount()

    render(<Intro pause={greetingPause} teams={teamsOfAnnaBenAndCarla} serverClockOffset={0} />)

    expect(screen.queryByText('Du bist dran')).not.toBeInTheDocument()
    expect(screen.queryByText(/Gerade begrüßt/)).not.toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it.each([
    ['the TV', undefined],
    ['the phone of another player', 'Ben'],
  ])('lets the greeted figure wave for a second and a half on %s', (_, viewerNickname) => {
    at(20_000 + 500)
    render(
      <Intro
        pause={greetingPause}
        teams={teamsOfAnnaBenAndCarla}
        serverClockOffset={0}
        viewerNickname={viewerNickname}
        wave={{ type: 'waved', nickname: 'Anna', at: GREETING_START + 500 }}
      />,
    )
    act(() => vi.advanceTimersByTime(40))
    expect(screen.getByRole('img', { name: 'Anna' })).toHaveAttribute('data-mood', 'happy')

    act(() => vi.advanceTimersByTime(1_500))

    expect(screen.getByRole('img', { name: 'Anna' })).toHaveAttribute('data-mood', 'idle')
  })

  it('takes the button to wave away from Anna once her greeting is over', () => {
    at(20_000 + 4_000)
    render(
      <Intro
        pause={greetingPause}
        teams={teamsOfAnnaBenAndCarla}
        serverClockOffset={0}
        viewerNickname="Anna"
        onWave={vi.fn()}
      />,
    )

    expect(screen.getByText('Gerade begrüßt: Ben')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Winken' })).not.toBeInTheDocument()
  })

  it('offers no skipping of the greeting to the others', () => {
    at(20_000 + 500)
    render(
      <Intro
        pause={greetingPause}
        teams={teamsOfAnnaBenAndCarla}
        serverClockOffset={0}
        viewerNickname="Ben"
      />,
    )

    expect(screen.queryByRole('button', { name: 'Fortsetzen' })).not.toBeInTheDocument()
  })

  it('greets only the guests the server lists and does not wait for a disconnected one', () => {
    at(20_000 + 4_000)
    const benDisconnected: TeamView[] = [
      { id: 'RED', name: 'Rot', players: [guest('Anna'), { ...guest('Ben'), connected: false }] },
      teamsOfAnnaBenAndCarla[1],
    ]
    render(
      <Intro
        pause={{
          ...greetingPause,
          introEndsAt: GREETING_START + 2 * 4_000,
          greetings: [
            { nickname: 'Anna', sentence: 4 },
            { nickname: 'Carla', sentence: 9 },
          ],
        }}
        teams={benDisconnected}
        serverClockOffset={0}
      />,
    )

    expect(within(screen.getByTestId('name-band')).getByText('Carla')).toBeInTheDocument()
  })

  describe('the way to the desks', () => {
    const intro = (changes: Partial<ComponentProps<typeof Intro>> = {}) => (
      <Intro
        pause={greetingPause}
        teams={teamsOfAnnaBenAndCarla}
        serverClockOffset={0}
        {...changes}
      />
    )

    it('leads everyone from the sofas to the desks once the greeting is over', () => {
      at(20_000 + 12_000)
      const { rerender } = render(intro())
      expect(screen.queryByTestId('way-to-the-desks')).not.toBeInTheDocument()

      rerender(intro({ pause: null }))

      expect(screen.queryByTestId('greeting-scene')).not.toBeInTheDocument()
      expect(screen.getByTestId('way-to-the-desks')).toHaveTextContent('Auf geht’s an die Pulte!')
      act(() => vi.advanceTimersByTime(WAY_BACK_MILLIS))
      expect(screen.queryByTestId('way-to-the-desks')).not.toBeInTheDocument()
    })

    it('is left out when the room admin skips the red carpet', () => {
      at(5_000)
      const { rerender } = render(intro())
      rerender(intro({ pause: null }))
      expect(screen.queryByTestId('way-to-the-desks')).not.toBeInTheDocument()
    })

    it('is over at once when the first round begins or the evening is paused', () => {
      at(20_000 + 12_000)
      const { rerender } = render(intro())
      rerender(intro({ pause: null }))
      rerender(intro({ pause: null, phase: 'ROUND' }))
      expect(screen.queryByTestId('way-to-the-desks')).not.toBeInTheDocument()

      rerender(intro({ pause: { ...greetingPause, intro: false } }))
      expect(screen.queryByTestId('way-to-the-desks')).not.toBeInTheDocument()
    })

    it('does not show for those who come later or see no movement', () => {
      at(20_000 + 12_000)
      const { unmount } = render(intro({ pause: null }))
      expect(screen.queryByTestId('way-to-the-desks')).not.toBeInTheDocument()
      unmount()

      vi.stubGlobal('matchMedia', () => ({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }))
      const calm = render(intro())
      calm.rerender(intro({ pause: null }))
      expect(screen.queryByTestId('way-to-the-desks')).not.toBeInTheDocument()
      vi.unstubAllGlobals()
    })
  })
})
