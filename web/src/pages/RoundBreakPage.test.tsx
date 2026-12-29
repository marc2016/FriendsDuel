import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import type { MatchView, RoomView } from '@/generated/messages'
import {
  ADMIN_CHOOSES,
  NOT_RATED,
  ANY_AVATAR,
  ignoredInterventions,
  ignoredSettingsControls,
  seenBy,
} from '@/test/rooms'
import { RoundBreakPage } from './RoundBreakPage'
import { inMenu } from '@/test/phoneMenu'

const roomInRoundBreak: RoomView = {
  type: 'roomView',
  code: 'K7PQM',
  phase: 'ROUND_BREAK',
  serverTime: 0,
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
  playlist: [
    { roundType: 'testRound', settings: { points: 10 }, multiplier: 1, hidden: false },
    { roundType: 'testRound', settings: { points: 40 }, multiplier: 1, hidden: false },
    { roundType: 'testRound', settings: { points: 10 }, multiplier: 1, hidden: false },
  ],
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
          self: false,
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
          self: true,
          connected: true,
          avatar: ANY_AVATAR,
        },
      ],
    },
  ],
  match: {
    scores: [
      { team: 'RED', name: 'Rot', points: 0 },
      { team: 'BLUE', name: 'Blau', points: 10 },
    ],
    round: {
      number: 1,
      count: 3,
      multiplier: 1,
      roundType: 'testRound',
      timeLimitStart: null,
      deadline: null,
      signalAt: null,
      atTurn: [],
      everyoneAtTurn: false,
      allowedActions: [],
      content: { firstBuzzer: 'Ben' },
    },
    winner: null,
    upcoming: {
      number: 2,
      count: 3,
      roundType: 'testRound',
      settings: { points: 40 },
      multiplier: 1,
      hidden: false,
    },
    accepted: [],
    pause: null,
    roundSkipped: false,
    rounds: [],
    corrections: [],
    wheel: [],
    lead: null,
  },
}

describe('RoundBreakPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('shows the score and which round of how many comes next with its round type', () => {
    renderRoundBreak()

    expect(screen.getByRole('region', { name: 'Punktestand' })).toHaveTextContent(
      /Rot\s*0.*Blau\s*10/,
    )
    const upcoming = screen.getByRole('region', { name: 'Als Nächstes' })
    expect(upcoming).toHaveTextContent('Runde 2 von 3')
    expect(upcoming).toHaveTextContent('Testrunde')
    expect(upcoming).toHaveTextContent('40 Punkte')
  })

  it('shows the standings after a game: both teams on platforms, the next game and the button to accept it', () => {
    renderRoundBreak({ standings: true })

    const platforms = screen.getAllByTestId('platform')
    expect(platforms.map((platform) => platform.style.getPropertyValue('--rise'))).toEqual([
      '0',
      '1',
    ])
    expect(screen.getByRole('region', { name: 'Als Nächstes' })).toHaveTextContent(
      /Runde 2 von 3.*Testrunde/,
    )
    expect(screen.queryByRole('list', { name: 'So geht’s' })).toBeNull()
    expect(screen.getByTestId('standings-host')).toHaveTextContent('Blau zieht davon!')
    expect(screen.getByRole('button', { name: 'Annehmen' })).toBeInTheDocument()
  })

  it('announces the first round before any round has been played', () => {
    renderRoundBreak({
      room: withMatch({
        round: null,
        upcoming: { ...roomInRoundBreak.match!.upcoming!, number: 1 },
      }),
    })

    expect(screen.getByRole('region', { name: 'Als Nächstes' })).toHaveTextContent('Runde 1 von 3')
  })

  it('shows the viewer the own team at its desk under the score', () => {
    renderRoundBreak()

    const podium = screen.getByRole('region', { name: 'Team Blau' })
    expect(podium).toHaveAttribute('data-size', 'desk')
    expect(within(podium).getByRole('img', { name: 'Ben' })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Team Rot' })).toBeNull()
    expect(
      screen.getByRole('region', { name: 'Punktestand' }).compareDocumentPosition(podium),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('stands on the studio stage together with the control bar of the room admin', () => {
    renderRoundBreak({ room: seenBy(roomInRoundBreak, 'Anna') })

    const stage = screen.getByTestId('stage')
    expect(within(stage).getByRole('main')).toBeInTheDocument()
    expect(
      within(stage).getByRole('region', { name: 'Bedienleiste Raum-Admin' }),
    ).toBeInTheDocument()
  })

  it('shows on a phone how many of the other team are ready, and on a large screen both teams', () => {
    const room = withMatch({ accepted: ['Anna'] })
    const { unmount } = renderRoundBreak({ room })

    expect(screen.getByText('1 von 1 fertig')).toBeInTheDocument()
    unmount()

    showOnALargeScreen()
    renderRoundBreak({ room })
    const lampOf = (team: string) =>
      within(screen.getByRole('region', { name: team })).getByTestId('done-lamp')
    expect(lampOf('Team Rot')).toHaveAttribute('data-done', 'true')
    expect(lampOf('Team Blau')).toHaveAttribute('data-done', 'false')
    expect(
      within(screen.getByTestId('footer-bar')).getByRole('button', { name: 'Annehmen' }),
    ).toBeInTheDocument()
    expect(screen.getByTestId('host-announcement')).toHaveTextContent('Testrunde')
  })

  it('announces how often the next round counts when it counts more than once', () => {
    renderRoundBreak({
      room: withMatch({ upcoming: { ...roomInRoundBreak.match!.upcoming!, multiplier: 3 } }),
    })

    expect(screen.getByRole('region', { name: 'Als Nächstes' })).toHaveTextContent('Zählt ×3')
  })

  it('lets the viewer accept the card of the next round', async () => {
    const user = userEvent.setup()
    const onAccept = vi.fn()
    renderRoundBreak({ onAccept })

    await user.click(screen.getByRole('button', { name: 'Annehmen' }))

    expect(onAccept).toHaveBeenCalledOnce()
  })

  it('shows who has accepted and offers a viewer who has accepted no second acceptance', () => {
    renderRoundBreak({ room: withMatch({ accepted: ['Anna', 'Ben'] }) })

    expect(
      within(screen.getByRole('list', { name: 'Zusagen' })).getAllByRole('listitem'),
    ).toHaveLength(2)
    expect(screen.queryByRole('button', { name: 'Annehmen' })).toBeNull()
  })

  it('lets the room admin start the next round without waiting for everyone', async () => {
    const user = userEvent.setup()
    const onStartNextRound = vi.fn()
    renderRoundBreak({ room: seenBy(roomInRoundBreak, 'Anna'), onStartNextRound })

    await user.click(screen.getByRole('button', { name: 'Nächste Runde starten' }))

    expect(onStartNextRound).toHaveBeenCalledOnce()
  })

  it('offers a player without the role room admin no way to start the next round', () => {
    renderRoundBreak()

    expect(screen.queryByRole('button', { name: 'Nächste Runde starten' })).toBeNull()
  })

  it('tells every player that the game is paused and takes no ready declaration meanwhile', () => {
    renderRoundBreak({
      room: seenBy(
        withMatch({
          pause: {
            since: 0,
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
        'Anna',
      ),
    })

    expect(screen.getByRole('status')).toHaveTextContent('Das Spiel ist angehalten.')
    expect(screen.queryByRole('button', { name: 'Annehmen' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Nächste Runde starten' })).toBeNull()
  })

  it('tells every player that the room admin skipped the round', () => {
    renderRoundBreak({ room: withMatch({ roundSkipped: true }) })

    expect(screen.getByText('Der Raum-Admin hat die Runde übersprungen.')).toBeInTheDocument()
  })

  it('shows the room admin the control bar for interventions', () => {
    renderRoundBreak({ room: seenBy(roomInRoundBreak, 'Anna') })

    expect(screen.getByRole('region', { name: 'Bedienleiste Raum-Admin' })).toBeInTheDocument()
  })

  it('shows a player without the role room admin why the server rejected an action', () => {
    renderRoundBreak({ problem: 'Das Spiel ist angehalten.' })

    expect(screen.getByRole('alert')).toHaveTextContent('Das Spiel ist angehalten.')
  })

  it('offers the room admin the settings menu', async () => {
    const user = userEvent.setup()
    renderRoundBreak({ room: seenBy(roomInRoundBreak, 'Anna') })

    await user.click(inMenu('Einstellungen'))

    expect(screen.getByRole('dialog', { name: 'Spielleitung' })).toBeInTheDocument()
  })

  it('offers a player without the role room admin no settings menu', () => {
    renderRoundBreak()

    expect(screen.queryByRole('button', { name: 'Admin-Menü' })).toBeNull()
  })

  it('shows a player without the role room admin no control bar', () => {
    renderRoundBreak()

    expect(screen.queryByRole('region', { name: 'Bedienleiste Raum-Admin' })).toBeNull()
  })
})

describe('RoundBreakPage announcement card', () => {
  it('shows Anna, who has not accepted yet, the same card and a button to accept', () => {
    renderRoundBreak({ room: seenBy(breakBeforeTheEstimationDuelAsRound2Of5, 'Anna') })

    const card = screen.getByRole('region', { name: 'Als Nächstes' })
    expect(card).toHaveTextContent('Runde 2 von 5')
    expect(within(card).getByRole('heading', { name: 'Schätzduell' })).toBeInTheDocument()
    expect(within(card).getByRole('figure', { name: 'Beispiel' })).toBeInTheDocument()
    expect(card).toHaveTextContent(ESTIMATION_DUEL.description)
    expect(
      within(within(card).getByRole('list', { name: 'So geht’s' })).getAllByRole('listitem'),
    ).toHaveLength(3)
    expect(card).toHaveTextContent('5 Fragen · alle Pakete · 30 s · 10 Punkte · Bonus 5')
    expect(screen.getByRole('button', { name: 'Annehmen' })).toBeInTheDocument()
  })

  it('shows Anna, who has accepted, the card without a button to accept and that the others are awaited', () => {
    renderRoundBreak({
      room: seenBy(
        {
          ...breakBeforeTheEstimationDuelAsRound2Of5,
          match: { ...breakBeforeTheEstimationDuelAsRound2Of5.match!, accepted: ['Anna'] },
        },
        'Anna',
      ),
    })

    expect(screen.getByRole('region', { name: 'Als Nächstes' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Annehmen' })).toBeNull()
    expect(screen.getByRole('status')).toHaveTextContent('Angenommen. Wir warten auf die anderen.')
  })

  it('shows Anna, Ben and Carla as ready and Dennis as pending on the card, and nowhere else', () => {
    renderRoundBreak({
      room: seenBy(
        {
          ...breakBeforeTheEstimationDuelAsRound2Of5,
          teams: [
            { id: 'RED', name: 'Rot', players: [player('Anna'), player('Ben')] },
            { id: 'BLUE', name: 'Blau', players: [player('Carla'), player('Dennis')] },
          ],
          match: {
            ...breakBeforeTheEstimationDuelAsRound2Of5.match!,
            accepted: ['Anna', 'Ben', 'Carla'],
          },
        },
        'Dennis',
      ),
    })

    const acceptances = within(screen.getByRole('region', { name: 'Als Nächstes' }))
      .getByRole('list', { name: 'Zusagen' })
      .querySelectorAll('li')
    expect([...acceptances].map((item) => item.textContent)).toEqual([
      'Anna bereit',
      'Ben bereit',
      'Carla bereit',
      'Dennis ausstehend',
    ])
    expect(screen.queryByText(/Angenommen:/)).toBeNull()
  })
})

function player(nickname: string) {
  return { bot: null, nickname, admin: false, self: false, connected: true, avatar: ANY_AVATAR }
}

const ESTIMATION_DUEL = {
  botsCanPlay: true,
  thinkingBotsCanPlay: false,
  id: 'estimationDuel',
  name: 'Schätzduell',
  defaultSettings: {},
  settingsChoices: null,
  offered: true,
  notOfferedReason: null,
  description: 'Gesucht ist eine Zahl, und alle schätzen gleichzeitig und geheim.',
  steps: [
    'Eine Frage mit einer Zahl als Antwort erscheint.',
    'Alle tippen gleichzeitig und geheim ihre Schätzung.',
    'Die nächste Schätzung holt die Punkte für ihr Team.',
  ],
  lineup: 'EVERYONE' as const,
  level: 'BEGINNER' as const,
  minutes: 5,
}

const FIVE_QUESTIONS_30_SECONDS = {
  questions: 5,
  pack: null,
  packName: null,
  secondsToEstimate: 30,
  points: 10,
  bullseyeBonus: 5,
}

const breakBeforeTheEstimationDuelAsRound2Of5: RoomView = {
  ...roomInRoundBreak,
  roundTypes: [...roomInRoundBreak.roundTypes, ESTIMATION_DUEL],
  match: {
    ...roomInRoundBreak.match!,
    upcoming: {
      number: 2,
      count: 5,
      roundType: 'estimationDuel',
      settings: FIVE_QUESTIONS_30_SECONDS,
      multiplier: 1,
      hidden: false,
    },
  },
}

function withMatch(changes: Partial<MatchView>): RoomView {
  return { ...roomInRoundBreak, match: { ...roomInRoundBreak.match!, ...changes } }
}

function showOnALargeScreen() {
  vi.stubGlobal('matchMedia', () => ({
    matches: true,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
}

function renderRoundBreak(props: Partial<ComponentProps<typeof RoundBreakPage>> = {}) {
  return render(
    <RoundBreakPage
      room={roomInRoundBreak}
      onAccept={vi.fn()}
      onStartNextRound={vi.fn()}
      interventions={ignoredInterventions()}
      settingsControls={ignoredSettingsControls()}
      {...props}
    />,
  )
}
