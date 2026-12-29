import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import type { MatchView, RoomView } from '@/generated/messages'
import { ADMIN_CHOOSES, NOT_RATED, ANY_AVATAR, ignoredInterventions } from '@/test/rooms'
import { AdminBar } from './AdminBar'
import { onLargeScreen } from '@/test/largeScreen'
import { inMenu } from '@/test/phoneMenu'

const roomInRound: RoomView = {
  type: 'roomView',
  code: 'K7PQM',
  phase: 'ROUND',
  serverTime: 1_000_000,
  maxPlayers: 12,
  watched: false,
  directors: [],
  look: 'pixel',
  order: 'FIXED' as const,
  preview: 'SHOWN' as const,
  advance: 'AUTOMATIC' as const,
  choice: ADMIN_CHOOSES,
  ratings: NOT_RATED,
  rating: null,
  vote: null,
  playlist: [{ roundType: 'testRound', settings: { points: 10 }, multiplier: 1, hidden: false }],
  roundTypes: [
    {
      botsCanPlay: false,
      thinkingBotsCanPlay: false,
      id: 'testRound',
      name: 'Testrunde',
      defaultSettings: { points: 10 },
      settingsChoices: null,
      offered: true,
      notOfferedReason: null,
      description: 'Eine Runde für die Tests, in der zuerst buzzern Punkte bringt.',
      steps: ['Erst dies.', 'Dann das.', 'Am Ende Punkte.'],
      lineup: 'EVERYONE' as const,
      level: 'BEGINNER' as const,
      minutes: 5,
    },
  ],
  teams: [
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
          avatar: ANY_AVATAR,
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
          avatar: ANY_AVATAR,
        },
      ],
    },
  ],
  match: {
    scores: [
      { team: 'RED', name: 'Rot', points: 120 },
      { team: 'BLUE', name: 'Blau', points: 0 },
    ],
    round: {
      number: 1,
      count: 1,
      multiplier: 1,
      roundType: 'testRound',
      timeLimitStart: 995_000,
      deadline: 1_015_000,
      signalAt: null,
      atTurn: ['Anna', 'Ben'],
      everyoneAtTurn: true,
      allowedActions: ['BUZZ'],
      content: { firstBuzzer: null },
    },
    winner: null,
    upcoming: null,
    accepted: [],
    pause: null,
    roundSkipped: false,
    rounds: [],
    corrections: [],
    wheel: [],
    lead: null,
  },
}

describe('AdminBar', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('lets the room admin pause the evening', async () => {
    const user = userEvent.setup()
    const onPause = vi.fn()
    renderAdminBar({ onPause })

    await user.click(inMenu('Anhalten'))

    expect(onPause).toHaveBeenCalledOnce()
  })

  it('lets the room admin resume a paused evening instead of pausing it again', async () => {
    const user = userEvent.setup()
    const onResume = vi.fn()
    renderAdminBar(
      { onResume },
      withMatch({
        pause: {
          since: 1_000_000,
          missingTeams: [],
          forMissingTeam: false,
          intro: false,
          reading: false,
          standings: false,
          introEndsAt: null,
          greetingStartsAt: null,
          greetings: [],
          endsAt: null,
        },
      }),
    )

    await user.click(screen.getByRole('button', { name: 'Fortsetzen' }))

    expect(onResume).toHaveBeenCalledOnce()
    expect(screen.queryByRole('button', { name: 'Anhalten' })).toBeNull()
  })

  it('leaves moving the show on after a question to the "Weiter" next to the result', () => {
    renderAdminBar(
      {},
      withMatch({
        pause: {
          since: 1_000_000,
          missingTeams: [],
          forMissingTeam: false,
          intro: false,
          reading: false,
          standings: true,
          introEndsAt: null,
          greetingStartsAt: null,
          greetings: [],
          endsAt: null,
        },
      }),
    )

    expect(screen.queryByRole('button', { name: 'Fortsetzen' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Anhalten' })).toBeNull()
    expect(inMenu('Runde überspringen')).toBeInTheDocument()
  })

  it('lets the room admin pause while a question is read, which ends by itself', () => {
    renderAdminBar(
      {},
      withMatch({
        pause: {
          since: 1_000_000,
          missingTeams: [],
          forMissingTeam: false,
          intro: false,
          reading: true,
          standings: false,
          introEndsAt: null,
          greetingStartsAt: null,
          greetings: [],
          endsAt: 1_004_000,
        },
      }),
    )

    expect(screen.queryByRole('button', { name: 'Fortsetzen' })).toBeNull()
    expect(inMenu('Anhalten')).toBeInTheDocument()
  })

  it('lets the room admin skip the running round', async () => {
    const user = userEvent.setup()
    const onSkipRound = vi.fn()
    renderAdminBar({ onSkipRound })

    await user.click(inMenu('Runde überspringen'))

    expect(onSkipRound).toHaveBeenCalledOnce()
  })

  it('offers no round to skip in the round break', () => {
    renderAdminBar({}, { ...roomInRound, phase: 'ROUND_BREAK' })

    expect(screen.queryByRole('button', { name: 'Runde überspringen' })).toBeNull()
  })

  it('shows a phone nothing but the menu, and there only pausing and skipping the round', () => {
    renderAdminBar()

    const buttons = () =>
      screen
        .getAllByRole('button')
        .map((button) => button.getAttribute('aria-label') ?? button.textContent)
    expect(buttons()).toEqual(['Admin-Menü'])
    inMenu('Anhalten')
    expect(buttons()).toEqual(['Menü schließen', 'Anhalten', 'Runde überspringen'])
  })

  it('closes the menu once one of its buttons is pressed', async () => {
    const user = userEvent.setup()
    renderAdminBar()

    await user.click(inMenu('Runde überspringen'))

    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('offers a large screen nothing but pausing and skipping the round', () => {
    onLargeScreen()
    renderAdminBar()

    expect(
      screen
        .getAllByRole('button')
        .map((button) => button.getAttribute('aria-label') ?? button.textContent),
    ).toEqual(['Anhalten', 'Runde überspringen'])
    expect(screen.queryByRole('spinbutton')).toBeNull()
  })

  it('shows why the server rejected an intervention', () => {
    renderAdminBar({}, roomInRound, 'Der Punktestand muss zwischen 0 und 99 999 liegen.')

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Der Punktestand muss zwischen 0 und 99 999 liegen.',
    )
  })
})

function withMatch(changes: Partial<MatchView>): RoomView {
  return { ...roomInRound, match: { ...roomInRound.match!, ...changes } }
}

function renderAdminBar(
  controls: Partial<ComponentProps<typeof AdminBar>['controls']> = {},
  room: RoomView = roomInRound,
  problem?: string,
) {
  render(
    <AdminBar
      room={room}
      problem={problem}
      controls={{ ...ignoredInterventions(), ...controls }}
    />,
  )
}
