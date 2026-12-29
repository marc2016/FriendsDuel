import { ADMIN_CHOOSES, NOT_RATED } from '@/test/rooms'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type {
  AccountSummaryView,
  ProfileView,
  RoomOverview,
  RoomSummaryView,
  RoomView,
  ServerMessageUnion,
} from '@/generated/messages'
import { readOwnLookAnew } from '@/looks/ownLook'
import { App } from './App'
import { FakeWebSocket } from './test/FakeWebSocket'
import { buildFigure, openFigureDialog } from './test/figureDialog'
import { ANY_AVATAR, seenBy } from './test/rooms'
import { inMenu } from '@/test/phoneMenu'

const SESSION_KEY_STORAGE_NAME = 'friendsduel.sessionKey'
const SIGN_IN_KEY_STORAGE_NAME = 'friendsduel.signInKey'
const RECONNECT_DELAY_MILLIS = 1000

const LOBBY_OF_ANNA_AND_BEN: RoomView = {
  type: 'roomView',
  code: 'K7PQM',
  phase: 'LOBBY',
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
  match: null,
  playlist: [],
  roundTypes: [],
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
}

const LOBBY_OF_ANNA_AND_BEN_SEEN_BY_ANNA: RoomView = {
  ...LOBBY_OF_ANNA_AND_BEN,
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
}

const LOBBY_AFTER_CLEO_JOINED: RoomView = {
  ...LOBBY_OF_ANNA_AND_BEN,
  teams: [
    {
      ...LOBBY_OF_ANNA_AND_BEN.teams[0],
      players: [
        ...LOBBY_OF_ANNA_AND_BEN.teams[0].players,
        {
          bot: null,
          nickname: 'Cleo',
          admin: false,
          self: false,
          connected: true,
          avatar: ANY_AVATAR,
        },
      ],
    },
    LOBBY_OF_ANNA_AND_BEN.teams[1],
  ],
}

const SERVER_TIME = Date.parse('2026-11-28T20:00:00Z')

const ROOM_K7PQM: RoomSummaryView = {
  code: 'K7PQM',
  phase: 'LOBBY',
  players: 2,
  connectedPlayers: 2,
  openedAt: SERVER_TIME,
  lastActivityAt: SERVER_TIME,
  game: null,
  round: 0,
  rounds: 0,
  canBePaused: false,
  canBeResumed: false,
  seats: [],
}

const ROUND_OF_ANNA_AND_BEN: RoomView = {
  ...LOBBY_OF_ANNA_AND_BEN,
  phase: 'ROUND',
  serverTime: SERVER_TIME,
  playlist: [{ roundType: 'testRound', settings: { points: 10 }, multiplier: 1, hidden: false }],
  match: {
    scores: [
      { team: 'RED', name: 'Rot', points: 0 },
      { team: 'BLUE', name: 'Blau', points: 0 },
    ],
    round: {
      number: 1,
      count: 1,
      multiplier: 1,
      roundType: 'testRound',
      timeLimitStart: SERVER_TIME - 5_000,
      deadline: SERVER_TIME + 15_000,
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

// The test round ends with its first buzz, so this view only serves to show its content once more.
const ROUND_WON_BY_ANNA: RoomView = {
  ...ROUND_OF_ANNA_AND_BEN,
  match: {
    ...ROUND_OF_ANNA_AND_BEN.match!,
    scores: [
      { team: 'RED', name: 'Rot', points: 30 },
      { team: 'BLUE', name: 'Blau', points: 0 },
    ],
    round: { ...ROUND_OF_ANNA_AND_BEN.match!.round!, content: { firstBuzzer: 'Anna' } },
  },
}

const RESULT_WITH_RED_AT_30: RoomView = {
  ...ROUND_OF_ANNA_AND_BEN,
  phase: 'RESULT',
  match: {
    ...ROUND_OF_ANNA_AND_BEN.match!,
    scores: [
      { team: 'RED', name: 'Rot', points: 30 },
      { team: 'BLUE', name: 'Blau', points: 0 },
    ],
    round: { ...ROUND_OF_ANNA_AND_BEN.match!.round!, content: { firstBuzzer: 'Anna' } },
    winner: 'RED',
  },
}

const ROUND_BREAK_BEFORE_THE_SECOND_ROUND: RoomView = {
  ...RESULT_WITH_RED_AT_30,
  phase: 'ROUND_BREAK',
  playlist: [
    { roundType: 'testRound', settings: { points: 30 }, multiplier: 1, hidden: false },
    { roundType: 'testRound', settings: { points: 10 }, multiplier: 1, hidden: false },
  ],
  match: {
    ...RESULT_WITH_RED_AT_30.match!,
    round: { ...RESULT_WITH_RED_AT_30.match!.round!, count: 2 },
    winner: null,
    upcoming: {
      number: 2,
      count: 2,
      roundType: 'testRound',
      settings: { points: 10 },
      multiplier: 1,
      hidden: false,
    },
  },
}

// Anna is greeted from a second before the server sent this view, Ben right after her.
const GREETING_OF_ANNA_SEEN_BY_ANNA: RoomView = seenBy(
  {
    ...ROUND_OF_ANNA_AND_BEN,
    match: {
      ...ROUND_OF_ANNA_AND_BEN.match!,
      pause: {
        since: SERVER_TIME - 20_000,
        missingTeams: [],
        forMissingTeam: false,
        intro: true,
        reading: false,
        standings: false,
        introEndsAt: SERVER_TIME + 7_000,
        greetingStartsAt: SERVER_TIME - 1_000,
        greetings: [
          { nickname: 'Anna', sentence: 4 },
          { nickname: 'Ben', sentence: 0 },
        ],
        endsAt: null,
      },
    },
  },
  'Anna',
)

const TEST_ROUND_OFFERED = [
  {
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
    botsCanPlay: false,
    thinkingBotsCanPlay: false,
  },
]

function scoreShown(points: string) {
  return within(screen.getByRole('region', { name: 'Punktestand' })).getByText(points)
}

function motionOf(nickname: string) {
  return within(screen.getByRole('img', { name: nickname })).getByTestId('avatar-motion')
}

const MARC_L: AccountSummaryView = {
  username: 'marc_l',
  nickname: 'Marc',
  registeredAt: SERVER_TIME,
  evenings: 3,
  superAdmin: false,
  blocked: false,
}

const PROFILE_OF_MARC: ProfileView = {
  type: 'profileView',
  username: 'marc_l',
  nickname: 'Marc',
  avatar: null,
  played: 0,
  won: 0,
  winRate: null,
  history: [],
}

function showProfileOfMarc() {
  window.history.replaceState(null, '', '/profil')
  window.localStorage.setItem(SIGN_IN_KEY_STORAGE_NAME, 'k3y')
  render(<App />)
  act(() => FakeWebSocket.latest.open())
  act(() =>
    FakeWebSocket.latest.receive({
      type: 'signedIn',
      signInKey: null,
      username: 'marc_l',
      nickname: 'Marc',
      avatar: null,
    }),
  )
  act(() => FakeWebSocket.latest.receive(PROFILE_OF_MARC))
}

function openArea(name: string) {
  fireEvent.click(screen.getByRole('button', { name }))
}

describe('App', () => {
  beforeEach(() => {
    vi.stubGlobal('WebSocket', FakeWebSocket)
  })

  afterEach(() => {
    window.history.replaceState(null, '', '/')
    window.localStorage.clear()
    vi.unstubAllGlobals()
  })

  it('opens a room with the built figure over the server connection and then shows its lobby', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText('Spitzname'), 'Marc')
    await buildFigure(user, 'Afro')
    await user.click(screen.getByRole('radio', { name: 'Blau' }))
    await user.click(screen.getByRole('button', { name: 'Raum eröffnen' }))

    expect(FakeWebSocket.latest.url).toBe('ws://localhost:3000/ws')
    expect(FakeWebSocket.latest.sent).toEqual([
      {
        type: 'openRoom',
        nickname: 'Marc',
        team: 'BLUE',
        avatar: expect.objectContaining({ hair: 'AFRO' }),
      },
    ])

    act(() =>
      FakeWebSocket.latest.receive({
        type: 'roomView',
        code: 'K7PQM',
        phase: 'LOBBY',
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
        match: null,
        playlist: [],
        roundTypes: [],
        teams: [
          { id: 'RED', name: 'Rot', players: [] },
          {
            id: 'BLUE',
            name: 'Blau',
            players: [
              {
                bot: null,
                nickname: 'Marc',
                admin: true,
                self: true,
                connected: true,
                avatar: ANY_AVATAR,
              },
            ],
          },
        ],
      }),
    )

    expect(screen.getByText('K7PQM')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Raum eröffnen' })).not.toBeInTheDocument()
  })

  it('opens a room it only runs and shows its lobby like a television, with surprises hidden', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('checkbox', { name: 'Ich spiele selbst mit' }))
    await user.click(screen.getByRole('button', { name: 'Raum eröffnen' }))
    expect(FakeWebSocket.latest.sent).toEqual([{ type: 'openRoomWithoutPlaying', game: null }])

    act(() =>
      FakeWebSocket.latest.receive({
        ...seenBy(LOBBY_OF_ANNA_AND_BEN, 'nobody'),
        directors: [{ nickname: 'Regie', admin: true, self: true, connected: true }],
      }),
    )
    expect(screen.getByRole('main', { name: 'Zuschaueransicht' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Abend starten' }))
    expect(FakeWebSocket.latest.sent.at(-1)).toEqual({ type: 'startMatch' })
  })

  it('reports a problem from the room and shows why the server refuses it', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.open())
    act(() => FakeWebSocket.latest.receive(seenBy(ROUND_OF_ANNA_AND_BEN, 'Ben')))
    const receive = (message: ServerMessageUnion) =>
      act(() => FakeWebSocket.latest.receive(message))

    await user.click(screen.getAllByRole('button', { name: 'Problem melden' })[0])
    expect(FakeWebSocket.latest.sent.at(-1)).toEqual({ type: 'beginReport' })
    expect(screen.queryByRole('dialog')).toBeNull()
    receive({ type: 'reportBegun', aboutContent: false })

    const form = within(screen.getByRole('dialog', { name: 'Problem melden' }))
    expect(form.queryByRole('radio', { name: /Frage/ })).toBeNull()
    expect(form.getByRole('button', { name: 'Meldung senden' })).toBeDisabled()
    await user.type(form.getByLabelText('Was ist passiert?'), 'Der Buzzer klemmt')
    await user.click(form.getByRole('button', { name: 'Meldung senden' }))
    expect(FakeWebSocket.latest.sent.at(-1)).toEqual({
      type: 'sendReport',
      kind: 'NOT_WORKING',
      text: 'Der Buzzer klemmt',
      device: expect.stringContaining(navigator.userAgent),
    })

    receive({ type: 'rejected', message: 'Versuch es später noch einmal.' })
    receive(seenBy({ ...ROUND_OF_ANNA_AND_BEN, phase: 'RESULT' }, 'Ben'))
    expect(form.getByRole('alert')).toHaveTextContent('Versuch es später noch einmal.')
    expect(form.getByLabelText('Was ist passiert?')).toHaveValue('Der Buzzer klemmt')

    receive({ type: 'reportReceived' })
    expect(form.getByRole('status')).toHaveTextContent('Danke, deine Meldung ist angekommen.')
    await user.click(form.getByRole('button', { name: 'Weiterspielen' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('needs no words for a report about the question in play', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.open())
    act(() => FakeWebSocket.latest.receive(seenBy(ROUND_OF_ANNA_AND_BEN, 'Ben')))
    act(() => FakeWebSocket.latest.receive({ type: 'reportBegun', aboutContent: true }))

    expect(
      screen.getByRole('radio', { name: 'Eine Frage oder Antwort stimmt nicht' }),
    ).toBeChecked()
    await user.click(screen.getByRole('button', { name: 'Meldung senden' }))

    expect(FakeWebSocket.latest.sent.at(-1)).toMatchObject({ kind: 'WRONG_CONTENT', text: '' })
  })

  it('stays on the start page and shows the reason when the server rejects the attempt', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.type(screen.getByLabelText('Spitzname'), 'M')
    await user.click(screen.getByRole('radio', { name: 'Rot' }))
    await user.click(screen.getByRole('button', { name: 'Raum eröffnen' }))

    act(() =>
      FakeWebSocket.latest.receive({
        type: 'rejected',
        message: 'Der Spitzname muss 2 bis 20 Zeichen lang sein.',
      }),
    )

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Der Spitzname muss 2 bis 20 Zeichen lang sein.',
    )
    expect(screen.getByRole('button', { name: 'Raum eröffnen' })).toBeInTheDocument()
  })

  it('tells the visitor when the server cannot be reached', async () => {
    const user = userEvent.setup()
    render(<App />)
    FakeWebSocket.latest.readyState = FakeWebSocket.CONNECTING
    await user.type(screen.getByLabelText('Spitzname'), 'Marc')
    await user.click(screen.getByRole('radio', { name: 'Rot' }))
    await user.click(screen.getByRole('button', { name: 'Raum eröffnen' }))

    act(() => FakeWebSocket.latest.fail())

    expect(screen.getByRole('alert')).toHaveTextContent('Keine Verbindung zum Server.')
    expect(FakeWebSocket.latest.sent).toEqual([])
  })

  it('sends what the visitor asked for as soon as the connection is established', async () => {
    const user = userEvent.setup()
    render(<App />)
    FakeWebSocket.latest.readyState = FakeWebSocket.CONNECTING
    await user.type(screen.getByLabelText('Raum-Code'), 'K7PQM')
    await user.click(screen.getByRole('button', { name: 'Raum suchen' }))
    expect(FakeWebSocket.latest.sent).toEqual([])

    act(() => FakeWebSocket.latest.open())

    expect(FakeWebSocket.latest.sent).toEqual([{ type: 'findRoom', code: 'K7PQM' }])
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('closes a connection that is still being established only once it is open', () => {
    const { unmount } = render(<App />)
    const connection = FakeWebSocket.latest
    connection.readyState = FakeWebSocket.CONNECTING

    unmount()
    expect(connection.readyState).toBe(FakeWebSocket.CONNECTING)

    connection.open()
    expect(connection.readyState).toBe(FakeWebSocket.CLOSED)
  })

  it('shows the join page of the room whose code was entered on the start page', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText('Raum-Code'), 'k7pqm')
    await user.click(screen.getByRole('button', { name: 'Raum suchen' }))
    expect(FakeWebSocket.latest.sent).toEqual([{ type: 'findRoom', code: 'k7pqm' }])
    act(() => FakeWebSocket.latest.receive({ type: 'roomFound', code: 'K7PQM', look: 'pixel' }))

    expect(screen.getByRole('heading', { name: 'Raum K7PQM' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Beitreten' })).toBeInTheDocument()
    expect(screen.queryByLabelText('Raum-Code')).not.toBeInTheDocument()
  })

  it('shows the join page of the room an invitation link points to without asking for the code', () => {
    window.history.replaceState(null, '', '/r/K7PQM')
    render(<App />)

    act(() => FakeWebSocket.latest.open())
    expect(FakeWebSocket.latest.sent).toEqual([{ type: 'findRoom', code: 'K7PQM' }])
    act(() => FakeWebSocket.latest.receive({ type: 'roomFound', code: 'K7PQM', look: 'pixel' }))

    expect(screen.getByRole('heading', { name: 'Raum K7PQM' })).toBeInTheDocument()
    expect(screen.queryByLabelText('Raum-Code')).not.toBeInTheDocument()
  })

  it('shows that it is connecting to the room of an invitation link instead of the start page until the server confirms the room', () => {
    window.history.replaceState(null, '', '/r/K7PQM')
    render(<App />)

    expect(screen.getByRole('status')).toHaveTextContent('Verbinde mit Raum K7PQM …')
    expect(screen.queryByLabelText('Spitzname')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Raum eröffnen' })).not.toBeInTheDocument()

    act(() => FakeWebSocket.latest.open())

    expect(screen.getByRole('status')).toHaveTextContent('Verbinde mit Raum K7PQM …')
    expect(screen.queryByLabelText('Spitzname')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Raum eröffnen' })).not.toBeInTheDocument()

    act(() => FakeWebSocket.latest.receive({ type: 'roomFound', code: 'K7PQM', look: 'pixel' }))

    expect(screen.getByRole('heading', { name: 'Raum K7PQM' })).toBeInTheDocument()
    expect(screen.getByLabelText('Spitzname')).toHaveValue('')
  })

  it('ends the waiting screen of an unknown invitation link on the start page with the reason and at its address', () => {
    window.history.replaceState(null, '', '/r/NOROOM')
    render(<App />)
    act(() => FakeWebSocket.latest.open())

    act(() =>
      FakeWebSocket.latest.receive({ type: 'rejected', message: 'Diesen Raum gibt es nicht.' }),
    )

    const codeEntry = screen.getByRole('form', { name: 'Mit Code beitreten' })
    expect(within(codeEntry).getByRole('alert')).toHaveTextContent('Diesen Raum gibt es nicht.')
    expect(screen.getByRole('button', { name: 'Raum eröffnen' })).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(window.location.pathname).toBe('/')
  })

  it('keeps the start page and what was typed there after an unknown invitation link once the connection is back', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    try {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
      window.history.replaceState(null, '', '/r/NOROOM')
      render(<App />)
      const lostConnection = FakeWebSocket.latest
      act(() => lostConnection.open())
      act(() => lostConnection.receive({ type: 'rejected', message: 'Diesen Raum gibt es nicht.' }))
      await user.type(screen.getByLabelText('Raum-Code'), 'K7P')

      act(() => lostConnection.fail())
      act(() => vi.advanceTimersByTime(RECONNECT_DELAY_MILLIS))
      expect(FakeWebSocket.latest).not.toBe(lostConnection)
      act(() => FakeWebSocket.latest.open())

      expect(FakeWebSocket.latest.sent).toEqual([])
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
      expect(screen.getByLabelText('Raum-Code')).toHaveValue('K7P')
    } finally {
      vi.useRealTimers()
    }
  })

  it('keeps the join page of an invitation link with the typed nickname when the connection is back', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    try {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
      window.history.replaceState(null, '', '/r/K7PQM')
      render(<App />)
      const lostConnection = FakeWebSocket.latest
      act(() => lostConnection.open())
      act(() => lostConnection.receive({ type: 'roomFound', code: 'K7PQM', look: 'pixel' }))
      await user.type(screen.getByLabelText('Spitzname'), 'Marc')

      act(() => lostConnection.fail())
      act(() => vi.advanceTimersByTime(RECONNECT_DELAY_MILLIS))
      act(() => FakeWebSocket.latest.open())

      expect(FakeWebSocket.latest.sent).toEqual([{ type: 'findRoom', code: 'K7PQM' }])
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
      expect(screen.getByLabelText('Spitzname')).toHaveValue('Marc')

      act(() => FakeWebSocket.latest.receive({ type: 'roomFound', code: 'K7PQM', look: 'pixel' }))

      expect(screen.getByRole('heading', { name: 'Raum K7PQM' })).toBeInTheDocument()
      expect(screen.getByLabelText('Spitzname')).toHaveValue('Marc')
    } finally {
      vi.useRealTimers()
    }
  })

  it('says next to the code that no such room exists and leaves both ways out open', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.type(screen.getByLabelText('Raum-Code'), 'NOROOM')
    await user.click(screen.getByRole('button', { name: 'Raum suchen' }))

    act(() =>
      FakeWebSocket.latest.receive({ type: 'rejected', message: 'Diesen Raum gibt es nicht.' }),
    )

    const codeEntry = screen.getByRole('form', { name: 'Mit Code beitreten' })
    expect(within(codeEntry).getByRole('alert')).toHaveTextContent('Diesen Raum gibt es nicht.')
    expect(screen.getAllByRole('alert')).toHaveLength(1)
    expect(screen.getByLabelText('Raum-Code')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Raum eröffnen' })).toBeInTheDocument()
  })

  it('asks for a room code without asking the server when the code field is empty', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.open())

    await user.click(screen.getByRole('button', { name: 'Raum suchen' }))

    expect(FakeWebSocket.latest.sent).toEqual([])
    const codeEntry = screen.getByRole('form', { name: 'Mit Code beitreten' })
    expect(within(codeEntry).getByRole('alert')).toHaveTextContent('Bitte gib einen Raum-Code ein.')
  })

  it('shows the join page of the room whose code is entered after an empty search', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.open())
    await user.click(screen.getByRole('button', { name: 'Raum suchen' }))

    await user.type(screen.getByLabelText('Raum-Code'), 'K7PQM')
    await user.click(screen.getByRole('button', { name: 'Raum suchen' }))
    expect(FakeWebSocket.latest.sent).toEqual([{ type: 'findRoom', code: 'K7PQM' }])
    act(() => FakeWebSocket.latest.receive({ type: 'roomFound', code: 'K7PQM', look: 'pixel' }))

    expect(screen.getByRole('heading', { name: 'Raum K7PQM' })).toBeInTheDocument()
  })

  it('no longer shows a rejection once the next attempt succeeds', () => {
    render(<App />)
    act(() =>
      FakeWebSocket.latest.receive({ type: 'rejected', message: 'Diesen Raum gibt es nicht.' }),
    )

    act(() => FakeWebSocket.latest.receive({ type: 'roomFound', code: 'K7PQM', look: 'pixel' }))

    expect(screen.getByRole('heading', { name: 'Raum K7PQM' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('joins the found room with nickname, team and figure and then shows its lobby', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'roomFound', code: 'K7PQM', look: 'pixel' }))

    await user.type(screen.getByLabelText('Spitzname'), 'Ben')
    await buildFigure(user, 'Zylinder')
    await user.click(screen.getByRole('radio', { name: 'Blau' }))
    await user.click(screen.getByRole('button', { name: 'Beitreten' }))
    expect(FakeWebSocket.latest.sent).toEqual([
      {
        type: 'joinRoom',
        code: 'K7PQM',
        nickname: 'Ben',
        team: 'BLUE',
        avatar: expect.objectContaining({ hair: 'TOP_HAT' }),
      },
    ])
    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))

    expect(screen.getByRole('region', { name: 'Team Rot' })).toHaveTextContent('Anna')
    expect(screen.getByRole('region', { name: 'Team Blau' })).toHaveTextContent('Ben')
    expect(screen.queryByRole('button', { name: 'Beitreten' })).not.toBeInTheDocument()
  })

  it('shows the found room as a spectator view without nickname or team once the visitor chooses to watch', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'roomFound', code: 'K7PQM', look: 'pixel' }))

    await user.click(screen.getByRole('button', { name: 'Zuschauen' }))
    expect(FakeWebSocket.latest.sent).toEqual([{ type: 'watchRoom', code: 'K7PQM' }])
    act(() => FakeWebSocket.latest.receive(seenBy(LOBBY_OF_ANNA_AND_BEN, 'nobody')))

    expect(screen.getByRole('main', { name: 'Zuschaueransicht' })).toHaveTextContent('K7PQM')
    // The switch of the CRT filter is the only one.
    expect(screen.getByRole('button')).toHaveAccessibleName('CRT-Filter ausschalten')
  })

  it('stays on the join page and shows the reason when joining is rejected', () => {
    render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'roomFound', code: 'K7PQM', look: 'pixel' }))

    act(() =>
      FakeWebSocket.latest.receive({
        type: 'rejected',
        message: 'Dieser Name ist schon vergeben.',
      }),
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Dieser Name ist schon vergeben.')
    expect(screen.getByRole('button', { name: 'Beitreten' })).toBeInTheDocument()
  })

  it('asks the server to change the team and shows the line-up the server answers with', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))

    await user.click(inMenu('Zu Rot wechseln'))
    expect(FakeWebSocket.latest.sent).toEqual([{ type: 'changeTeam', team: 'RED' }])
    act(() =>
      FakeWebSocket.latest.receive({
        ...LOBBY_OF_ANNA_AND_BEN,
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
          { id: 'BLUE', name: 'Blau', players: [] },
        ],
      }),
    )

    expect(screen.getByRole('region', { name: 'Team Rot' })).toHaveTextContent('Ben')
    expect(screen.getByRole('region', { name: 'Team Blau' })).not.toHaveTextContent('Ben')
  })

  it('asks the server to leave the room and returns to the start page once the server confirms', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'roomFound', code: 'K7PQM', look: 'pixel' }))
    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))

    await user.click(inMenu('Raum verlassen'))
    expect(FakeWebSocket.latest.sent).toEqual([{ type: 'leaveRoom' }])
    act(() => FakeWebSocket.latest.receive({ type: 'roomLeft' }))

    expect(screen.getByRole('button', { name: 'Raum eröffnen' })).toBeInTheDocument()
    expect(screen.getByLabelText('Raum-Code')).toBeInTheDocument()
  })

  it('does not look up the invited room over a connection it has already given up', () => {
    window.history.replaceState(null, '', '/r/K7PQM')
    const { unmount } = render(<App />)
    const connection = FakeWebSocket.latest
    connection.readyState = FakeWebSocket.CONNECTING
    unmount()

    connection.open()

    expect(connection.sent).toEqual([])
  })

  it('returns to its seat without new input when the page is loaded again', () => {
    const firstVisit = render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'seatGranted', sessionKey: 's3cret' }))
    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))
    firstVisit.unmount()

    render(<App />)
    act(() => FakeWebSocket.latest.open())
    expect(FakeWebSocket.latest.sent).toEqual([
      { type: 'returnToSeat', sessionKey: 's3cret', roomCode: null },
    ])
    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))

    expect(screen.getByRole('region', { name: 'Team Blau' })).toHaveTextContent('Ben')
  })

  it('first returns to its seat and then looks up the room of an invitation link', () => {
    window.localStorage.setItem(SESSION_KEY_STORAGE_NAME, 's3cret')
    window.history.replaceState(null, '', '/r/K7PQM')
    render(<App />)

    act(() => FakeWebSocket.latest.open())

    expect(FakeWebSocket.latest.sent).toEqual([
      { type: 'returnToSeat', sessionKey: 's3cret', roomCode: 'K7PQM' },
      { type: 'findRoom', code: 'K7PQM' },
    ])
  })

  it('shows the join page of the room in the link on a device with a seat in another room and keeps that seat', () => {
    window.localStorage.setItem(SESSION_KEY_STORAGE_NAME, 's3cret')
    window.history.replaceState(null, '', '/r/OTHER')
    render(<App />)
    act(() => FakeWebSocket.latest.open())
    act(() =>
      FakeWebSocket.latest.receive({
        type: 'rejected',
        message: 'Dein Platz ist in einem anderen Raum.',
      }),
    )
    act(() => FakeWebSocket.latest.receive({ type: 'roomFound', code: 'OTHER', look: 'pixel' }))

    expect(screen.getByRole('heading', { name: 'Raum OTHER' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(window.localStorage.getItem(SESSION_KEY_STORAGE_NAME)).toBe('s3cret')
  })

  it('finds the seat in each room by the link of that room', () => {
    const first = render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'seatGranted', sessionKey: 'first' }))
    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))
    first.unmount()
    const second = render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'seatGranted', sessionKey: 'second' }))
    act(() => FakeWebSocket.latest.receive({ ...LOBBY_OF_ANNA_AND_BEN, code: 'OTHER' }))
    second.unmount()

    window.history.replaceState(null, '', '/r/k7pqm')
    render(<App />)
    act(() => FakeWebSocket.latest.open())

    expect(FakeWebSocket.latest.sent[0]).toEqual({
      type: 'returnToSeat',
      sessionKey: 'first',
      roomCode: 'k7pqm',
    })
  })

  it('returns to the room it shows after a lost connection, although another tab took a seat elsewhere', () => {
    vi.useFakeTimers()
    try {
      render(<App />)
      act(() => FakeWebSocket.latest.receive({ type: 'seatGranted', sessionKey: 'first' }))
      act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))
      window.localStorage.setItem(SESSION_KEY_STORAGE_NAME, 'second')

      act(() => FakeWebSocket.latest.close())
      act(() => vi.advanceTimersByTime(RECONNECT_DELAY_MILLIS))
      act(() => FakeWebSocket.latest.open())

      expect(FakeWebSocket.latest.sent[0]).toEqual({
        type: 'returnToSeat',
        sessionKey: 'first',
        roomCode: 'K7PQM',
      })
    } finally {
      vi.useRealTimers()
    }
  })

  it('forgets only the seat it leaves and the address of its room', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/r/K7PQM')
    render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'seatGranted', sessionKey: 'first' }))
    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))
    window.localStorage.setItem(SESSION_KEY_STORAGE_NAME, 'second')

    await user.click(screen.getByRole('button', { name: 'Raum verlassen' }))
    act(() => FakeWebSocket.latest.receive({ type: 'roomLeft' }))

    expect(window.location.pathname).toBe('/')
    expect(window.localStorage.getItem(SESSION_KEY_STORAGE_NAME)).toBe('second')
    expect(window.localStorage.getItem('friendsduel.sessionKeysByRoom')).toBeNull()
  })

  it('returns to its seat from the waiting screen of an invitation link without showing the start page or the join page', () => {
    window.localStorage.setItem(SESSION_KEY_STORAGE_NAME, 's3cret')
    window.history.replaceState(null, '', '/r/K7PQM')
    render(<App />)
    act(() => FakeWebSocket.latest.open())

    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))

    expect(screen.getByRole('region', { name: 'Team Blau' })).toHaveTextContent('Ben')
    expect(screen.queryByText(/Verbinde mit Raum/)).not.toBeInTheDocument()

    act(() => FakeWebSocket.latest.receive({ type: 'roomLeft' }))

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Raum eröffnen' })).toBeInTheDocument()
  })

  it('first resumes the remembered account and then returns to its seat on every connection', () => {
    window.localStorage.setItem(SIGN_IN_KEY_STORAGE_NAME, 'k3y')
    window.localStorage.setItem(SESSION_KEY_STORAGE_NAME, 's3cret')
    render(<App />)

    act(() => FakeWebSocket.latest.open())

    expect(FakeWebSocket.latest.sent).toEqual([
      { type: 'resumeAccount', signInKey: 'k3y' },
      { type: 'returnToSeat', sessionKey: 's3cret', roomCode: null },
    ])
  })

  it.each(['/profil', '/bestenliste'])(
    'only resumes the account at %s and leaves the remembered seat to the tab of the room',
    (address) => {
      window.history.replaceState(null, '', address)
      window.localStorage.setItem(SIGN_IN_KEY_STORAGE_NAME, 'k3y')
      window.localStorage.setItem(SESSION_KEY_STORAGE_NAME, 's3cret')
      render(<App />)

      act(() => FakeWebSocket.latest.open())

      expect(FakeWebSocket.latest.sent).toEqual([{ type: 'resumeAccount', signInKey: 'k3y' }])
      expect(window.localStorage.getItem(SESSION_KEY_STORAGE_NAME)).toBe('s3cret')
    },
  )

  it('registers over the server connection and then shows the signed-in nickname on the start page', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.type(screen.getByLabelText('Benutzername'), 'marc_l')
    await user.type(screen.getByLabelText('Passwort'), 'geheim12')
    await user.click(screen.getByRole('button', { name: 'Registrieren' }))
    expect(FakeWebSocket.latest.sent).toEqual([
      { type: 'register', username: 'marc_l', password: 'geheim12' },
    ])

    act(() =>
      FakeWebSocket.latest.receive({
        type: 'signedIn',
        signInKey: 'k3y',
        username: 'marc_l',
        nickname: 'marc_l',
        avatar: null,
      }),
    )

    expect(screen.getByRole('region', { name: 'Konto' })).toHaveTextContent('Angemeldet als marc_l')
    expect(window.localStorage.getItem(SIGN_IN_KEY_STORAGE_NAME)).toBe('k3y')
  })

  it('signs out a resumed account, forgets its key and offers registering and signing in again', async () => {
    const user = userEvent.setup()
    window.localStorage.setItem(SIGN_IN_KEY_STORAGE_NAME, 'k3y')
    render(<App />)
    act(() => FakeWebSocket.latest.open())
    act(() =>
      FakeWebSocket.latest.receive({
        type: 'signedIn',
        signInKey: null,
        username: 'marc_l',
        nickname: 'marc_l',
        avatar: null,
      }),
    )

    await user.click(screen.getByRole('button', { name: 'Abmelden' }))
    expect(FakeWebSocket.latest.sent).toContainEqual({ type: 'signOut' })
    act(() => FakeWebSocket.latest.receive({ type: 'signedOut' }))

    expect(screen.getByRole('button', { name: 'Registrieren' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Anmelden' })).toBeInTheDocument()
    expect(window.localStorage.getItem(SIGN_IN_KEY_STORAGE_NAME)).toBeNull()
  })

  it('shows the guest view without any problem when the server no longer knows the remembered sign-in key', () => {
    window.localStorage.setItem(SIGN_IN_KEY_STORAGE_NAME, 'k3y')
    render(<App />)
    act(() => FakeWebSocket.latest.open())

    act(() => FakeWebSocket.latest.receive({ type: 'signedOut' }))

    expect(screen.getByRole('form', { name: 'Konto' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(window.localStorage.getItem(SIGN_IN_KEY_STORAGE_NAME)).toBeNull()
  })

  it('prefills the join page with the saved nickname and figure of the signed-in account', async () => {
    render(<App />)
    act(() =>
      FakeWebSocket.latest.receive({
        type: 'signedIn',
        signInKey: 'k3y',
        username: 'marc_l',
        nickname: 'Marc',
        avatar: { ...ANY_AVATAR, hair: 'CROWN' },
      }),
    )

    act(() => FakeWebSocket.latest.receive({ type: 'roomFound', code: 'K7PQM', look: 'pixel' }))

    expect(screen.getByLabelText('Spitzname')).toHaveValue('Marc')
    await openFigureDialog(userEvent.setup())
    expect(screen.getByRole('radio', { name: 'Krone' })).toBeChecked()
  })

  it('shows the leaderboard to the signed-in account at the leaderboard address after asking the server for it', () => {
    window.history.replaceState(null, '', '/bestenliste')
    window.localStorage.setItem(SIGN_IN_KEY_STORAGE_NAME, 'k3y')
    render(<App />)
    act(() => FakeWebSocket.latest.open())
    act(() =>
      FakeWebSocket.latest.receive({
        type: 'signedIn',
        signInKey: null,
        username: 'marc_l',
        nickname: 'Marc',
        avatar: null,
      }),
    )
    expect(FakeWebSocket.latest.sent).toContainEqual({ type: 'showLeaderboard' })

    act(() =>
      FakeWebSocket.latest.receive({
        type: 'leaderboardView',
        entries: [{ place: 1, nickname: 'Marc', won: 1, played: 2, winRate: 50 }],
      }),
    )

    expect(screen.getByRole('table', { name: 'Bestenliste' })).toHaveTextContent('Marc')
  })

  it('shows the profile of the signed-in account at the profile address after asking the server for it', async () => {
    window.history.replaceState(null, '', '/profil')
    window.localStorage.setItem(SIGN_IN_KEY_STORAGE_NAME, 'k3y')
    render(<App />)
    act(() => FakeWebSocket.latest.open())
    act(() =>
      FakeWebSocket.latest.receive({
        type: 'signedIn',
        signInKey: null,
        username: 'marc_l',
        nickname: 'Marc',
        avatar: null,
      }),
    )
    expect(FakeWebSocket.latest.sent).toContainEqual({ type: 'showProfile' })

    act(() =>
      FakeWebSocket.latest.receive({
        type: 'profileView',
        username: 'marc_l',
        nickname: 'Marc',
        avatar: { ...ANY_AVATAR, hair: 'CROWN' },
        played: 0,
        won: 0,
        winRate: null,
        history: [],
      }),
    )

    const profile = screen.getByRole('form', { name: 'Profil' })
    expect(within(profile).getByLabelText('Spitzname')).toHaveValue('Marc')
    const dialog = await openFigureDialog(userEvent.setup(), profile)
    expect(within(dialog).getByRole('radio', { name: 'Krone' })).toBeChecked()
  })

  it('changes the password over the server connection and says so once the server answers with the profile', async () => {
    const user = userEvent.setup()
    showProfileOfMarc()
    const form = screen.getByRole('form', { name: 'Passwort ändern' })
    await user.type(within(form).getByLabelText('Bisheriges Passwort'), 'geheim12')
    await user.type(within(form).getByLabelText('Neues Passwort'), 'neues-pw10')
    await user.click(within(form).getByRole('button', { name: 'Passwort ändern' }))
    expect(FakeWebSocket.latest.sent).toContainEqual({
      type: 'changePassword',
      currentPassword: 'geheim12',
      newPassword: 'neues-pw10',
    })

    act(() => FakeWebSocket.latest.receive(PROFILE_OF_MARC))

    expect(screen.getByRole('status')).toHaveTextContent(
      'Dein Passwort ist geändert. Alle anderen Geräte sind abgemeldet.',
    )
  })

  it('deletes the own account over the server connection and says so once the server signs the device out', async () => {
    const user = userEvent.setup()
    showProfileOfMarc()
    await user.click(screen.getByRole('button', { name: 'Konto löschen' }))
    await user.type(screen.getByLabelText('Passwort zur Bestätigung'), 'geheim12')
    await user.click(screen.getByRole('button', { name: 'Endgültig löschen' }))
    expect(FakeWebSocket.latest.sent).toContainEqual({
      type: 'deleteOwnAccount',
      password: 'geheim12',
    })

    act(() => FakeWebSocket.latest.receive({ type: 'signedOut' }))

    expect(screen.getByRole('status')).toHaveTextContent('Dein Konto ist gelöscht.')
    expect(screen.getByRole('form', { name: 'Konto' })).toBeInTheDocument()
    expect(window.localStorage.getItem(SIGN_IN_KEY_STORAGE_NAME)).toBeNull()
  })

  it('no longer says that the password was changed once the player sends the next profile action', async () => {
    const user = userEvent.setup()
    showProfileOfMarc()
    const form = screen.getByRole('form', { name: 'Passwort ändern' })
    await user.type(within(form).getByLabelText('Bisheriges Passwort'), 'geheim12')
    await user.type(within(form).getByLabelText('Neues Passwort'), 'neues-pw10')
    await user.click(within(form).getByRole('button', { name: 'Passwort ändern' }))
    act(() => FakeWebSocket.latest.receive(PROFILE_OF_MARC))
    await user.click(screen.getByRole('button', { name: 'Konto löschen' }))
    await user.type(screen.getByLabelText('Passwort zur Bestätigung'), 'falsch12')

    await user.click(screen.getByRole('button', { name: 'Endgültig löschen' }))
    act(() =>
      FakeWebSocket.latest.receive({ type: 'rejected', message: 'Das Passwort stimmt nicht.' }),
    )

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('Das Passwort stimmt nicht.')
  })

  it('signs in over the server connection with username and password', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.type(screen.getByLabelText('Benutzername'), 'MARC_L')
    await user.type(screen.getByLabelText('Passwort'), 'geheim12')
    await user.click(screen.getByRole('button', { name: 'Anmelden' }))

    expect(FakeWebSocket.latest.sent).toEqual([
      { type: 'signIn', username: 'MARC_L', password: 'geheim12' },
    ])
  })

  it('connects again by itself after losing the connection and returns to its seat', () => {
    vi.useFakeTimers()
    try {
      render(<App />)
      const lostConnection = FakeWebSocket.latest
      act(() => lostConnection.receive({ type: 'seatGranted', sessionKey: 's3cret' }))
      act(() => lostConnection.receive(LOBBY_OF_ANNA_AND_BEN))

      act(() => lostConnection.fail())
      act(() => vi.advanceTimersByTime(RECONNECT_DELAY_MILLIS))

      expect(FakeWebSocket.latest).not.toBe(lostConnection)
      act(() => FakeWebSocket.latest.open())
      expect(FakeWebSocket.latest.sent).toEqual([
        { type: 'returnToSeat', sessionKey: 's3cret', roomCode: 'K7PQM' },
      ])
      expect(screen.getByRole('region', { name: 'Team Blau' })).toHaveTextContent('Ben')
    } finally {
      vi.useRealTimers()
    }
  })

  it('watches the same room again by itself after losing the connection and shows its current state', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'roomFound', code: 'K7PQM', look: 'pixel' }))
    await user.click(screen.getByRole('button', { name: 'Zuschauen' }))
    vi.useFakeTimers()
    try {
      const lostConnection = FakeWebSocket.latest
      act(() => lostConnection.receive(seenBy(LOBBY_OF_ANNA_AND_BEN, 'nobody')))

      act(() => lostConnection.fail())
      act(() => vi.advanceTimersByTime(RECONNECT_DELAY_MILLIS))
      act(() => FakeWebSocket.latest.open())
      expect(FakeWebSocket.latest.sent).toEqual([{ type: 'watchRoom', code: 'K7PQM' }])
      act(() => FakeWebSocket.latest.receive(seenBy(LOBBY_AFTER_CLEO_JOINED, 'nobody')))

      expect(screen.getByRole('main', { name: 'Zuschaueransicht' })).toHaveTextContent('Cleo')
    } finally {
      vi.useRealTimers()
    }
  })

  it('keeps watching the room when the page of the spectator view is loaded again', async () => {
    const user = userEvent.setup()
    window.localStorage.setItem(SESSION_KEY_STORAGE_NAME, 's3cret')
    const firstVisit = render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'roomFound', code: 'K7PQM', look: 'pixel' }))
    await user.click(screen.getByRole('button', { name: 'Zuschauen' }))
    firstVisit.unmount()

    render(<App />)
    act(() => FakeWebSocket.latest.open())
    expect(FakeWebSocket.latest.sent).toEqual([{ type: 'watchRoom', code: 'K7PQM' }])
    act(() => FakeWebSocket.latest.receive(seenBy(LOBBY_OF_ANNA_AND_BEN, 'nobody')))

    expect(screen.getByRole('main', { name: 'Zuschaueransicht' })).toBeInTheDocument()
  })

  it('returns to the start page with the reason and stops watching when the server rejects the watch', () => {
    vi.useFakeTimers()
    try {
      window.history.replaceState(null, '', '/r/K7PQM/zuschauen')
      render(<App />)
      act(() => FakeWebSocket.latest.open())

      act(() =>
        FakeWebSocket.latest.receive({ type: 'rejected', message: 'Diesen Raum gibt es nicht.' }),
      )

      expect(screen.getByRole('alert')).toHaveTextContent('Diesen Raum gibt es nicht.')
      expect(screen.getByRole('button', { name: 'Raum eröffnen' })).toBeInTheDocument()
      expect(window.location.pathname).toBe('/')
      act(() => FakeWebSocket.latest.fail())
      act(() => vi.advanceTimersByTime(RECONNECT_DELAY_MILLIS))
      act(() => FakeWebSocket.latest.open())
      expect(FakeWebSocket.latest.sent).toEqual([])
    } finally {
      vi.useRealTimers()
    }
  })

  it('forgets the watched room and returns to the start page when the server rejects watching it again after a lost connection', () => {
    vi.useFakeTimers()
    try {
      window.history.replaceState(null, '', '/r/K7PQM/zuschauen')
      render(<App />)
      act(() => FakeWebSocket.latest.open())
      act(() => FakeWebSocket.latest.receive(seenBy(ROUND_OF_ANNA_AND_BEN, 'nobody')))

      act(() => FakeWebSocket.latest.fail())
      act(() => vi.advanceTimersByTime(RECONNECT_DELAY_MILLIS))
      act(() => FakeWebSocket.latest.open())
      act(() =>
        FakeWebSocket.latest.receive({ type: 'rejected', message: 'Diesen Raum gibt es nicht.' }),
      )

      expect(screen.getByRole('alert')).toHaveTextContent('Diesen Raum gibt es nicht.')
      expect(screen.getByRole('button', { name: 'Raum eröffnen' })).toBeInTheDocument()
      expect(screen.queryByRole('region', { name: 'Punktestand' })).not.toBeInTheDocument()
      act(() => FakeWebSocket.latest.fail())
      act(() => vi.advanceTimersByTime(RECONNECT_DELAY_MILLIS))
      act(() => FakeWebSocket.latest.open())
      expect(FakeWebSocket.latest.sent).toEqual([])
    } finally {
      vi.useRealTimers()
    }
  })

  it('returns a spectator view to the start page with the message that the room no longer exists once it was deleted', () => {
    vi.useFakeTimers()
    try {
      window.history.replaceState(null, '', '/r/K7PQM/zuschauen')
      render(<App />)
      act(() => FakeWebSocket.latest.open())
      act(() => FakeWebSocket.latest.receive(seenBy(ROUND_OF_ANNA_AND_BEN, 'nobody')))

      act(() => FakeWebSocket.latest.receive({ type: 'roomDeleted' }))

      expect(screen.getByRole('status')).toHaveTextContent('Diesen Raum gibt es nicht mehr.')
      expect(screen.getByRole('button', { name: 'Raum eröffnen' })).toBeInTheDocument()
      expect(window.location.pathname).toBe('/')
      act(() => FakeWebSocket.latest.fail())
      act(() => vi.advanceTimersByTime(RECONNECT_DELAY_MILLIS))
      act(() => FakeWebSocket.latest.open())
      expect(FakeWebSocket.latest.sent).toEqual([])
    } finally {
      vi.useRealTimers()
    }
  })

  it('returns a spectator view to the start page with the message that the room was closed and stops watching it', () => {
    vi.useFakeTimers()
    try {
      window.history.replaceState(null, '', '/r/K7PQM/zuschauen')
      render(<App />)
      act(() => FakeWebSocket.latest.open())
      act(() => FakeWebSocket.latest.receive(seenBy(ROUND_OF_ANNA_AND_BEN, 'nobody')))

      act(() => FakeWebSocket.latest.receive({ type: 'roomClosed' }))

      expect(screen.getByRole('status')).toHaveTextContent('Dieser Raum wurde geschlossen.')
      expect(screen.getByRole('button', { name: 'Raum eröffnen' })).toBeInTheDocument()
      expect(window.location.pathname).toBe('/')
      act(() => FakeWebSocket.latest.fail())
      act(() => vi.advanceTimersByTime(RECONNECT_DELAY_MILLIS))
      act(() => FakeWebSocket.latest.open())
      expect(FakeWebSocket.latest.sent).toEqual([])
    } finally {
      vi.useRealTimers()
    }
  })

  it('keeps the address of the invitation link for a player who joined through it', () => {
    window.history.replaceState(null, '', '/r/K7PQM')
    render(<App />)

    act(() => FakeWebSocket.latest.receive({ type: 'seatGranted', sessionKey: 's3cret' }))
    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))

    expect(window.location.pathname).toBe('/r/K7PQM')
  })

  it('shows the player pages to a device whose watch was rejected once it opens a room, and returns it to the seat after a reload', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/r/K7PQM/zuschauen')
    const firstVisit = render(<App />)
    act(() => FakeWebSocket.latest.open())
    act(() =>
      FakeWebSocket.latest.receive({ type: 'rejected', message: 'Diesen Raum gibt es nicht.' }),
    )

    await user.type(screen.getByLabelText('Spitzname'), 'Ben')
    await user.click(screen.getByRole('radio', { name: 'Blau' }))
    await user.click(screen.getByRole('button', { name: 'Raum eröffnen' }))
    act(() => FakeWebSocket.latest.receive({ type: 'seatGranted', sessionKey: 's3cret' }))
    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))

    expect(inMenu('Raum verlassen')).toBeInTheDocument()
    firstVisit.unmount()
    render(<App />)
    act(() => FakeWebSocket.latest.open())
    expect(FakeWebSocket.latest.sent).toEqual([
      { type: 'returnToSeat', sessionKey: 's3cret', roomCode: null },
    ])
  })

  it('asks only once to watch when the visitor chooses to watch while the connection is still being established', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'roomFound', code: 'K7PQM', look: 'pixel' }))
    FakeWebSocket.latest.readyState = FakeWebSocket.CONNECTING

    await user.click(screen.getByRole('button', { name: 'Zuschauen' }))
    act(() => FakeWebSocket.latest.open())

    expect(FakeWebSocket.latest.sent).toEqual([{ type: 'watchRoom', code: 'K7PQM' }])
  })

  it('shows a screen waiting for the view of its room that it is connecting instead of the start page', () => {
    window.history.replaceState(null, '', '/r/K7PQM/zuschauen')
    render(<App />)

    expect(screen.getByRole('status')).toHaveTextContent('Verbinde mit Raum K7PQM …')
    expect(screen.queryByRole('button', { name: 'Raum eröffnen' })).not.toBeInTheDocument()
  })

  it('no longer returns to a seat the server says it does not have', () => {
    const firstVisit = render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'seatGranted', sessionKey: 's3cret' }))
    act(() => FakeWebSocket.latest.receive({ type: 'roomLeft' }))
    firstVisit.unmount()

    render(<App />)
    act(() => FakeWebSocket.latest.open())

    expect(FakeWebSocket.latest.sent).toEqual([])
  })

  it('keeps its seat for later and says so when the room of the seat is not available right now', () => {
    const firstVisit = render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'seatGranted', sessionKey: 's3cret' }))
    act(() =>
      FakeWebSocket.latest.receive({
        type: 'rejected',
        message: 'Dieser Raum ist gerade nicht verfügbar.',
      }),
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Dieser Raum ist gerade nicht verfügbar.')
    firstVisit.unmount()

    render(<App />)
    act(() => FakeWebSocket.latest.open())

    expect(FakeWebSocket.latest.sent).toEqual([
      { type: 'returnToSeat', sessionKey: 's3cret', roomCode: null },
    ])
  })

  it('returns to the start page with the reason and keeps its seat when the room is not available after reconnecting', () => {
    vi.useFakeTimers()
    try {
      const firstVisit = render(<App />)
      const lostConnection = FakeWebSocket.latest
      act(() => lostConnection.receive({ type: 'seatGranted', sessionKey: 's3cret' }))
      act(() => lostConnection.receive(ROUND_BREAK_BEFORE_THE_SECOND_ROUND))
      fireEvent.click(screen.getByRole('button', { name: 'Annehmen' }))
      act(() => lostConnection.receive(ROUND_OF_ANNA_AND_BEN))

      act(() => lostConnection.fail())
      act(() => vi.advanceTimersByTime(RECONNECT_DELAY_MILLIS))
      act(() => FakeWebSocket.latest.open())
      act(() =>
        FakeWebSocket.latest.receive({
          type: 'rejected',
          message: 'Dieser Raum ist gerade nicht verfügbar.',
        }),
      )

      expect(screen.getByRole('button', { name: 'Raum eröffnen' })).toBeInTheDocument()
      expect(screen.getByRole('alert')).toHaveTextContent('Dieser Raum ist gerade nicht verfügbar.')
      expect(localStorage.getItem(SESSION_KEY_STORAGE_NAME)).toBe('s3cret')
      firstVisit.unmount()
      render(<App />)
      act(() => FakeWebSocket.latest.open())
      expect(FakeWebSocket.latest.sent).toEqual([
        { type: 'returnToSeat', sessionKey: 's3cret', roomCode: null },
      ])
    } finally {
      vi.useRealTimers()
    }
  })

  it('takes the answer to resuming the account as no answer to returning to the seat', () => {
    vi.useFakeTimers()
    try {
      window.localStorage.setItem(SIGN_IN_KEY_STORAGE_NAME, 'k3y')
      render(<App />)
      const lostConnection = FakeWebSocket.latest
      act(() => lostConnection.receive({ type: 'seatGranted', sessionKey: 's3cret' }))
      act(() => lostConnection.receive(LOBBY_OF_ANNA_AND_BEN))

      act(() => lostConnection.fail())
      act(() => vi.advanceTimersByTime(RECONNECT_DELAY_MILLIS))
      act(() => FakeWebSocket.latest.open())
      act(() =>
        FakeWebSocket.latest.receive({
          type: 'signedIn',
          signInKey: null,
          username: 'marc_l',
          nickname: 'marc_l',
          avatar: null,
        }),
      )
      act(() =>
        FakeWebSocket.latest.receive({
          type: 'rejected',
          message: 'Dieser Raum ist gerade nicht verfügbar.',
        }),
      )

      expect(screen.getByRole('button', { name: 'Raum eröffnen' })).toBeInTheDocument()
      expect(screen.getByRole('alert')).toHaveTextContent('Dieser Raum ist gerade nicht verfügbar.')
    } finally {
      vi.useRealTimers()
    }
  })

  it('judges a later rejection no longer by an action whose answer has already arrived', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.receive(ROUND_BREAK_BEFORE_THE_SECOND_ROUND))
    await user.click(screen.getByRole('button', { name: 'Annehmen' }))
    act(() =>
      FakeWebSocket.latest.receive({ type: 'rejected', message: 'Das Spiel ist angehalten.' }),
    )
    act(() => FakeWebSocket.latest.receive(ROUND_OF_ANNA_AND_BEN))

    act(() =>
      FakeWebSocket.latest.receive({ type: 'rejected', message: 'Das ist gerade nicht erlaubt.' }),
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Das ist gerade nicht erlaubt.')
  })

  it('asks the server to move or remove a player when the room admin says so in the settings menu', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN_SEEN_BY_ANNA))
    await user.click(inMenu('Einstellungen'))
    await user.click(screen.getByRole('tab', { name: 'Spieler' }))

    await user.click(screen.getByRole('button', { name: 'Ben nach Rot verschieben' }))
    await user.click(screen.getByRole('button', { name: 'Ben entfernen' }))

    expect(FakeWebSocket.latest.sent).toEqual([
      { type: 'showAiProviders' },
      { type: 'movePlayer', nickname: 'Ben', team: 'RED' },
      { type: 'removePlayer', nickname: 'Ben' },
    ])
  })

  it('sends an AI key during a round and shows why the server refused it', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.receive(seenBy(ROUND_OF_ANNA_AND_BEN, 'Anna')))
    await user.click(inMenu('Einstellungen'))
    await user.click(screen.getByRole('tab', { name: 'Spieler' }))
    const provider = {
      provider: 'MISTRAL' as const,
      name: 'Mistral',
      model: 'model-b',
      keySet: false,
      inUse: false,
    }
    act(() =>
      FakeWebSocket.latest.receive({
        type: 'aiProvidersView',
        siteModelAvailable: false,
        providers: [provider],
      }),
    )

    await user.click(screen.getByRole('button', { name: 'Mistral: Schlüssel eintragen' }))
    await user.type(screen.getByLabelText('API-Schlüssel'), 'fake-key')
    await user.click(screen.getByRole('button', { name: 'Prüfen und speichern' }))

    expect(FakeWebSocket.latest.sent).toEqual([
      { type: 'showAiProviders' },
      { type: 'saveAiKey', provider: 'MISTRAL', model: 'model-b', apiKey: 'fake-key' },
    ])
    expect(screen.getByText('Mistral prüft den Schlüssel …')).toBeInTheDocument()
    act(() => FakeWebSocket.latest.receive({ type: 'rejected', message: 'Nicht angenommen.' }))
    expect(screen.queryByText('Mistral prüft den Schlüssel …')).toBeNull()
    expect(screen.getByRole('alert')).toHaveTextContent('Nicht angenommen.')
  })

  it('asks the server to change the playlist when the room admin says so in the settings menu', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() =>
      FakeWebSocket.latest.receive({
        ...LOBBY_OF_ANNA_AND_BEN_SEEN_BY_ANNA,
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
        playlist: [
          { roundType: 'testRound', settings: { points: 10 }, multiplier: 1, hidden: false },
          { roundType: 'testRound', settings: { points: 20 }, multiplier: 1, hidden: false },
        ],
      }),
    )
    await user.click(inMenu('Einstellungen'))
    await user.click(screen.getByRole('tab', { name: 'Playlist' }))

    await user.click(screen.getByRole('button', { name: 'Testrunde hinzufügen' }))
    await user.click(screen.getByRole('button', { name: 'Runde 1 nach unten' }))
    await user.selectOptions(screen.getByLabelText('Multiplikator Runde 2'), '4')
    await user.click(screen.getByRole('button', { name: 'Runde 2 entfernen' }))

    expect(FakeWebSocket.latest.sent).toEqual([
      { type: 'addPlaylistEntry', roundType: 'testRound', settings: null, position: null },
      { type: 'movePlaylistEntry', from: 0, to: 1 },
      { type: 'setMultiplier', position: 1, multiplier: 4 },
      { type: 'removePlaylistEntry', position: 1 },
    ])
  })

  it('asks the server to change the settings of a round when the room admin changes them in the settings menu', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() =>
      FakeWebSocket.latest.receive({
        ...LOBBY_OF_ANNA_AND_BEN_SEEN_BY_ANNA,
        roundTypes: TEST_ROUND_OFFERED,
        playlist: [
          { roundType: 'testRound', settings: { points: 10 }, multiplier: 1, hidden: false },
        ],
      }),
    )
    await user.click(inMenu('Einstellungen'))
    await user.click(screen.getByRole('tab', { name: 'Spiele' }))
    const section = screen.getByRole('tabpanel', { name: 'Spiele' })

    await user.clear(within(section).getByLabelText('Punkte'))
    await user.type(within(section).getByLabelText('Punkte'), '30')

    await waitFor(() =>
      expect(FakeWebSocket.latest.sent).toEqual([
        { type: 'setPlaylistEntrySettings', position: 0, settings: { points: 30 } },
      ]),
    )
  })

  it('offers the room admin to change the playlist in the settings menu again once a new evening is prepared after the result', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() =>
      FakeWebSocket.latest.receive(
        seenBy({ ...RESULT_WITH_RED_AT_30, roundTypes: TEST_ROUND_OFFERED }, 'Anna'),
      ),
    )
    await user.click(screen.getByRole('button', { name: 'Zurück in die Lobby' }))
    act(() =>
      FakeWebSocket.latest.receive({
        ...LOBBY_OF_ANNA_AND_BEN_SEEN_BY_ANNA,
        roundTypes: TEST_ROUND_OFFERED,
        playlist: RESULT_WITH_RED_AT_30.playlist,
      }),
    )

    await user.click(inMenu('Einstellungen'))
    await user.click(screen.getByRole('tab', { name: 'Playlist' }))
    await user.click(screen.getByRole('button', { name: 'Testrunde hinzufügen' }))
    await user.click(screen.getByRole('button', { name: 'Runde 1 entfernen' }))

    expect(screen.queryByText('Die Playlist steht während des Abends fest.')).toBeNull()
    expect(FakeWebSocket.latest.sent).toEqual([
      { type: 'returnToLobby' },
      { type: 'addPlaylistEntry', roundType: 'testRound', settings: null, position: null },
      { type: 'removePlaylistEntry', position: 0 },
    ])
  })

  it('shows in the lobby why the server rejected a lobby action', () => {
    render(<App />)
    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))

    act(() =>
      FakeWebSocket.latest.receive({ type: 'rejected', message: 'Das darf nur der Raum-Admin.' }),
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Das darf nur der Raum-Admin.')
  })

  it('keeps showing why the server rejected a lobby action when another change of the room arrives', () => {
    render(<App />)
    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))
    act(() =>
      FakeWebSocket.latest.receive({ type: 'rejected', message: 'Das darf nur der Raum-Admin.' }),
    )

    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))

    expect(screen.getByRole('alert')).toHaveTextContent('Das darf nur der Raum-Admin.')
  })

  it('keeps showing why the server rejected an action when another player waves', () => {
    render(<App />)
    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))
    act(() =>
      FakeWebSocket.latest.receive({ type: 'rejected', message: 'Das darf nur der Raum-Admin.' }),
    )

    act(() => FakeWebSocket.latest.receive({ type: 'waved', nickname: 'Anna', at: SERVER_TIME }))

    expect(screen.getByRole('alert')).toHaveTextContent('Das darf nur der Raum-Admin.')
  })

  it('no longer shows a rejection once the player takes the next action', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))
    act(() =>
      FakeWebSocket.latest.receive({ type: 'rejected', message: 'Das darf nur der Raum-Admin.' }),
    )

    await user.click(inMenu('Zu Rot wechseln'))

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('no longer says that the server cannot be reached once the connection is back', () => {
    vi.useFakeTimers()
    try {
      render(<App />)
      const lostConnection = FakeWebSocket.latest
      act(() => lostConnection.receive(LOBBY_OF_ANNA_AND_BEN))
      act(() => lostConnection.fail())
      fireEvent.click(inMenu('Zu Rot wechseln'))
      expect(screen.getByRole('alert')).toHaveTextContent('Keine Verbindung zum Server.')

      act(() => vi.advanceTimersByTime(RECONNECT_DELAY_MILLIS))
      act(() => FakeWebSocket.latest.open())
      act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))

      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  it('returns a device whose seat moved to another device to the start page, tells it so and forgets the seat', () => {
    const firstVisit = render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'seatGranted', sessionKey: 's3cret' }))
    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))

    act(() => FakeWebSocket.latest.receive({ type: 'seatMovedAway' }))

    expect(screen.getByRole('status')).toHaveTextContent(
      'Dein Platz ist auf ein anderes Gerät umgezogen.',
    )
    expect(screen.getByRole('button', { name: 'Raum eröffnen' })).toBeInTheDocument()
    firstVisit.unmount()
    render(<App />)
    act(() => FakeWebSocket.latest.open())
    expect(FakeWebSocket.latest.sent).toEqual([])
  })

  it('offers every player of the room an account field in the lobby and during the evening', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))
    expect(screen.getByRole('button', { name: 'Konto' })).toBeInTheDocument()

    act(() => FakeWebSocket.latest.receive(ROUND_OF_ANNA_AND_BEN))
    await user.click(screen.getByRole('button', { name: 'Konto' }))
    const dialog = screen.getByRole('dialog', { name: 'Konto' })
    await user.type(within(dialog).getByLabelText('Benutzername'), 'ben_k')
    await user.type(within(dialog).getByLabelText('Passwort'), 'geheim12')
    await user.click(within(dialog).getByRole('button', { name: 'Anmelden' }))

    expect(FakeWebSocket.latest.sent).toContainEqual({
      type: 'signIn',
      username: 'ben_k',
      password: 'geheim12',
    })
  })

  it('lets a guest with the link of a room sign in before joining and keeps a rejection out of the seat form', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'roomFound', code: 'K7PQM', look: 'pixel' }))

    await user.click(screen.getByRole('button', { name: 'Konto' }))
    const dialog = screen.getByRole('dialog', { name: 'Konto' })
    expect(within(dialog).getByRole('checkbox', { name: 'CRT-Filter' })).toBeInTheDocument()
    await user.type(within(dialog).getByLabelText('Benutzername'), 'ben_k')
    await user.type(within(dialog).getByLabelText('Passwort'), 'geheim12')
    await user.click(within(dialog).getByRole('button', { name: 'Anmelden' }))
    expect(FakeWebSocket.latest.sent).toContainEqual({
      type: 'signIn',
      username: 'ben_k',
      password: 'geheim12',
    })
    act(() => FakeWebSocket.latest.receive({ type: 'rejected', message: 'Falsches Passwort.' }))
    expect(within(dialog).getByRole('alert')).toHaveTextContent('Falsches Passwort.')

    await user.click(within(dialog).getByRole('button', { name: 'Schließen' }))
    expect(screen.getByRole('form', { name: 'Beitreten' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('puts the account field on the stage of every room view of a player', () => {
    render(<App />)
    for (const view of [
      LOBBY_OF_ANNA_AND_BEN,
      ROUND_OF_ANNA_AND_BEN,
      ROUND_BREAK_BEFORE_THE_SECOND_ROUND,
      RESULT_WITH_RED_AT_30,
    ]) {
      act(() => FakeWebSocket.latest.receive(view))
      expect(
        within(screen.getByTestId('stage')).getByRole('button', { name: 'Konto' }),
      ).toBeInTheDocument()
    }
  })

  it('returns a removed player to the start page, tells them so and forgets the seat', () => {
    const firstVisit = render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'seatGranted', sessionKey: 's3cret' }))
    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))

    act(() => FakeWebSocket.latest.receive({ type: 'removedFromRoom' }))

    expect(screen.getByRole('status')).toHaveTextContent('Du wurdest aus dem Raum entfernt.')
    expect(screen.getByRole('button', { name: 'Raum eröffnen' })).toBeInTheDocument()
    firstVisit.unmount()
    render(<App />)
    act(() => FakeWebSocket.latest.open())
    expect(FakeWebSocket.latest.sent).toEqual([])
  })

  it('returns a player of a closed room to the start page with the message that the room was closed and forgets the seat', () => {
    const firstVisit = render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'seatGranted', sessionKey: 's3cret' }))
    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))

    act(() => FakeWebSocket.latest.receive({ type: 'roomClosed' }))

    expect(screen.getByRole('status')).toHaveTextContent('Dieser Raum wurde geschlossen.')
    expect(screen.getByRole('button', { name: 'Raum eröffnen' })).toBeInTheDocument()
    firstVisit.unmount()
    render(<App />)
    act(() => FakeWebSocket.latest.open())
    expect(FakeWebSocket.latest.sent).toEqual([])
  })

  it('no longer tells a removed player about the removal once they are in a room again', () => {
    render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'removedFromRoom' }))

    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))
    act(() => FakeWebSocket.latest.receive({ type: 'roomLeft' }))

    expect(screen.getByRole('button', { name: 'Raum eröffnen' })).toBeInTheDocument()
    expect(screen.queryByTestId('round-start-band')).not.toBeInTheDocument()
  })

  it('counts down the remaining time of the server even when the clock of the device is minutes off', () => {
    vi.useFakeTimers({ now: SERVER_TIME + 7 * 60_000 })
    try {
      render(<App />)

      act(() => FakeWebSocket.latest.receive(ROUND_OF_ANNA_AND_BEN))
      expect(screen.getByRole('timer', { name: 'Restzeit' })).toHaveTextContent('15')
      act(() => vi.advanceTimersByTime(3_000))

      expect(screen.getByRole('timer', { name: 'Restzeit' })).toHaveTextContent('12')
    } finally {
      vi.useRealTimers()
    }
  })

  it('shows the result of the evening once the server reports it', () => {
    render(<App />)

    act(() =>
      FakeWebSocket.latest.receive({
        ...ROUND_OF_ANNA_AND_BEN,
        phase: 'RESULT',
        match: { ...ROUND_OF_ANNA_AND_BEN.match!, winner: 'BLUE' },
      }),
    )

    expect(screen.getByRole('heading', { name: 'Blau gewinnt' })).toBeInTheDocument()
  })

  it('tells the server when the player buzzes', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.receive(ROUND_OF_ANNA_AND_BEN))

    await user.click(screen.getByRole('button', { name: 'Buzzer' }))

    expect(FakeWebSocket.latest.sent).toEqual([{ type: 'buzz' }])
  })

  it('tells the server when the greeted player waves', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.receive(GREETING_OF_ANNA_SEEN_BY_ANNA))

    await user.click(screen.getByRole('button', { name: 'Winken' }))

    expect(FakeWebSocket.latest.sent).toEqual([{ type: 'wave' }])
  })

  it('lets the greeted figure wave once the server reports the wave', () => {
    vi.useFakeTimers({ now: SERVER_TIME })
    try {
      render(<App />)
      act(() => FakeWebSocket.latest.receive(seenBy(GREETING_OF_ANNA_SEEN_BY_ANNA, 'Ben')))

      act(() => FakeWebSocket.latest.receive({ type: 'waved', nickname: 'Anna', at: SERVER_TIME }))
      act(() => vi.advanceTimersByTime(40))

      const scene = screen.getByTestId('greeting-scene')
      expect(within(scene).getByRole('img', { name: 'Anna' })).toHaveAttribute('data-mood', 'happy')
    } finally {
      vi.useRealTimers()
    }
  })

  it('tells the server the answer that the player typed as an action in the round', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() =>
      FakeWebSocket.latest.receive({
        ...ROUND_OF_ANNA_AND_BEN,
        match: {
          ...ROUND_OF_ANNA_AND_BEN.match!,
          round: { ...ROUND_OF_ANNA_AND_BEN.match!.round!, allowedActions: ['ANSWER'] },
        },
      }),
    )

    await user.type(screen.getByRole('textbox', { name: 'Antwort' }), 'Kölner Dom')
    await user.click(screen.getByRole('button', { name: 'Abschicken' }))

    expect(FakeWebSocket.latest.sent).toEqual([
      {
        type: 'actInRound',
        action: 'ANSWER',
        text: 'Kölner Dom',
        choice: null,
        durationMillis: null,
      },
    ])
  })

  it('shows no rejection of a buzz that the server answers only after the round ended', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.receive(ROUND_OF_ANNA_AND_BEN))
    await user.click(screen.getByRole('button', { name: 'Buzzer' }))

    act(() => FakeWebSocket.latest.receive(ROUND_BREAK_BEFORE_THE_SECOND_ROUND))
    act(() =>
      FakeWebSocket.latest.receive({ type: 'rejected', message: 'Das ist gerade nicht erlaubt.' }),
    )

    expect(screen.getByRole('region', { name: 'Als Nächstes' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('no longer shows a rejection once the evening moves on to the next phase', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.receive(ROUND_BREAK_BEFORE_THE_SECOND_ROUND))
    await user.click(screen.getByRole('button', { name: 'Annehmen' }))
    act(() =>
      FakeWebSocket.latest.receive({ type: 'rejected', message: 'Das Spiel ist angehalten.' }),
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Das Spiel ist angehalten.')

    act(() => FakeWebSocket.latest.receive(RESULT_WITH_RED_AT_30))

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows the round break once the server reports it and tells the server when the player is ready', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.receive(ROUND_BREAK_BEFORE_THE_SECOND_ROUND))

    await user.click(screen.getByRole('button', { name: 'Annehmen' }))

    expect(screen.getByRole('region', { name: 'Als Nächstes' })).toHaveTextContent('Runde 2 von 2')
    expect(FakeWebSocket.latest.sent).toEqual([{ type: 'acceptAnnouncement' }])
  })

  it('asks the server to lead everyone back into the lobby when the room admin says so', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.receive(seenBy(RESULT_WITH_RED_AT_30, 'Anna')))

    await user.click(screen.getByRole('button', { name: 'Zurück in die Lobby' }))

    expect(FakeWebSocket.latest.sent).toEqual([{ type: 'returnToLobby' }])
  })

  it('asks the server to intervene in the running round when the room admin says so', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.receive(seenBy(ROUND_OF_ANNA_AND_BEN, 'Anna')))

    await user.click(inMenu('Anhalten'))
    await user.click(inMenu('Runde überspringen'))
    await user.click(inMenu('Einstellungen'))
    await user.click(screen.getByRole('tab', { name: 'Punkte' }))
    await user.selectOptions(screen.getByLabelText('Team'), 'Blau')
    await user.type(screen.getByLabelText('Punkte dazu (+) oder ab (−)'), '-25')
    await user.click(screen.getByRole('button', { name: 'Korrigieren' }))
    await user.click(screen.getByRole('tab', { name: 'Spieler' }))
    await user.click(screen.getByRole('button', { name: 'Ben entfernen' }))

    expect(FakeWebSocket.latest.sent).toEqual([
      { type: 'pauseMatch' },
      { type: 'skipRound' },
      { type: 'correctScore', team: 'BLUE', amount: -25 },
      { type: 'showAiProviders' },
      { type: 'removePlayer', nickname: 'Ben' },
    ])
  })

  it('shows the room admin during a round why the server rejected an intervention', () => {
    render(<App />)
    act(() => FakeWebSocket.latest.receive(seenBy(ROUND_OF_ANNA_AND_BEN, 'Anna')))

    act(() =>
      FakeWebSocket.latest.receive({
        type: 'rejected',
        message: 'Der Punktestand muss danach zwischen 0 und 99 999 liegen.',
      }),
    )

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Der Punktestand muss danach zwischen 0 und 99 999 liegen.',
    )
  })

  it('asks the server to resume and to move a player when the room admin says so in the round break', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() =>
      FakeWebSocket.latest.receive(
        seenBy(
          {
            ...ROUND_BREAK_BEFORE_THE_SECOND_ROUND,
            match: {
              ...ROUND_BREAK_BEFORE_THE_SECOND_ROUND.match!,
              pause: {
                since: SERVER_TIME,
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
            },
          },
          'Anna',
        ),
      ),
    )

    const pause = within(screen.getByRole('region', { name: 'Pause' }))
    await user.click(pause.getByRole('button', { name: 'Fortsetzen' }))
    await user.click(inMenu('Einstellungen', screen.getByRole('region', { name: 'Pause' })))
    await user.click(screen.getByRole('tab', { name: 'Spieler' }))
    await user.click(screen.getByRole('button', { name: 'Ben nach Rot verschieben' }))

    expect(FakeWebSocket.latest.sent).toEqual([
      { type: 'resumeMatch' },
      { type: 'showAiProviders' },
      { type: 'movePlayer', nickname: 'Ben', team: 'RED' },
    ])
  })

  it('shows the page of a new phase of the evening from its top', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    render(<App />)
    act(() => FakeWebSocket.latest.receive(seenBy(LOBBY_OF_ANNA_AND_BEN, 'Anna')))
    scrollTo.mockClear()

    act(() => FakeWebSocket.latest.receive(seenBy(ROUND_OF_ANNA_AND_BEN, 'Anna')))

    expect(scrollTo).toHaveBeenCalledExactlyOnceWith(0, 0)
    scrollTo.mockRestore()
  })

  it('plays no show moment when a view arrives without an effect, as after reconnecting', () => {
    vi.useFakeTimers()
    try {
      render(<App />)
      const lostConnection = FakeWebSocket.latest
      act(() => lostConnection.receive(ROUND_OF_ANNA_AND_BEN))
      act(() => lostConnection.fail())
      act(() => vi.advanceTimersByTime(RECONNECT_DELAY_MILLIS))
      act(() => FakeWebSocket.latest.open())

      act(() => FakeWebSocket.latest.receive(RESULT_WITH_RED_AT_30))

      expect(scoreShown('30')).not.toHaveClass('motion-safe:animate-pop')
      expect(screen.queryByTestId('shockwave')).not.toBeInTheDocument()
      expect(screen.queryByTestId('confetti')).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  it('pops the score of the team the server reports a change for', () => {
    render(<App />)
    act(() => FakeWebSocket.latest.receive(RESULT_WITH_RED_AT_30))

    act(() => FakeWebSocket.latest.receive({ type: 'scoreChanged', team: 'RED', points: 30 }))

    expect(scoreShown('30')).toHaveClass('motion-safe:animate-pop')
    expect(scoreShown('0')).not.toHaveClass('motion-safe:animate-pop')
  })

  it('tells a player about a correction of the score when the server reports it', () => {
    render(<App />)
    act(() => FakeWebSocket.latest.receive(ROUND_OF_ANNA_AND_BEN))

    act(() => FakeWebSocket.latest.receive({ type: 'scoreCorrected', team: 'RED', amount: 20 }))

    expect(correctionNotice()).toHaveTextContent('Punkte korrigiert: Rot +20')
  })

  it('tells a spectator view about a correction of the score in large', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'roomFound', code: 'K7PQM', look: 'pixel' }))
    await user.click(screen.getByRole('button', { name: 'Zuschauen' }))
    act(() => FakeWebSocket.latest.receive(seenBy(ROUND_OF_ANNA_AND_BEN, 'nobody')))

    act(() => FakeWebSocket.latest.receive({ type: 'scoreCorrected', team: 'BLUE', amount: -20 }))

    expect(correctionNotice()).toHaveTextContent('Punkte korrigiert: Blau −20')
    expect(correctionNotice()).toHaveClass('lg:text-5xl')
  })

  it('shows no notice of a correction again after connecting anew', () => {
    vi.useFakeTimers()
    try {
      render(<App />)
      act(() => FakeWebSocket.latest.receive(ROUND_OF_ANNA_AND_BEN))
      act(() => FakeWebSocket.latest.receive({ type: 'scoreCorrected', team: 'RED', amount: 20 }))
      act(() => vi.advanceTimersByTime(4_000))
      act(() => FakeWebSocket.latest.fail())
      act(() => vi.advanceTimersByTime(RECONNECT_DELAY_MILLIS))
      act(() => FakeWebSocket.latest.open())

      act(() => FakeWebSocket.latest.receive(ROUND_OF_ANNA_AND_BEN))

      expect(correctionNotice()).toBeUndefined()
    } finally {
      vi.useRealTimers()
    }
  })

  it('lets the announcement of the first buzzer pop when the server reports the buzz', () => {
    render(<App />)
    act(() => FakeWebSocket.latest.receive(ROUND_WON_BY_ANNA))

    act(() =>
      FakeWebSocket.latest.receive({
        type: 'roundEffect',
        roundType: 'testRound',
        effect: { type: 'buzzed', player: 'Anna' },
      }),
    )

    expect(screen.getByText('Anna war zuerst')).toHaveClass('motion-safe:animate-pop')
  })

  it('sends a shockwave out of the buzzer when the server reports the buzz that ended the round', () => {
    render(<App />)
    act(() => FakeWebSocket.latest.receive(RESULT_WITH_RED_AT_30))

    act(() =>
      FakeWebSocket.latest.receive({
        type: 'roundEffect',
        roundType: 'testRound',
        effect: { type: 'buzzed', player: 'Anna' },
      }),
    )

    expect(screen.getByTestId('shockwave')).toBeInTheDocument()
  })

  it('lets confetti rain on the result when the server reports the end of the evening', () => {
    render(<App />)
    act(() => FakeWebSocket.latest.receive(RESULT_WITH_RED_AT_30))

    act(() => FakeWebSocket.latest.receive({ type: 'eveningFinished', winner: 'RED' }))

    expect(screen.getByTestId('confetti')).toBeInTheDocument()
  })

  it('lets the confetti fall on when the room admin leads everyone back into the lobby meanwhile', () => {
    render(<App />)
    act(() => FakeWebSocket.latest.receive(RESULT_WITH_RED_AT_30))
    act(() => FakeWebSocket.latest.receive({ type: 'eveningFinished', winner: 'RED' }))

    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))

    expect(screen.getByRole('region', { name: 'Team Rot' })).toBeInTheDocument()
    expect(screen.getByTestId('confetti')).toBeInTheDocument()
  })

  it('plays the show moments on a spectator view as on the phones', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'roomFound', code: 'K7PQM', look: 'pixel' }))
    await user.click(screen.getByRole('button', { name: 'Zuschauen' }))
    act(() => FakeWebSocket.latest.receive(seenBy(RESULT_WITH_RED_AT_30, 'nobody')))

    act(() => FakeWebSocket.latest.receive({ type: 'scoreChanged', team: 'RED', points: 30 }))
    act(() =>
      FakeWebSocket.latest.receive({
        type: 'roundEffect',
        roundType: 'testRound',
        effect: { type: 'buzzed', player: 'Anna' },
      }),
    )

    act(() => FakeWebSocket.latest.receive({ type: 'eveningFinished', winner: 'RED' }))

    expect(scoreShown('30')).toHaveClass('motion-safe:animate-pop')
    expect(screen.getByTestId('shockwave')).toBeInTheDocument()
    expect(screen.getByTestId('confetti')).toBeInTheDocument()
  })

  it('lets the figure of a player who joins while the lobby is shown jump onto the podium', () => {
    render(<App />)
    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))

    act(() => FakeWebSocket.latest.receive(LOBBY_AFTER_CLEO_JOINED))

    expect(motionOf('Cleo')).toHaveClass('motion-safe:animate-avatar-jump')
    expect(motionOf('Anna')).not.toHaveClass('motion-safe:animate-avatar-jump')
    expect(motionOf('Ben')).not.toHaveClass('motion-safe:animate-avatar-jump')
  })

  it('lets no figure jump when the page is loaded again into a lobby with players', () => {
    const firstVisit = render(<App />)
    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))
    act(() => FakeWebSocket.latest.receive(LOBBY_AFTER_CLEO_JOINED))
    firstVisit.unmount()

    render(<App />)
    act(() => FakeWebSocket.latest.receive(LOBBY_AFTER_CLEO_JOINED))

    for (const nickname of ['Anna', 'Ben', 'Cleo']) {
      expect(motionOf(nickname)).not.toHaveClass('motion-safe:animate-avatar-jump')
    }
  })

  it('lets no figure jump when the view after reconnecting shows a player who joined meanwhile', () => {
    vi.useFakeTimers()
    try {
      render(<App />)
      const lostConnection = FakeWebSocket.latest
      act(() => lostConnection.receive(LOBBY_OF_ANNA_AND_BEN))
      act(() => lostConnection.fail())
      act(() => vi.advanceTimersByTime(RECONNECT_DELAY_MILLIS))

      act(() => FakeWebSocket.latest.open())
      act(() => FakeWebSocket.latest.receive(LOBBY_AFTER_CLEO_JOINED))

      expect(motionOf('Cleo')).not.toHaveClass('motion-safe:animate-avatar-jump')
    } finally {
      vi.useRealTimers()
    }
  })

  it('lets no figure jump when the first view of another room arrives after leaving a room', () => {
    render(<App />)
    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))
    act(() => FakeWebSocket.latest.receive({ type: 'roomLeft' }))

    act(() =>
      FakeWebSocket.latest.receive({
        ...LOBBY_AFTER_CLEO_JOINED,
        code: 'Z3XWV',
      }),
    )

    expect(motionOf('Cleo')).not.toHaveClass('motion-safe:animate-avatar-jump')
  })

  it('lets the announcement of the round pop when the round starts', () => {
    render(<App />)
    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))

    act(() => FakeWebSocket.latest.receive(ROUND_OF_ANNA_AND_BEN))

    expect(screen.getByText('Runde 1 von 1').parentElement).toHaveClass('motion-safe:animate-pop')
  })

  it('lets the announcement of the round not pop when the page is loaded again during the round', () => {
    render(<App />)

    act(() => FakeWebSocket.latest.receive(ROUND_OF_ANNA_AND_BEN))

    expect(screen.getByText('Runde 1 von 1')).not.toHaveClass('motion-safe:animate-pop')
  })

  it('announces the round with a band once the server reports its start', () => {
    render(<App />)
    act(() => FakeWebSocket.latest.receive(ROUND_OF_ANNA_AND_BEN))

    act(() => FakeWebSocket.latest.receive({ type: 'roundStarted', number: 1, count: 1 }))

    expect(screen.getByTestId('round-start-band')).toHaveTextContent('RUNDE 1 von 1')
  })

  it('announces the round with a band even when the next view arrives before a slow device has drawn the start', () => {
    render(<App />)
    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))

    act(() => {
      FakeWebSocket.latest.receive(ROUND_OF_ANNA_AND_BEN)
      FakeWebSocket.latest.receive({ type: 'roundStarted', number: 1, count: 1 })
      FakeWebSocket.latest.receive(ROUND_OF_ANNA_AND_BEN)
    })

    expect(screen.getByTestId('round-start-band')).toHaveTextContent('RUNDE 1 von 1')
  })

  it('shows the wave of a buzz even when the next view arrives before a slow device has drawn it', () => {
    render(<App />)
    act(() => FakeWebSocket.latest.receive(ROUND_OF_ANNA_AND_BEN))

    act(() => {
      FakeWebSocket.latest.receive({
        type: 'roundEffect',
        roundType: 'testRound',
        effect: { type: 'buzzed', player: 'Ben' },
      })
      FakeWebSocket.latest.receive(ROUND_OF_ANNA_AND_BEN)
    })

    expect(screen.getByTestId('shockwave')).toBeInTheDocument()
  })

  it('shows no band of the round start when the page is loaded again during the round', () => {
    render(<App />)

    act(() => FakeWebSocket.latest.receive(ROUND_OF_ANNA_AND_BEN))

    expect(screen.queryByTestId('round-start-band')).not.toBeInTheDocument()
  })

  it('announces the round with a band on a spectator view as on the phones', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'roomFound', code: 'K7PQM', look: 'pixel' }))
    await user.click(screen.getByRole('button', { name: 'Zuschauen' }))
    act(() => FakeWebSocket.latest.receive(seenBy(ROUND_OF_ANNA_AND_BEN, 'nobody')))

    act(() => FakeWebSocket.latest.receive({ type: 'roundStarted', number: 1, count: 1 }))

    expect(screen.getByTestId('round-start-band')).toHaveTextContent('RUNDE 1 von 1')
  })

  it('shortens the time bar by the time of the server even when the clock of the device is minutes off', () => {
    vi.useFakeTimers({ now: SERVER_TIME - 7 * 60_000 })
    try {
      render(<App />)

      act(() => FakeWebSocket.latest.receive(ROUND_OF_ANNA_AND_BEN))
      expect(screen.getByRole('progressbar', { name: 'Zeitbalken' })).toHaveAttribute(
        'aria-valuenow',
        '75',
      )
      act(() => vi.advanceTimersByTime(3_000))

      expect(screen.getByRole('progressbar', { name: 'Zeitbalken' })).toHaveAttribute(
        'aria-valuenow',
        '60',
      )
    } finally {
      vi.useRealTimers()
    }
  })

  it('signs in as site admin in the admin area with the secret and then shows the overview of the rooms', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/admin')
    render(<App />)

    await user.type(screen.getByLabelText('Geheimnis'), 'Sesam öffne dich')
    await user.click(screen.getByRole('button', { name: 'Anmelden' }))
    expect(FakeWebSocket.latest.sent).toEqual([
      { type: 'signInAsSiteAdmin', secret: 'Sesam öffne dich' },
    ])
    act(() =>
      FakeWebSocket.latest.receive({ type: 'roomOverview', signedInAs: null, rooms: [ROOM_K7PQM] }),
    )

    expect(screen.getByRole('heading', { name: 'Räume' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Raum K7PQM' })).toBeInTheDocument()
    expect(screen.queryByLabelText('Geheimnis')).not.toBeInTheDocument()
  })

  it('stays at the sign-in of the admin area and shows the reason when the server rejects the secret', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/admin')
    render(<App />)
    await user.type(screen.getByLabelText('Geheimnis'), 'falsch')
    await user.click(screen.getByRole('button', { name: 'Anmelden' }))

    act(() =>
      FakeWebSocket.latest.receive({ type: 'rejected', message: 'Das Geheimnis stimmt nicht.' }),
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Das Geheimnis stimmt nicht.')
    expect(screen.getByLabelText('Geheimnis')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Räume' })).not.toBeInTheDocument()
  })

  it('shows a room opened meanwhile in the overview of the admin area without loading the page again', () => {
    window.history.replaceState(null, '', '/admin')
    render(<App />)
    act(() =>
      FakeWebSocket.latest.receive({ type: 'roomOverview', signedInAs: null, rooms: [ROOM_K7PQM] }),
    )

    act(() =>
      FakeWebSocket.latest.receive({
        type: 'roomOverview',
        signedInAs: null,
        rooms: [ROOM_K7PQM, { ...ROOM_K7PQM, code: 'ZX3RT' }],
      }),
    )

    expect(screen.getByRole('region', { name: 'Raum ZX3RT' })).toBeInTheDocument()
  })

  it('signs in again with the account of the super admin after a lost connection', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    try {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
      window.history.replaceState(null, '', '/admin')
      render(<App />)
      await user.type(screen.getByLabelText('Benutzername'), 'anna')
      await user.type(screen.getByLabelText('Passwort'), 'geheim12')
      await user.click(screen.getByRole('button', { name: 'Mit Konto anmelden' }))
      const signIn = { type: 'signInAsSuperAdmin', username: 'anna', password: 'geheim12' }
      expect(FakeWebSocket.latest.sent).toEqual([signIn])
      act(() => FakeWebSocket.latest.receive({ type: 'siteAdminSignedIn', key: 'adm1n' }))
      act(() =>
        FakeWebSocket.latest.receive({ type: 'roomOverview', signedInAs: 'anna', rooms: [] }),
      )
      expect(screen.getByText('Angemeldet als anna')).toBeInTheDocument()

      act(() => FakeWebSocket.latest.close())
      act(() => void vi.advanceTimersByTime(5_000))
      act(() => FakeWebSocket.latest.open())

      expect(FakeWebSocket.latest.sent).toContainEqual({ type: 'resumeSiteAdmin', key: 'adm1n' })
    } finally {
      vi.useRealTimers()
    }
  })

  it('leads back to the sign-in once the access to the admin area ends and shows no late overview', () => {
    window.history.replaceState(null, '', '/admin')
    render(<App />)
    const overview: RoomOverview = {
      type: 'roomOverview',
      signedInAs: 'anna',
      rooms: [ROOM_K7PQM],
    }
    act(() => FakeWebSocket.latest.receive(overview))

    act(() => FakeWebSocket.latest.receive({ type: 'siteAdminSignedOut' }))
    act(() => FakeWebSocket.latest.receive(overview))

    expect(screen.getByLabelText('Geheimnis')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Dein Zugang zum Admin-Bereich ist beendet.',
    )
    expect(screen.queryByRole('region', { name: 'Raum K7PQM' })).not.toBeInTheDocument()
  })

  it('returns to the admin area with the key of an earlier visit and forgets the key once the access has ended', () => {
    window.localStorage.setItem('friendsduel.siteAdminKey', 'adm1n')
    window.history.replaceState(null, '', '/admin')
    render(<App />)
    act(() => FakeWebSocket.latest.open())
    expect(FakeWebSocket.latest.sent).toContainEqual({ type: 'resumeSiteAdmin', key: 'adm1n' })

    act(() => FakeWebSocket.latest.receive({ type: 'roomOverview', signedInAs: null, rooms: [] }))
    expect(screen.getByRole('heading', { name: 'Räume' })).toBeInTheDocument()

    act(() => FakeWebSocket.latest.receive({ type: 'siteAdminSignedOut' }))
    expect(screen.getByLabelText('Geheimnis')).toBeInTheDocument()
    expect(window.localStorage.getItem('friendsduel.siteAdminKey')).toBeNull()
  })

  it('signs out of the admin area without a warning', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/admin')
    render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'roomOverview', signedInAs: null, rooms: [] }))

    await user.click(screen.getByRole('button', { name: 'Abmelden' }))
    expect(FakeWebSocket.latest.sent).toContainEqual({ type: 'signOutAsSiteAdmin' })
    act(() => FakeWebSocket.latest.receive({ type: 'siteAdminSignedOut' }))

    expect(screen.getByLabelText('Geheimnis')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('keeps an announcement on the phone until it is closed, but lets a notice about help go by itself', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    try {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
      render(<App />)
      act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))
      const receive = (text: string, announcement: boolean) =>
        act(() => FakeWebSocket.latest.receive({ type: 'noticeFromSiteAdmin', text, announcement }))

      receive('Der Super-Admin hat Ben zum Raum-Admin gemacht.', false)
      expect(screen.getByRole('status', { name: 'Hinweis' })).toHaveTextContent(
        'Ben zum Raum-Admin',
      )
      act(() => void vi.advanceTimersByTime(8_000))
      expect(screen.queryByRole('status', { name: 'Hinweis' })).not.toBeInTheDocument()

      receive('Um 23 Uhr startet der Server kurz neu.', true)
      act(() => void vi.advanceTimersByTime(60_000))
      const announcement = screen.getByRole('status', { name: 'Durchsage' })
      expect(announcement).toHaveTextContent('Um 23 Uhr startet der Server kurz neu.')
      await user.click(within(announcement).getByRole('button', { name: 'Schließen' }))
      expect(announcement).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  it('hides an announcement on the spectator view after half a minute', () => {
    vi.useFakeTimers()
    try {
      window.history.replaceState(null, '', '/r/K7PQM/zuschauen')
      render(<App />)
      act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN))
      act(() =>
        FakeWebSocket.latest.receive({
          type: 'noticeFromSiteAdmin',
          text: 'Gleich Neustart',
          announcement: true,
        }),
      )
      const announcement = screen.getByRole('status', { name: 'Durchsage' })
      expect(within(announcement).queryByRole('button')).not.toBeInTheDocument()
      act(() => void vi.advanceTimersByTime(29_000))
      expect(announcement).toBeInTheDocument()
      act(() => void vi.advanceTimersByTime(1_000))
      expect(announcement).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  it('asks the server to close a room once the site admin confirms it in the admin area', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/admin')
    render(<App />)
    act(() =>
      FakeWebSocket.latest.receive({ type: 'roomOverview', signedInAs: null, rooms: [ROOM_K7PQM] }),
    )
    const room = screen.getByRole('region', { name: 'Raum K7PQM' })

    await user.click(within(room).getByRole('button', { name: 'Schließen' }))
    await user.click(within(room).getByRole('button', { name: 'Ja, schließen' }))

    expect(FakeWebSocket.latest.sent).toEqual([
      { type: 'showServerStatus' },
      { type: 'showAccounts' },
      { type: 'showSiteSettings' },
      { type: 'showReports' },
      { type: 'closeRoom', code: 'K7PQM' },
    ])
  })

  it('asks the server for the accounts once signed in as site admin and shows them in the admin area', () => {
    window.history.replaceState(null, '', '/admin')
    render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'roomOverview', signedInAs: null, rooms: [] }))
    openArea('Konten')
    expect(FakeWebSocket.latest.sent).toEqual([
      { type: 'showServerStatus' },
      { type: 'showAccounts' },
      { type: 'showSiteSettings' },
      { type: 'showReports' },
    ])

    act(() => FakeWebSocket.latest.receive({ type: 'accountOverview', accounts: [MARC_L] }))

    expect(screen.getByRole('region', { name: 'Konto marc_l' })).toHaveTextContent('Marc')
  })

  it('asks the server for the settings once signed in as site admin and switches the test round there', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/admin')
    render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'roomOverview', signedInAs: null, rooms: [] }))
    openArea('Spiele')
    expect(FakeWebSocket.latest.sent).toContainEqual({ type: 'showSiteSettings' })
    act(() =>
      FakeWebSocket.latest.receive({
        type: 'siteSettingsView',
        tmdbApiKeySet: false,
        testRoundEnabled: false,
        musicQuizEnabled: false,
        languageModelUrl: null,
        languageModelName: null,
        languageModelKeySet: false,
        thinkingBotsEnabled: false,
        maintenance: false,
        games: [],
      }),
    )

    await user.click(screen.getByRole('switch', { name: 'Testrunde' }))
    expect(FakeWebSocket.latest.sent.at(-1)).toEqual({ type: 'switchTestRound', enabled: true })
    act(() =>
      FakeWebSocket.latest.receive({
        type: 'siteSettingsView',
        tmdbApiKeySet: false,
        testRoundEnabled: true,
        musicQuizEnabled: false,
        languageModelUrl: null,
        languageModelName: null,
        languageModelKeySet: false,
        thinkingBotsEnabled: false,
        maintenance: false,
        games: [],
      }),
    )

    expect(screen.getByRole('switch', { name: 'Testrunde' })).toBeChecked()
  })

  it('saves and removes the TMDB key in the admin area and shows the settings the server answers with', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/admin')
    render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'roomOverview', signedInAs: null, rooms: [] }))
    openArea('Einstellungen')
    act(() =>
      FakeWebSocket.latest.receive({
        type: 'siteSettingsView',
        tmdbApiKeySet: false,
        testRoundEnabled: false,
        musicQuizEnabled: false,
        languageModelUrl: null,
        languageModelName: null,
        languageModelKeySet: false,
        thinkingBotsEnabled: false,
        maintenance: false,
        games: [],
      }),
    )

    await user.type(screen.getByLabelText('TMDB-API-Schlüssel'), '0123456789abcdef')
    await user.click(screen.getByRole('button', { name: 'Speichern' }))
    expect(FakeWebSocket.latest.sent.at(-1)).toEqual({
      type: 'saveTmdbApiKey',
      apiKey: '0123456789abcdef',
    })
    act(() =>
      FakeWebSocket.latest.receive({
        type: 'siteSettingsView',
        tmdbApiKeySet: true,
        testRoundEnabled: false,
        musicQuizEnabled: false,
        languageModelUrl: null,
        languageModelName: null,
        languageModelKeySet: false,
        thinkingBotsEnabled: false,
        maintenance: false,
        games: [],
      }),
    )
    expect(screen.getByRole('region', { name: 'Einstellungen' })).toHaveTextContent(
      'TMDB-Schlüssel eingerichtet',
    )

    await user.click(screen.getByRole('button', { name: 'Entfernen' }))

    expect(FakeWebSocket.latest.sent.at(-1)).toEqual({ type: 'removeTmdbApiKey' })
  })

  it('sets a new password for an account in the admin area and says so once the server answers', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/admin')
    render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'roomOverview', signedInAs: null, rooms: [] }))
    openArea('Konten')
    act(() => FakeWebSocket.latest.receive({ type: 'accountOverview', accounts: [MARC_L] }))
    const account = screen.getByRole('region', { name: 'Konto marc_l' })
    await user.click(within(account).getByRole('button', { name: 'Passwort zurücksetzen' }))
    await user.type(within(account).getByLabelText('Neues Passwort'), 'neues-pw9')
    await user.click(within(account).getByRole('button', { name: 'Festlegen' }))
    expect(FakeWebSocket.latest.sent).toContainEqual({
      type: 'resetPassword',
      username: 'marc_l',
      newPassword: 'neues-pw9',
    })

    act(() => FakeWebSocket.latest.receive({ type: 'accountOverview', accounts: [MARC_L] }))

    expect(screen.getByRole('status')).toHaveTextContent(
      'Das neue Passwort von marc_l gilt. Alle Geräte des Kontos sind abgemeldet.',
    )
  })

  it('deletes an account in the admin area once confirmed and says so once the server answers', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/admin')
    render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'roomOverview', signedInAs: null, rooms: [] }))
    openArea('Konten')
    act(() => FakeWebSocket.latest.receive({ type: 'accountOverview', accounts: [MARC_L] }))
    const account = screen.getByRole('region', { name: 'Konto marc_l' })
    await user.click(within(account).getByRole('button', { name: 'Löschen' }))
    await user.click(within(account).getByRole('button', { name: 'Ja, löschen' }))
    expect(FakeWebSocket.latest.sent).toContainEqual({ type: 'deleteAccount', username: 'marc_l' })

    act(() => FakeWebSocket.latest.receive({ type: 'accountOverview', accounts: [] }))

    expect(screen.getByRole('status')).toHaveTextContent('Das Konto marc_l ist gelöscht.')
    expect(screen.queryByRole('region', { name: 'Konto marc_l' })).not.toBeInTheDocument()
  })

  it('tells nothing about a new password the server rejected once the accounts arrive anew', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/admin')
    render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'roomOverview', signedInAs: null, rooms: [] }))
    openArea('Konten')
    act(() => FakeWebSocket.latest.receive({ type: 'accountOverview', accounts: [MARC_L] }))
    const account = screen.getByRole('region', { name: 'Konto marc_l' })
    await user.click(within(account).getByRole('button', { name: 'Passwort zurücksetzen' }))
    await user.click(within(account).getByRole('button', { name: 'Festlegen' }))
    act(() =>
      FakeWebSocket.latest.receive({
        type: 'rejected',
        message: 'Das Passwort muss mindestens 8 Zeichen lang sein.',
      }),
    )

    act(() => FakeWebSocket.latest.receive({ type: 'accountOverview', accounts: [MARC_L] }))

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('no longer tells about an earlier new password once the site admin starts the next account action', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/admin')
    render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'roomOverview', signedInAs: null, rooms: [] }))
    openArea('Konten')
    act(() => FakeWebSocket.latest.receive({ type: 'accountOverview', accounts: [MARC_L] }))
    const account = screen.getByRole('region', { name: 'Konto marc_l' })
    await user.click(within(account).getByRole('button', { name: 'Passwort zurücksetzen' }))
    await user.type(within(account).getByLabelText('Neues Passwort'), 'neues-pw9')
    await user.click(within(account).getByRole('button', { name: 'Festlegen' }))
    act(() => FakeWebSocket.latest.receive({ type: 'accountOverview', accounts: [MARC_L] }))
    await user.click(within(account).getByRole('button', { name: 'Löschen' }))

    await user.click(within(account).getByRole('button', { name: 'Ja, löschen' }))
    act(() =>
      FakeWebSocket.latest.receive({ type: 'rejected', message: 'Dieses Konto gibt es nicht.' }),
    )

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(within(account).getByRole('alert')).toHaveTextContent('Dieses Konto gibt es nicht.')
  })

  it('keeps showing why a new password was rejected when the overview of the rooms changes meanwhile', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/admin')
    render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'roomOverview', signedInAs: null, rooms: [] }))
    openArea('Konten')
    act(() => FakeWebSocket.latest.receive({ type: 'accountOverview', accounts: [MARC_L] }))
    const account = screen.getByRole('region', { name: 'Konto marc_l' })
    await user.click(within(account).getByRole('button', { name: 'Passwort zurücksetzen' }))
    await user.click(within(account).getByRole('button', { name: 'Festlegen' }))
    act(() =>
      FakeWebSocket.latest.receive({
        type: 'rejected',
        message: 'Das Passwort muss mindestens 8 Zeichen lang sein.',
      }),
    )

    act(() =>
      FakeWebSocket.latest.receive({ type: 'roomOverview', signedInAs: null, rooms: [ROOM_K7PQM] }),
    )

    expect(within(account).getByRole('alert')).toHaveTextContent(
      'Das Passwort muss mindestens 8 Zeichen lang sein.',
    )
  })

  it('no longer says in the admin area that the server cannot be reached once the connection is back', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/admin')
    render(<App />)
    act(() =>
      FakeWebSocket.latest.receive({ type: 'roomOverview', signedInAs: null, rooms: [ROOM_K7PQM] }),
    )
    act(() => FakeWebSocket.latest.fail())
    const room = screen.getByRole('region', { name: 'Raum K7PQM' })
    await user.click(within(room).getByRole('button', { name: 'Schließen' }))
    await user.click(within(room).getByRole('button', { name: 'Ja, schließen' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Keine Verbindung zum Server.')
    vi.useFakeTimers()
    try {
      act(() => vi.advanceTimersByTime(RECONNECT_DELAY_MILLIS))

      act(() => FakeWebSocket.latest.open())

      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  it('connects again by itself after losing the connection and signs in again as site admin', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/admin')
    render(<App />)
    await user.type(screen.getByLabelText('Geheimnis'), 'Sesam öffne dich')
    await user.click(screen.getByRole('button', { name: 'Anmelden' }))
    act(() => FakeWebSocket.latest.receive({ type: 'siteAdminSignedIn', key: 'adm1n' }))
    act(() =>
      FakeWebSocket.latest.receive({ type: 'roomOverview', signedInAs: null, rooms: [ROOM_K7PQM] }),
    )
    vi.useFakeTimers()
    try {
      const lostConnection = FakeWebSocket.latest
      act(() => lostConnection.fail())
      act(() => vi.advanceTimersByTime(RECONNECT_DELAY_MILLIS))
      act(() => FakeWebSocket.latest.open())

      expect(FakeWebSocket.latest).not.toBe(lostConnection)
      expect(FakeWebSocket.latest.sent).toContainEqual({ type: 'resumeSiteAdmin', key: 'adm1n' })
      expect(screen.getByRole('region', { name: 'Raum K7PQM' })).toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  it('asks the server for the settings again once signed in again after a lost connection and allows saving the key again', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/admin')
    render(<App />)
    await user.type(screen.getByLabelText('Geheimnis'), 'Sesam öffne dich')
    await user.click(screen.getByRole('button', { name: 'Anmelden' }))
    act(() => FakeWebSocket.latest.receive({ type: 'siteAdminSignedIn', key: 'adm1n' }))
    act(() => FakeWebSocket.latest.receive({ type: 'roomOverview', signedInAs: null, rooms: [] }))
    openArea('Einstellungen')
    act(() =>
      FakeWebSocket.latest.receive({
        type: 'siteSettingsView',
        tmdbApiKeySet: false,
        testRoundEnabled: false,
        musicQuizEnabled: false,
        languageModelUrl: null,
        languageModelName: null,
        languageModelKeySet: false,
        thinkingBotsEnabled: false,
        maintenance: false,
        games: [],
      }),
    )
    await user.type(screen.getByLabelText('TMDB-API-Schlüssel'), '0123456789abcdef')
    await user.click(screen.getByRole('button', { name: 'Speichern' }))
    vi.useFakeTimers()
    try {
      act(() => FakeWebSocket.latest.fail())
      act(() => vi.advanceTimersByTime(RECONNECT_DELAY_MILLIS))
      act(() => FakeWebSocket.latest.open())

      act(() => FakeWebSocket.latest.receive({ type: 'roomOverview', signedInAs: null, rooms: [] }))

      expect(FakeWebSocket.latest.sent).toContainEqual({ type: 'showSiteSettings' })
      expect(screen.getByRole('button', { name: 'Speichern' })).toBeEnabled()
    } finally {
      vi.useRealTimers()
    }
  })

  it('tells nothing about a new password that could not be sent once the accounts arrive after reconnecting', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/admin')
    render(<App />)
    await user.type(screen.getByLabelText('Geheimnis'), 'Sesam öffne dich')
    await user.click(screen.getByRole('button', { name: 'Anmelden' }))
    act(() => FakeWebSocket.latest.receive({ type: 'siteAdminSignedIn', key: 'adm1n' }))
    act(() => FakeWebSocket.latest.receive({ type: 'roomOverview', signedInAs: null, rooms: [] }))
    openArea('Konten')
    act(() => FakeWebSocket.latest.receive({ type: 'accountOverview', accounts: [MARC_L] }))
    act(() => FakeWebSocket.latest.fail())
    const account = screen.getByRole('region', { name: 'Konto marc_l' })
    await user.click(within(account).getByRole('button', { name: 'Passwort zurücksetzen' }))
    await user.type(within(account).getByLabelText('Neues Passwort'), 'neues-pw9')
    await user.click(within(account).getByRole('button', { name: 'Festlegen' }))
    vi.useFakeTimers()
    try {
      act(() => vi.advanceTimersByTime(RECONNECT_DELAY_MILLIS))
      act(() => FakeWebSocket.latest.open())
      act(() => FakeWebSocket.latest.receive({ type: 'roomOverview', signedInAs: null, rooms: [] }))

      act(() => FakeWebSocket.latest.receive({ type: 'accountOverview', accounts: [MARC_L] }))

      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  it('tells nothing about a deletion left unanswered by a lost connection once the accounts arrive after reconnecting', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/admin')
    render(<App />)
    await user.type(screen.getByLabelText('Geheimnis'), 'Sesam öffne dich')
    await user.click(screen.getByRole('button', { name: 'Anmelden' }))
    act(() => FakeWebSocket.latest.receive({ type: 'roomOverview', signedInAs: null, rooms: [] }))
    openArea('Konten')
    act(() => FakeWebSocket.latest.receive({ type: 'accountOverview', accounts: [MARC_L] }))
    const account = screen.getByRole('region', { name: 'Konto marc_l' })
    await user.click(within(account).getByRole('button', { name: 'Löschen' }))
    await user.click(within(account).getByRole('button', { name: 'Ja, löschen' }))
    vi.useFakeTimers()
    try {
      act(() => FakeWebSocket.latest.fail())
      act(() => vi.advanceTimersByTime(RECONNECT_DELAY_MILLIS))
      act(() => FakeWebSocket.latest.open())
      act(() => FakeWebSocket.latest.receive({ type: 'roomOverview', signedInAs: null, rooms: [] }))

      act(() => FakeWebSocket.latest.receive({ type: 'accountOverview', accounts: [MARC_L] }))

      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  it('marks the overview of the admin area as not current while the connection is lost', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/admin')
    render(<App />)
    await user.type(screen.getByLabelText('Geheimnis'), 'Sesam öffne dich')
    await user.click(screen.getByRole('button', { name: 'Anmelden' }))
    act(() =>
      FakeWebSocket.latest.receive({ type: 'roomOverview', signedInAs: null, rooms: [ROOM_K7PQM] }),
    )
    vi.useFakeTimers()
    try {
      act(() => FakeWebSocket.latest.fail())

      expect(screen.getByRole('status')).toHaveTextContent(
        'Keine Verbindung zum Server. Die Übersicht ist nicht aktuell.',
      )
      act(() => vi.advanceTimersByTime(RECONNECT_DELAY_MILLIS))
      act(() => FakeWebSocket.latest.open())
      act(() =>
        FakeWebSocket.latest.receive({
          type: 'roomOverview',
          signedInAs: null,
          rooms: [ROOM_K7PQM],
        }),
      )
      expect(screen.queryByTestId('round-start-band')).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  it('returns to the sign-in of the admin area with the reason when signing in again after a lost connection is rejected', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/admin')
    render(<App />)
    await user.type(screen.getByLabelText('Geheimnis'), 'Sesam öffne dich')
    await user.click(screen.getByRole('button', { name: 'Anmelden' }))
    act(() =>
      FakeWebSocket.latest.receive({ type: 'roomOverview', signedInAs: null, rooms: [ROOM_K7PQM] }),
    )
    vi.useFakeTimers()
    try {
      act(() => FakeWebSocket.latest.fail())
      act(() => vi.advanceTimersByTime(RECONNECT_DELAY_MILLIS))
      act(() => FakeWebSocket.latest.open())

      act(() =>
        FakeWebSocket.latest.receive({
          type: 'rejected',
          message: 'Der Admin-Bereich ist nicht eingerichtet.',
        }),
      )

      expect(screen.getByLabelText('Geheimnis')).toBeInTheDocument()
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Der Admin-Bereich ist nicht eingerichtet.',
      )
      expect(screen.queryByRole('region', { name: 'Raum K7PQM' })).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })
})

describe('look of the screens', () => {
  beforeEach(() => {
    readOwnLookAnew()
    vi.stubGlobal('WebSocket', FakeWebSocket)
  })

  afterEach(() => {
    window.history.replaceState(null, '', '/')
    window.localStorage.clear()
    vi.unstubAllGlobals()
    delete document.documentElement.dataset.look
  })

  function shownLook() {
    return document.documentElement.dataset.look
  }

  it('shows the look of the room on every screen of the room', () => {
    render(<App />)

    act(() => FakeWebSocket.latest.receive({ ...LOBBY_OF_ANNA_AND_BEN, look: 'pixel' }))

    expect(shownLook()).toBe('pixel')
  })

  it('puts the screens of a room in front of the stage backdrop of Pixel', () => {
    render(<App />)

    act(() => FakeWebSocket.latest.receive({ ...LOBBY_OF_ANNA_AND_BEN, look: 'pixel' }))

    expect(screen.getByTestId('look-backdrop')).toHaveAttribute('data-backdrop', 'pixel')
  })

  it('leaves the look and the stage backdrop untouched when the room sends the same look again', () => {
    render(<App />)
    act(() => FakeWebSocket.latest.receive({ ...LOBBY_OF_ANNA_AND_BEN, look: 'pixel' }))
    const backdrop = screen.getByTestId('look-backdrop')
    const changesOfTheRoot: MutationRecord[] = []
    const observer = new MutationObserver((records) => changesOfTheRoot.push(...records))
    observer.observe(document.documentElement, { attributes: true })

    act(() => FakeWebSocket.latest.receive({ ...LOBBY_OF_ANNA_AND_BEN, look: 'pixel' }))

    changesOfTheRoot.push(...observer.takeRecords())
    observer.disconnect()
    expect(changesOfTheRoot).toEqual([])
    expect(screen.getByTestId('look-backdrop')).toBe(backdrop)
    expect(shownLook()).toBe('pixel')
  })

  it('shows the join page of a room in the look of that room', () => {
    window.history.replaceState(null, '', '/r/K7PQM')
    render(<App />)

    act(() => FakeWebSocket.latest.open())
    act(() => FakeWebSocket.latest.receive({ type: 'roomFound', code: 'K7PQM', look: 'pixel' }))

    expect(screen.getByRole('heading', { name: 'Raum K7PQM' })).toBeInTheDocument()
    expect(shownLook()).toBe('pixel')
  })

  it('shows the default look Pixel when the invitation link points to a room that does not exist', () => {
    window.history.replaceState(null, '', '/r/NOROOM')
    render(<App />)

    act(() => FakeWebSocket.latest.open())
    act(() =>
      FakeWebSocket.latest.receive({ type: 'rejected', message: 'Diesen Raum gibt es nicht.' }),
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Diesen Raum gibt es nicht.')
    expect(shownLook()).toBe('pixel')
  })

  it('shows the start page in Pixel once the player left a room', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'roomFound', code: 'K7PQM', look: 'pixel' }))
    act(() => FakeWebSocket.latest.receive({ ...LOBBY_OF_ANNA_AND_BEN, look: 'pixel' }))

    await user.click(inMenu('Raum verlassen'))
    act(() => FakeWebSocket.latest.receive({ type: 'roomLeft' }))

    expect(screen.getByRole('button', { name: 'Raum eröffnen' })).toBeInTheDocument()
    expect(shownLook()).toBe('pixel')
  })

  it('shows a spectator view of a room in Pixel', () => {
    window.history.replaceState(null, '', '/r/K7PQM/zuschauen')
    render(<App />)

    act(() => FakeWebSocket.latest.open())
    act(() =>
      FakeWebSocket.latest.receive({
        ...seenBy(LOBBY_OF_ANNA_AND_BEN, 'nobody'),
        look: 'pixel',
        order: 'FIXED' as const,
        preview: 'SHOWN' as const,
        advance: 'AUTOMATIC' as const,
        choice: ADMIN_CHOOSES,
        ratings: NOT_RATED,
        rating: null,
        vote: null,
      }),
    )

    expect(screen.getByRole('main', { name: 'Zuschaueransicht' })).toBeInTheDocument()
    expect(shownLook()).toBe('pixel')
  })

  it('keeps no look by itself and waits after a reload for the look the room sends', () => {
    const firstVisit = render(<App />)
    act(() => FakeWebSocket.latest.receive({ type: 'seatGranted', sessionKey: 's3cret' }))
    act(() => FakeWebSocket.latest.receive({ ...LOBBY_OF_ANNA_AND_BEN, look: 'pixel' }))
    firstVisit.unmount()
    delete document.documentElement.dataset.look

    render(<App />)

    expect(shownLook()).toBe('pixel')
    expect(Object.keys(window.localStorage).sort()).toEqual([
      SESSION_KEY_STORAGE_NAME,
      'friendsduel.sessionKeysByRoom',
    ])
  })

  it('asks the server for Trickfilm when the room admin chooses it in the section Raum of the settings menu', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN_SEEN_BY_ANNA))

    await user.click(inMenu('Einstellungen'))
    await user.click(screen.getByRole('radio', { name: 'Trickfilm' }))

    expect(FakeWebSocket.latest.sent).toEqual([{ type: 'setRoomLook', look: 'animated' }])
  })

  it('puts the screens of a room in Trickfilm in front of the backdrop of Trickfilm', () => {
    render(<App />)

    act(() => FakeWebSocket.latest.receive({ ...LOBBY_OF_ANNA_AND_BEN, look: 'animated' }))

    expect(shownLook()).toBe('animated')
    expect(screen.getByTestId('look-backdrop')).toHaveAttribute('data-backdrop', 'animated')
  })

  it('gives a player without the role room admin no way to choose the look of the room', () => {
    render(<App />)

    act(() => FakeWebSocket.latest.receive({ ...LOBBY_OF_ANNA_AND_BEN, look: 'animated' }))

    expect(screen.queryByRole('button', { name: 'Admin-Menü' })).not.toBeInTheDocument()
    expect(screen.queryByRole('radio', { name: 'Pixel' })).not.toBeInTheDocument()
    expect(shownLook()).toBe('animated')
  })

  it('lets a player choose the look of the own device on the start page and keeps it in a room with another look', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.selectOptions(screen.getByRole('combobox', { name: 'Look' }), 'Trickfilm')
    expect(shownLook()).toBe('animated')
    expect(screen.queryByRole('checkbox', { name: 'CRT-Filter' })).not.toBeInTheDocument()

    act(() => FakeWebSocket.latest.receive({ type: 'roomFound', code: 'K7PQM', look: 'pixel' }))
    expect(shownLook()).toBe('animated')
    act(() => FakeWebSocket.latest.receive({ ...LOBBY_OF_ANNA_AND_BEN, look: 'pixel' }))
    expect(shownLook()).toBe('animated')
    expect(FakeWebSocket.latest.sent).toEqual([])
  })

  it('changes the look of the own device in the dialog Konto, also back to the look of the room', async () => {
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.receive({ ...LOBBY_OF_ANNA_AND_BEN, look: 'animated' }))

    await user.click(inMenu('Konto'))
    await user.selectOptions(screen.getByRole('combobox', { name: 'Look' }), 'Pixel')
    expect(shownLook()).toBe('pixel')

    await user.selectOptions(screen.getByRole('combobox', { name: 'Look' }), 'Wie im Raum')
    expect(shownLook()).toBe('animated')
  })

  it('tells the room admin when the own device does not follow the look of the room', async () => {
    window.localStorage.setItem('friendsduel.look', 'pixel')
    const user = userEvent.setup()
    render(<App />)
    act(() => FakeWebSocket.latest.receive(LOBBY_OF_ANNA_AND_BEN_SEEN_BY_ANNA))

    await user.click(inMenu('Einstellungen'))

    expect(screen.getByText(/Dein Gerät zeigt weiter Pixel/)).toBeInTheDocument()
  })

  it('keeps the look of the room in the spectator view, whatever the device chose', () => {
    window.localStorage.setItem('friendsduel.look', 'pixel')
    window.history.replaceState(null, '', '/r/K7PQM/zuschauen')
    render(<App />)
    act(() => FakeWebSocket.latest.open())

    act(() =>
      FakeWebSocket.latest.receive({
        ...seenBy(LOBBY_OF_ANNA_AND_BEN, 'nobody'),
        look: 'animated',
      }),
    )

    expect(shownLook()).toBe('animated')
  })

  it.each(['/profil', '/bestenliste'])('shows %s in the look of the device', (address) => {
    window.localStorage.setItem('friendsduel.look', 'animated')
    window.history.replaceState(null, '', address)
    render(<App />)

    expect(shownLook()).toBe('animated')
  })

  it('shows the start page in Pixel', () => {
    render(<App />)

    expect(screen.getByRole('button', { name: 'Raum eröffnen' })).toBeInTheDocument()
    expect(shownLook()).toBe('pixel')
  })

  it('shows the admin area in Pixel, whatever the device chose', () => {
    window.localStorage.setItem('friendsduel.look', 'animated')
    window.history.replaceState(null, '', '/admin')
    render(<App />)

    expect(screen.getByLabelText('Geheimnis')).toBeInTheDocument()
    expect(shownLook()).toBe('pixel')
  })
})

function correctionNotice() {
  return screen
    .queryAllByRole('status')
    .find((status) => status.textContent?.startsWith('Punkte korrigiert'))
}
