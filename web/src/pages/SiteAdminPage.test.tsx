import type { ComponentProps } from 'react'
import type { Mock } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ContentDesk } from '@/connection/useContentDesk'
import type {
  AccountSummaryView,
  ReportView,
  RoomSeatView,
  RoomSummaryView,
  ServerStatusView,
  SiteGameView,
  SiteSettingsView,
  UsageStatisticsView,
} from '@/generated/messages'
import { SiteAdminPage } from './SiteAdminPage'

const SEATS: RoomSeatView[] = [
  { nickname: 'Lena', team: 'RED', connected: true, admin: true, bot: false },
  { nickname: 'Tom', team: 'BLUE', connected: true, admin: false, bot: false },
  { nickname: 'Mia', team: 'BLUE', connected: false, admin: false, bot: false },
  { nickname: 'Byte', team: 'RED', connected: true, admin: false, bot: true },
]

const EVENING_OF_K7PQM: RoomSummaryView = {
  code: 'K7PQM',
  phase: 'ROUND',
  players: 4,
  connectedPlayers: 3,
  openedAt: new Date(2026, 10, 28, 20, 0).getTime(),
  lastActivityAt: new Date(2026, 10, 28, 21, 5).getTime(),
  game: 'estimation',
  round: 2,
  rounds: 3,
  canBePaused: true,
  canBeResumed: false,
  seats: SEATS,
}

const LOBBY_OF_ZX3RT: RoomSummaryView = {
  code: 'ZX3RT',
  phase: 'LOBBY',
  players: 1,
  connectedPlayers: 1,
  openedAt: new Date(2026, 10, 28, 21, 0).getTime(),
  lastActivityAt: new Date(2026, 10, 28, 21, 0).getTime(),
  game: null,
  round: 0,
  rounds: 2,
  canBePaused: false,
  canBeResumed: false,
  seats: [],
}

const MARC_L: AccountSummaryView = {
  username: 'marc_l',
  nickname: 'Marc',
  registeredAt: new Date(2026, 11, 6, 20, 0).getTime(),
  evenings: 3,
  superAdmin: false,
  blocked: false,
}

const ANNA: AccountSummaryView = {
  username: 'anna',
  nickname: 'anna',
  registeredAt: new Date(2026, 11, 1, 18, 30).getTime(),
  evenings: 0,
  superAdmin: false,
  blocked: false,
}

const REPORT_OF_BEN: ReportView = {
  id: 7,
  at: new Date(2026, 10, 28, 21, 5).getTime(),
  kind: 'WRONG_CONTENT',
  room: 'K7PQM',
  nickname: 'Ben',
  game: 'estimationDuel',
  gameName: 'Schätzduell',
  entries: [{ id: '12', text: 'Wie hoch ist der Kölner Dom?' }],
  entriesHidden: false,
  message: 'Es sind 157 Meter.',
  device: '390 × 844, Safari',
  version: '1.2.3',
  doneAt: null,
  doneBy: null,
}

const ACCOUNT_CONTROLS = {
  onShowAccounts: vi.fn(),
  onResetPassword: vi.fn(),
  onDeleteAccount: vi.fn(),
  onSetSuperAdmin: vi.fn(),
  onBlockAccount: vi.fn(),
  onDismissProblem: vi.fn(),
  onSignOut: vi.fn(),
  onSignInWithAccount: vi.fn(),
  onShowServerStatus: vi.fn(),
  onShowAdminLog: vi.fn(),
  onShowReports: vi.fn(),
  onSettleReport: vi.fn(),
  onShowUsage: vi.fn(),
  onAppointRoomAdmin: vi.fn(),
  onRemovePlayer: vi.fn(),
  onPauseRoom: vi.fn(),
  onResumeRoom: vi.fn(),
  onSwitchGame: vi.fn(),
  onSwitchMaintenance: vi.fn(),
  onSendAnnouncement: vi.fn(),
}

const CONTENT: ContentDesk = {
  entries: {},
  onShowCatalogs: vi.fn(),
  onSearch: vi.fn(),
  onOpen: vi.fn(),
  onSwitch: vi.fn(),
  onSave: vi.fn(),
  onDismissProblems: vi.fn(),
}

const SETTINGS_CONTROLS = {
  content: CONTENT,
  onShowSiteSettings: vi.fn(),
  onSaveTmdbApiKey: vi.fn(),
  onRemoveTmdbApiKey: vi.fn(),
  onSwitchTestRound: vi.fn(),
  onSwitchMusicQuiz: vi.fn(),
  onSaveLanguageModel: vi.fn(),
  onRemoveLanguageModel: vi.fn(),
  onSwitchThinkingBots: vi.fn(),
}

const ESTIMATION: SiteGameView = {
  id: 'estimation',
  name: 'Schätzduell',
  switchedOn: true,
  obstacle: null,
  averageRating: null,
  ratings: 0,
}

const NO_KEY_AND_TEST_ROUND_OFF: SiteSettingsView = {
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
}

function openArea(name: string) {
  fireEvent.click(screen.getByRole('button', { name }))
}

function detailsOf(code: string) {
  return detailsIn(screen.getByRole('region', { name: `Raum ${code}` }))
}

function detailsIn(region: HTMLElement) {
  return Object.fromEntries(
    within(region)
      .getAllByRole('term')
      .map((term) => [term.textContent, term.nextElementSibling?.textContent]),
  )
}

describe('SiteAdminPage', () => {
  it('shows every room with its stage, players, connected players, opening and last activity', () => {
    render(
      <SiteAdminPage
        rooms={[EVENING_OF_K7PQM, LOBBY_OF_ZX3RT]}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
      />,
    )

    expect(detailsOf('K7PQM')).toEqual({
      Stand: 'Runde läuft',
      Playlist: 'Spiel 2 von 3',
      Spieler: '4',
      Verbunden: '3',
      Eröffnet: '28.11.26, 20:00',
      'Letzte Aktivität': '28.11.26, 21:05',
    })
    expect(detailsOf('ZX3RT')).toEqual({
      Stand: 'Lobby',
      Spieler: '1',
      Verbunden: '1',
      Eröffnet: '28.11.26, 21:00',
      'Letzte Aktivität': '28.11.26, 21:00',
    })
  })

  it('closes a room once the site admin confirms the question', async () => {
    const user = userEvent.setup()
    const onCloseRoom = vi.fn()
    render(
      <SiteAdminPage
        rooms={[EVENING_OF_K7PQM, LOBBY_OF_ZX3RT]}
        onSignIn={() => {}}
        onCloseRoom={onCloseRoom}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
      />,
    )
    const room = screen.getByRole('region', { name: 'Raum K7PQM' })

    await user.click(within(room).getByRole('button', { name: 'Schließen' }))
    expect(onCloseRoom).not.toHaveBeenCalled()
    expect(within(room).getByRole('alertdialog')).toHaveTextContent(
      'Raum K7PQM wirklich schließen? Alle Spieler und Zuschaueransichten landen auf der Startseite.',
    )
    await user.click(within(room).getByRole('button', { name: 'Ja, schließen' }))

    expect(onCloseRoom).toHaveBeenCalledExactlyOnceWith('K7PQM')
  })

  it('leaves the room as it is when the site admin cancels the question', async () => {
    const user = userEvent.setup()
    const onCloseRoom = vi.fn()
    render(
      <SiteAdminPage
        rooms={[EVENING_OF_K7PQM]}
        onSignIn={() => {}}
        onCloseRoom={onCloseRoom}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
      />,
    )
    const room = screen.getByRole('region', { name: 'Raum K7PQM' })
    await user.click(within(room).getByRole('button', { name: 'Schließen' }))

    await user.click(within(room).getByRole('button', { name: 'Abbrechen' }))

    expect(onCloseRoom).not.toHaveBeenCalled()
    expect(within(room).queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(within(room).getByRole('button', { name: 'Schließen' })).toBeInTheDocument()
  })

  it('offers nothing for a running room but closing it, so no score can be changed and no round steered', () => {
    render(
      <SiteAdminPage
        rooms={[EVENING_OF_K7PQM]}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
      />,
    )
    const room = screen.getByRole('region', { name: 'Raum K7PQM' })

    expect(
      within(room)
        .getAllByRole('button')
        .map((button) => button.textContent),
    ).toEqual(['Ansehen', 'Schließen'])
    expect(within(room).queryByRole('textbox')).not.toBeInTheDocument()
    expect(within(room).queryByRole('spinbutton')).not.toBeInTheDocument()
  })

  it('shows on the overview why the server rejected something the site admin asked for', () => {
    render(
      <SiteAdminPage
        rooms={[EVENING_OF_K7PQM]}
        problem="Diesen Raum gibt es nicht. Prüfe den Code oder eröffne selbst einen Raum."
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
      />,
    )

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Diesen Raum gibt es nicht. Prüfe den Code oder eröffne selbst einen Raum.',
    )
  })

  it('says so when there are no rooms', () => {
    render(
      <SiteAdminPage
        rooms={[]}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
      />,
    )

    expect(screen.getByText('Gerade gibt es keine Räume.')).toBeInTheDocument()
  })

  it('lists the rooms in the order they were opened, whatever order the server sends them in', () => {
    render(
      <SiteAdminPage
        rooms={[LOBBY_OF_ZX3RT, EVENING_OF_K7PQM]}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
      />,
    )

    expect(
      screen
        .getAllByRole('region', { name: /^Raum / })
        .map((room) => room.getAttribute('aria-label')),
    ).toEqual(['Raum K7PQM', 'Raum ZX3RT'])
  })

  it('shows the compact FriendsDuel crest without the banner', () => {
    render(
      <SiteAdminPage
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
      />,
    )

    const crest = screen.getByRole('img', { name: 'FriendsDuel' })
    expect(within(crest).getByTestId('crest-medal')).toBeInTheDocument()
    expect(within(crest).queryByTestId('crest-banner')).not.toBeInTheDocument()
  })

  it('keeps the plain look without the studio stage', () => {
    render(
      <SiteAdminPage
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
      />,
    )

    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(screen.queryByTestId('stage')).not.toBeInTheDocument()
  })

  it('shows every account with its nickname, registration and number of evenings', () => {
    render(
      <SiteAdminPage
        rooms={[]}
        accounts={[ANNA, MARC_L]}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
      />,
    )
    openArea('Konten')

    const accounts = screen.getByRole('region', { name: 'Konten' })
    expect(detailsIn(within(accounts).getByRole('region', { name: 'Konto marc_l' }))).toEqual({
      Spitzname: 'Marc',
      Registriert: '06.12.26',
      Abende: '3',
    })
    expect(detailsIn(within(accounts).getByRole('region', { name: 'Konto anna' }))).toEqual({
      Spitzname: 'anna',
      Registriert: '01.12.26',
      Abende: '0',
    })
  })

  it('says so when there are no accounts yet', () => {
    render(
      <SiteAdminPage
        rooms={[]}
        accounts={[]}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
      />,
    )
    openArea('Konten')

    expect(screen.getByRole('region', { name: 'Konten' })).toHaveTextContent(
      'Es gibt noch keine Konten.',
    )
  })

  it('asks for the accounts once the site admin is signed in', () => {
    const onShowAccounts = vi.fn()
    render(
      <SiteAdminPage
        rooms={[]}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
        onShowAccounts={onShowAccounts}
      />,
    )

    expect(onShowAccounts).toHaveBeenCalledOnce()
  })

  it('asks for the accounts again once the overview is current again after a lost connection', () => {
    const onShowAccounts = vi.fn()
    const page = (overviewCurrent: boolean) => (
      <SiteAdminPage
        rooms={[]}
        overviewCurrent={overviewCurrent}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
        onShowAccounts={onShowAccounts}
      />
    )
    const { rerender } = render(page(true))
    rerender(page(false))

    rerender(page(true))

    expect(onShowAccounts).toHaveBeenCalledTimes(2)
  })

  it('does not ask for the accounts before the site admin is signed in', () => {
    const onShowAccounts = vi.fn()
    render(
      <SiteAdminPage
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
        onShowAccounts={onShowAccounts}
      />,
    )

    expect(onShowAccounts).not.toHaveBeenCalled()
  })

  it('sets a new password for an account without knowing the current one', async () => {
    const user = userEvent.setup()
    const onResetPassword = vi.fn()
    render(
      <SiteAdminPage
        rooms={[]}
        accounts={[MARC_L]}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
        onResetPassword={onResetPassword}
      />,
    )
    openArea('Konten')
    const account = screen.getByRole('region', { name: 'Konto marc_l' })

    await user.click(within(account).getByRole('button', { name: 'Passwort zurücksetzen' }))
    await user.type(within(account).getByLabelText('Neues Passwort'), 'neues-pw9')
    await user.click(within(account).getByRole('button', { name: 'Festlegen' }))

    expect(onResetPassword).toHaveBeenCalledExactlyOnceWith('marc_l', 'neues-pw9')
  })

  it('deletes an account once the site admin confirms the question', async () => {
    const user = userEvent.setup()
    const onDeleteAccount = vi.fn()
    render(
      <SiteAdminPage
        rooms={[]}
        accounts={[MARC_L]}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
        onDeleteAccount={onDeleteAccount}
      />,
    )
    openArea('Konten')
    const account = screen.getByRole('region', { name: 'Konto marc_l' })

    await user.click(within(account).getByRole('button', { name: 'Löschen' }))
    expect(onDeleteAccount).not.toHaveBeenCalled()
    expect(within(account).getByRole('alertdialog')).toHaveTextContent(
      'Konto marc_l wirklich löschen?',
    )
    await user.click(within(account).getByRole('button', { name: 'Ja, löschen' }))

    expect(onDeleteAccount).toHaveBeenCalledExactlyOnceWith('marc_l')
  })

  it('leaves the account as it is when the site admin cancels the question', async () => {
    const user = userEvent.setup()
    const onDeleteAccount = vi.fn()
    render(
      <SiteAdminPage
        rooms={[]}
        accounts={[ANNA]}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
        onDeleteAccount={onDeleteAccount}
      />,
    )
    openArea('Konten')
    const account = screen.getByRole('region', { name: 'Konto anna' })
    await user.click(within(account).getByRole('button', { name: 'Löschen' }))

    await user.click(within(account).getByRole('button', { name: 'Abbrechen' }))

    expect(onDeleteAccount).not.toHaveBeenCalled()
    expect(within(account).queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(within(account).getByRole('button', { name: 'Löschen' })).toBeInTheDocument()
  })

  it('shows why setting a new password was rejected at the account and not at the rooms', async () => {
    const user = userEvent.setup()
    const accounts = [MARC_L, ANNA]
    const page = (problem?: string) => (
      <SiteAdminPage
        rooms={[EVENING_OF_K7PQM]}
        accounts={accounts}
        problem={problem}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
      />
    )
    const { rerender } = render(page())
    openArea('Konten')
    const account = screen.getByRole('region', { name: 'Konto marc_l' })
    await user.click(within(account).getByRole('button', { name: 'Passwort zurücksetzen' }))
    await user.click(within(account).getByRole('button', { name: 'Festlegen' }))

    rerender(page('Das Passwort muss mindestens 8 Zeichen lang sein.'))

    expect(within(account).getByRole('alert')).toHaveTextContent(
      'Das Passwort muss mindestens 8 Zeichen lang sein.',
    )
    expect(screen.getAllByRole('alert')).toHaveLength(1)
  })

  it('closes the new password of an account once the server sends the accounts anew', async () => {
    const user = userEvent.setup()
    const page = (accounts: AccountSummaryView[]) => (
      <SiteAdminPage
        rooms={[]}
        accounts={accounts}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
      />
    )
    const { rerender } = render(page([MARC_L]))
    openArea('Konten')
    const account = screen.getByRole('region', { name: 'Konto marc_l' })
    await user.click(within(account).getByRole('button', { name: 'Passwort zurücksetzen' }))
    await user.type(within(account).getByLabelText('Neues Passwort'), 'neues-pw9')
    await user.click(within(account).getByRole('button', { name: 'Festlegen' }))

    rerender(page([{ ...MARC_L }]))

    expect(within(account).queryByLabelText('Neues Passwort')).not.toBeInTheDocument()
    expect(
      within(account).getByRole('button', { name: 'Passwort zurücksetzen' }),
    ).toBeInTheDocument()
  })

  it('shows a later problem at the rooms once the server has answered the question about an account', async () => {
    const user = userEvent.setup()
    const page = (accounts: AccountSummaryView[], problem?: string) => (
      <SiteAdminPage
        rooms={[EVENING_OF_K7PQM]}
        accounts={accounts}
        problem={problem}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
      />
    )
    const { rerender } = render(page([MARC_L, ANNA]))
    openArea('Konten')
    const account = screen.getByRole('region', { name: 'Konto marc_l' })
    await user.click(within(account).getByRole('button', { name: 'Passwort zurücksetzen' }))
    await user.type(within(account).getByLabelText('Neues Passwort'), 'neues-pw9')
    await user.click(within(account).getByRole('button', { name: 'Festlegen' }))
    const answered = [{ ...MARC_L }, ANNA]
    rerender(page(answered))

    rerender(page(answered, 'Keine Verbindung zum Server.'))

    expect(within(account).queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('Keine Verbindung zum Server.')
  })

  it('tells the site admin at the accounts what the server has done', () => {
    render(
      <SiteAdminPage
        rooms={[]}
        accounts={[MARC_L]}
        accountNotice="Das neue Passwort von marc_l gilt. Alle Geräte des Kontos sind abgemeldet."
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
      />,
    )
    openArea('Konten')

    expect(
      within(screen.getByRole('region', { name: 'Konten' })).getByRole('status'),
    ).toHaveTextContent(
      'Das neue Passwort von marc_l gilt. Alle Geräte des Kontos sind abgemeldet.',
    )
  })

  it('asks for the settings once the site admin is signed in, but not before', () => {
    const onShowSiteSettings = vi.fn()
    const { rerender } = render(
      <SiteAdminPage
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
        onShowSiteSettings={onShowSiteSettings}
      />,
    )
    expect(onShowSiteSettings).not.toHaveBeenCalled()
    expect(screen.queryByRole('heading', { name: 'Einstellungen' })).not.toBeInTheDocument()

    rerender(
      <SiteAdminPage
        rooms={[]}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
        onShowSiteSettings={onShowSiteSettings}
      />,
    )

    expect(onShowSiteSettings).toHaveBeenCalledOnce()
    openArea('Einstellungen')
    expect(screen.getByRole('heading', { name: 'Einstellungen' })).toBeVisible()
  })

  it('asks for the settings again once the overview is current again after a lost connection', () => {
    const onShowSiteSettings = vi.fn()
    const page = (overviewCurrent: boolean) => (
      <SiteAdminPage
        rooms={[]}
        overviewCurrent={overviewCurrent}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
        onShowSiteSettings={onShowSiteSettings}
      />
    )
    const { rerender } = render(page(true))
    rerender(page(false))

    rerender(page(true))

    expect(onShowSiteSettings).toHaveBeenCalledTimes(2)
  })

  it('shows the test round switched on or off as the server sends it', () => {
    const { rerender } = render(
      <SiteAdminPage
        rooms={[]}
        siteSettings={{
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
        }}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
      />,
    )
    openArea('Spiele')
    expect(screen.getByRole('switch', { name: 'Testrunde' })).not.toBeChecked()

    rerender(
      <SiteAdminPage
        rooms={[]}
        siteSettings={{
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
        }}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
      />,
    )

    expect(screen.getByRole('switch', { name: 'Testrunde' })).toBeChecked()
  })

  it('switches the test round on when it is off and off when it is on', async () => {
    const user = userEvent.setup()
    const onSwitchTestRound = vi.fn()
    const { rerender } = render(
      <SiteAdminPage
        rooms={[]}
        siteSettings={{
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
        }}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
        onSwitchTestRound={onSwitchTestRound}
      />,
    )
    openArea('Spiele')
    await user.click(screen.getByRole('switch', { name: 'Testrunde' }))
    expect(onSwitchTestRound).toHaveBeenLastCalledWith(true)

    rerender(
      <SiteAdminPage
        rooms={[]}
        siteSettings={{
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
        }}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
        onSwitchTestRound={onSwitchTestRound}
      />,
    )
    await user.click(screen.getByRole('switch', { name: 'Testrunde' }))

    expect(onSwitchTestRound).toHaveBeenLastCalledWith(false)
  })

  it('switches the music quiz and points to the terms of Deezer', async () => {
    const user = userEvent.setup()
    const onSwitchMusicQuiz = vi.fn()
    const page = (musicQuizEnabled: boolean) => (
      <SiteAdminPage
        rooms={[]}
        siteSettings={{
          type: 'siteSettingsView',
          tmdbApiKeySet: false,
          testRoundEnabled: false,
          musicQuizEnabled,
          languageModelUrl: null,
          languageModelName: null,
          languageModelKeySet: false,
          thinkingBotsEnabled: false,
          maintenance: false,
          games: [],
        }}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
        onSwitchMusicQuiz={onSwitchMusicQuiz}
      />
    )
    const { rerender } = render(page(false))
    openArea('Spiele')
    const musicQuiz = screen.getByRole('switch', { name: 'Musikquiz' })
    expect(musicQuiz).not.toBeChecked()
    expect(screen.getByRole('link', { name: 'Bedingungen von Deezer' })).toHaveAttribute(
      'href',
      'https://developers.deezer.com/guidelines',
    )

    await user.click(musicQuiz)
    expect(onSwitchMusicQuiz).toHaveBeenLastCalledWith(true)
    rerender(page(true))
    expect(screen.getByRole('switch', { name: 'Musikquiz' })).toBeChecked()
    await user.click(screen.getByRole('switch', { name: 'Musikquiz' }))

    expect(onSwitchMusicQuiz).toHaveBeenLastCalledWith(false)
  })

  it('says whether a TMDB key is set as the server sends it', () => {
    const page = (tmdbApiKeySet: boolean) => (
      <SiteAdminPage
        rooms={[]}
        siteSettings={{
          type: 'siteSettingsView',
          tmdbApiKeySet,
          testRoundEnabled: false,
          musicQuizEnabled: false,
          languageModelUrl: null,
          languageModelName: null,
          languageModelKeySet: false,
          thinkingBotsEnabled: false,
          maintenance: false,
          games: [],
        }}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
      />
    )
    const { rerender } = render(page(false))
    openArea('Einstellungen')
    const settings = screen.getByRole('region', { name: 'Einstellungen' })
    expect(settings).toHaveTextContent('Kein TMDB-Schlüssel eingerichtet')

    rerender(page(true))

    expect(settings).toHaveTextContent('TMDB-Schlüssel eingerichtet')
    expect(settings).not.toHaveTextContent('Kein TMDB-Schlüssel eingerichtet')
  })

  it('saves the key entered into an empty password field without autocompletion and empties the field', async () => {
    const user = userEvent.setup()
    const onSaveTmdbApiKey = vi.fn()
    render(
      <SiteAdminPage
        rooms={[]}
        siteSettings={{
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
        }}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
        onSaveTmdbApiKey={onSaveTmdbApiKey}
      />,
    )
    openArea('Einstellungen')
    const field = screen.getByLabelText('TMDB-API-Schlüssel')
    expect(field).toHaveAttribute('type', 'password')
    expect(field).toHaveAttribute('autocomplete', 'off')
    expect(field).toHaveValue('')

    await user.type(field, '0123456789abcdef')
    await user.click(screen.getByRole('button', { name: 'Speichern' }))

    expect(onSaveTmdbApiKey).toHaveBeenCalledExactlyOnceWith('0123456789abcdef')
    expect(field).toHaveValue('')
  })

  it('locks saving while TMDB checks the key until the server sends the settings anew', async () => {
    const user = userEvent.setup()
    const page = (tmdbApiKeySet: boolean) => (
      <SiteAdminPage
        rooms={[]}
        siteSettings={{
          type: 'siteSettingsView',
          tmdbApiKeySet,
          testRoundEnabled: false,
          musicQuizEnabled: false,
          languageModelUrl: null,
          languageModelName: null,
          languageModelKeySet: false,
          thinkingBotsEnabled: false,
          maintenance: false,
          games: [],
        }}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
      />
    )
    const { rerender } = render(page(false))
    openArea('Einstellungen')
    await user.type(screen.getByLabelText('TMDB-API-Schlüssel'), '0123456789abcdef')

    await user.click(screen.getByRole('button', { name: 'Speichern' }))

    expect(screen.getByRole('button', { name: 'Speichern' })).toBeDisabled()
    expect(screen.getByRole('status')).toHaveTextContent('TMDB prüft den Schlüssel …')
    rerender(page(true))
    expect(screen.getByRole('button', { name: 'Speichern' })).toBeEnabled()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('no longer locks saving once the connection is back after it was lost while TMDB checked the key', async () => {
    const user = userEvent.setup()
    const page = (overviewCurrent: boolean) => (
      <SiteAdminPage
        rooms={[]}
        overviewCurrent={overviewCurrent}
        siteSettings={NO_KEY_AND_TEST_ROUND_OFF}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
      />
    )
    const { rerender } = render(page(true))
    openArea('Einstellungen')
    await user.type(screen.getByLabelText('TMDB-API-Schlüssel'), '0123456789abcdef')
    await user.click(screen.getByRole('button', { name: 'Speichern' }))

    rerender(page(false))
    expect(screen.queryByText('TMDB prüft den Schlüssel …')).not.toBeInTheDocument()

    rerender(page(true))

    expect(screen.getByRole('button', { name: 'Speichern' })).toBeEnabled()
  })

  it('keeps showing why the key was rejected at the field when the connection is lost afterwards', async () => {
    const user = userEvent.setup()
    const page = (overviewCurrent: boolean, problem?: string) => (
      <SiteAdminPage
        rooms={[]}
        overviewCurrent={overviewCurrent}
        problem={problem}
        siteSettings={NO_KEY_AND_TEST_ROUND_OFF}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
      />
    )
    const { rerender } = render(page(true))
    openArea('Einstellungen')
    await user.type(screen.getByLabelText('TMDB-API-Schlüssel'), '0123456789abcdef')
    await user.click(screen.getByRole('button', { name: 'Speichern' }))
    rerender(page(true, 'TMDB hat diesen Schlüssel nicht angenommen.'))

    rerender(page(false, 'TMDB hat diesen Schlüssel nicht angenommen.'))

    expect(
      within(screen.getByRole('form', { name: 'TMDB-Schlüssel' })).getByRole('alert'),
    ).toHaveTextContent('TMDB hat diesen Schlüssel nicht angenommen.')
    expect(screen.getAllByRole('alert')).toHaveLength(1)
  })

  it('offers neither saving nor removing the key while the connection is lost', () => {
    render(
      <SiteAdminPage
        rooms={[]}
        overviewCurrent={false}
        siteSettings={{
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
        }}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
      />,
    )
    openArea('Einstellungen')

    expect(screen.getByRole('button', { name: 'Speichern' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Entfernen' })).toBeDisabled()
  })

  it('shows why the key was rejected at the field and not at the rooms and allows saving again', async () => {
    const user = userEvent.setup()
    const page = (problem?: string) => (
      <SiteAdminPage
        rooms={[EVENING_OF_K7PQM]}
        problem={problem}
        siteSettings={NO_KEY_AND_TEST_ROUND_OFF}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
      />
    )
    const { rerender } = render(page())
    openArea('Einstellungen')
    await user.type(screen.getByLabelText('TMDB-API-Schlüssel'), 'falsch')
    await user.click(screen.getByRole('button', { name: 'Speichern' }))

    rerender(page('TMDB hat diesen Schlüssel nicht angenommen.'))

    const key = screen.getByRole('form', { name: 'TMDB-Schlüssel' })
    expect(within(key).getByRole('alert')).toHaveTextContent(
      'TMDB hat diesen Schlüssel nicht angenommen.',
    )
    expect(screen.getAllByRole('alert')).toHaveLength(1)
    expect(within(key).getByRole('button', { name: 'Speichern' })).toBeEnabled()
  })

  it('offers removing the key only while one is set', async () => {
    const user = userEvent.setup()
    const onRemoveTmdbApiKey = vi.fn()
    const page = (tmdbApiKeySet: boolean) => (
      <SiteAdminPage
        rooms={[]}
        siteSettings={{
          type: 'siteSettingsView',
          tmdbApiKeySet,
          testRoundEnabled: false,
          musicQuizEnabled: false,
          languageModelUrl: null,
          languageModelName: null,
          languageModelKeySet: false,
          thinkingBotsEnabled: false,
          maintenance: false,
          games: [],
        }}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
        onRemoveTmdbApiKey={onRemoveTmdbApiKey}
      />
    )
    const { rerender } = render(page(false))
    openArea('Einstellungen')
    expect(screen.queryByRole('button', { name: 'Entfernen' })).not.toBeInTheDocument()

    rerender(page(true))
    await user.click(screen.getByRole('button', { name: 'Entfernen' }))

    expect(onRemoveTmdbApiKey).toHaveBeenCalledOnce()
  })

  it('shows why removing the key was rejected at the field and not at the rooms', async () => {
    const user = userEvent.setup()
    const keySet: SiteSettingsView = { ...NO_KEY_AND_TEST_ROUND_OFF, tmdbApiKeySet: true }
    const page = (problem?: string) => (
      <SiteAdminPage
        rooms={[EVENING_OF_K7PQM]}
        problem={problem}
        siteSettings={keySet}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
      />
    )
    const { rerender } = render(page())
    openArea('Einstellungen')
    await user.click(screen.getByRole('button', { name: 'Entfernen' }))

    rerender(page('Das darf nur der Hauptadmin.'))

    const key = screen.getByRole('form', { name: 'TMDB-Schlüssel' })
    expect(within(key).getByRole('alert')).toHaveTextContent('Das darf nur der Hauptadmin.')
    expect(screen.getAllByRole('alert')).toHaveLength(1)
    expect(within(key).queryByRole('status')).not.toBeInTheDocument()
  })

  it('saves the language model for thinking bots and empties only the key field', async () => {
    const user = userEvent.setup()
    const onSaveLanguageModel = vi.fn()
    render(
      <SiteAdminPage
        rooms={[]}
        siteSettings={NO_KEY_AND_TEST_ROUND_OFF}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
        onSaveLanguageModel={onSaveLanguageModel}
      />,
    )
    openArea('Einstellungen')
    const form = screen.getByRole('form', { name: 'Sprachmodell' })
    expect(form).toHaveTextContent('Kein Sprachmodell eingerichtet.')
    expect(screen.getByRole('switch', { name: 'KI-Bots' })).toBeDisabled()

    await user.type(within(form).getByLabelText('Adresse'), ' http://ollama:11434/v1 ')
    await user.type(within(form).getByLabelText('Modell'), 'llama3.2')
    await user.type(within(form).getByLabelText('API-Schlüssel'), 'geheim')
    await user.click(within(form).getByRole('button', { name: 'Sprachmodell speichern' }))

    expect(onSaveLanguageModel).toHaveBeenCalledWith('http://ollama:11434/v1', 'llama3.2', 'geheim')
    expect(within(form).getByLabelText('API-Schlüssel')).toHaveValue('')
    expect(within(form).getByLabelText('Modell')).toHaveValue('llama3.2')
  })

  it('shows the set up language model, removes it and switches thinking bots', async () => {
    const user = userEvent.setup()
    const onRemoveLanguageModel = vi.fn()
    const onSwitchThinkingBots = vi.fn()
    const modelSet: SiteSettingsView = {
      ...NO_KEY_AND_TEST_ROUND_OFF,
      languageModelUrl: 'https://api.example.org/v1',
      languageModelName: 'klein',
      languageModelKeySet: true,
    }
    const page = (problem?: string) => (
      <SiteAdminPage
        rooms={[]}
        problem={problem}
        siteSettings={modelSet}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
        onRemoveLanguageModel={onRemoveLanguageModel}
        onSwitchThinkingBots={onSwitchThinkingBots}
      />
    )
    const { rerender } = render(page())
    openArea('Einstellungen')
    const form = screen.getByRole('form', { name: 'Sprachmodell' })
    expect(form).toHaveTextContent('Eingerichtet: klein bei https://api.example.org/v1')
    expect(within(form).getByLabelText('API-Schlüssel')).toHaveAttribute(
      'placeholder',
      'bleibt, wenn leer',
    )

    await user.click(screen.getByRole('switch', { name: 'KI-Bots' }))
    expect(onSwitchThinkingBots).toHaveBeenCalledWith(true)

    await user.click(within(form).getByRole('button', { name: 'Sprachmodell entfernen' }))
    expect(onRemoveLanguageModel).toHaveBeenCalledOnce()
    rerender(page('Bitte gib eine Adresse mit http:// oder https:// und ein Modell an.'))
    expect(within(form).getByRole('alert')).toHaveTextContent('Bitte gib eine Adresse')
  })

  function renderSignedIn(props: Partial<ComponentProps<typeof SiteAdminPage>> = {}) {
    const controls = {
      onSignIn: vi.fn(),
      onCloseRoom: vi.fn(),
      ...Object.fromEntries(
        Object.keys({ ...ACCOUNT_CONTROLS, ...SETTINGS_CONTROLS }).map((name) => [name, vi.fn()]),
      ),
    } as unknown as typeof ACCOUNT_CONTROLS &
      typeof SETTINGS_CONTROLS & { onSignIn: Mock; onCloseRoom: Mock }
    const all = { rooms: [EVENING_OF_K7PQM], ...controls, ...props }
    const { rerender } = render(<SiteAdminPage {...all} />)
    return {
      ...controls,
      change: (changed: Partial<ComponentProps<typeof SiteAdminPage>>) =>
        rerender(<SiteAdminPage {...all} {...changed} />),
    }
  }

  it('signs in with the account of a super admin', async () => {
    const user = userEvent.setup()
    const { onSignInWithAccount } = renderSignedIn({ rooms: undefined })

    await user.type(screen.getByLabelText('Benutzername'), 'anna')
    await user.type(screen.getByLabelText('Passwort'), 'geheim12')
    await user.click(screen.getByRole('button', { name: 'Mit Konto anmelden' }))

    expect(onSignInWithAccount).toHaveBeenCalledExactlyOnceWith('anna', 'geheim12')
  })

  it('says who is signed in and signs out', async () => {
    const user = userEvent.setup()
    const { onSignOut, change } = renderSignedIn({ signedInAs: 'anna' })
    expect(screen.getByText('Angemeldet als anna')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Abmelden' }))

    expect(onSignOut).toHaveBeenCalledOnce()
    change({ signedInAs: undefined })
    expect(screen.getByText('Angemeldet mit dem Geheimnis')).toBeInTheDocument()
  })

  it('shows the players of a room and offers to make only connected people the room admin', async () => {
    const user = userEvent.setup()
    const { onAppointRoomAdmin } = renderSignedIn({
      siteSettings: { ...NO_KEY_AND_TEST_ROUND_OFF, games: [ESTIMATION] },
    })
    const room = screen.getByRole('region', { name: 'Raum K7PQM' })
    expect(detailsIn(room)).toMatchObject({ Spiel: 'Schätzduell', Playlist: 'Spiel 2 von 3' })

    await user.click(within(room).getByRole('button', { name: 'Ansehen' }))

    const seat = (name: string) => within(room).getByRole('listitem', { name })
    expect(seat('Lena')).toHaveTextContent('Team Rot · Raum-Admin · verbunden')
    expect(seat('Mia')).toHaveTextContent('Team Blau · nicht verbunden')
    expect(seat('Byte')).toHaveTextContent('Team Rot · Bot')
    for (const name of ['Lena', 'Mia', 'Byte']) {
      expect(within(seat(name)).queryByRole('button', { name: 'Zum Raum-Admin' })).toBeNull()
    }
    await user.click(within(seat('Tom')).getByRole('button', { name: 'Zum Raum-Admin' }))
    expect(onAppointRoomAdmin).toHaveBeenCalledExactlyOnceWith('K7PQM', 'Tom')
  })

  it('removes a player from a room only once confirmed', async () => {
    const user = userEvent.setup()
    const { onRemovePlayer } = renderSignedIn()
    await user.click(screen.getByRole('button', { name: 'Ansehen' }))
    const lena = screen.getByRole('listitem', { name: 'Lena' })

    await user.click(within(lena).getByRole('button', { name: 'Entfernen' }))
    await user.click(within(lena).getByRole('button', { name: 'Abbrechen' }))
    expect(onRemovePlayer).not.toHaveBeenCalled()
    await user.click(within(lena).getByRole('button', { name: 'Entfernen' }))
    await user.click(within(lena).getByRole('button', { name: 'Ja, entfernen' }))

    expect(onRemovePlayer).toHaveBeenCalledExactlyOnceWith('K7PQM', 'Lena')
  })

  it('pauses and resumes the evening of a room', async () => {
    const user = userEvent.setup()
    const { onPauseRoom, onResumeRoom, change } = renderSignedIn()
    await user.click(screen.getByRole('button', { name: 'Ansehen' }))

    await user.click(screen.getByRole('button', { name: 'Abend anhalten' }))
    expect(onPauseRoom).toHaveBeenCalledExactlyOnceWith('K7PQM')

    change({ rooms: [{ ...EVENING_OF_K7PQM, canBePaused: false, canBeResumed: true }] })
    expect(detailsOf('K7PQM').Stand).toBe('Runde läuft, angehalten')
    await user.click(screen.getByRole('button', { name: 'Abend fortsetzen' }))
    expect(onResumeRoom).toHaveBeenCalledExactlyOnceWith('K7PQM')
  })

  it('points to a room in which nobody has done anything for ten minutes', async () => {
    const user = userEvent.setup()
    const { change } = renderSignedIn({
      rooms: [{ ...EVENING_OF_K7PQM, lastActivityAt: Date.now() - 14 * 60_000 }],
    })
    await user.click(screen.getByRole('button', { name: 'Ansehen' }))
    expect(screen.getByText(/seit 14 Minuten niemand etwas getan/)).toHaveTextContent('Lena')

    change({ rooms: [{ ...EVENING_OF_K7PQM, lastActivityAt: Date.now() - 9 * 60_000 }] })

    expect(screen.queryByText(/niemand etwas getan/)).not.toBeInTheDocument()
  })

  it('shows the state of the server and says when its database cannot be reached', () => {
    const status: ServerStatusView = {
      type: 'serverStatusView',
      version: '1.4.0',
      startedAt: Date.now() - 6 * 24 * 60 * 60_000,
      databaseBytes: 42_300_000,
      rooms: 1,
      connectedPlayers: 2,
      accounts: 37,
    }
    const { onShowServerStatus, change } = renderSignedIn({ serverStatus: status })
    expect(onShowServerStatus).toHaveBeenCalledOnce()

    const server = screen.getByRole('region', { name: 'Server' })
    expect(server).toHaveTextContent('Räume offen1')
    expect(server).toHaveTextContent('Spieler verbunden2')
    expect(server).toHaveTextContent('Konten37')
    expect(server).toHaveTextContent('Läuft seit6 Tage')
    expect(server).toHaveTextContent('Version 1.4.0')
    expect(server).toHaveTextContent('Datenbank erreichbar, 42 MB.')

    change({ serverStatus: { ...status, databaseBytes: null, accounts: null } })
    expect(server).toHaveTextContent('Die Datenbank ist nicht erreichbar.')
    expect(server).toHaveTextContent('Konten–')
  })

  it('makes an account a super admin and takes the role away again', async () => {
    const user = userEvent.setup()
    const { onSetSuperAdmin, change } = renderSignedIn({ accounts: [ANNA] })
    openArea('Konten')

    await user.click(screen.getByRole('button', { name: 'Zum Super-Admin' }))
    expect(onSetSuperAdmin).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Ja, zum Super-Admin' }))
    expect(onSetSuperAdmin).toHaveBeenLastCalledWith('anna', true)

    change({ accounts: [{ ...ANNA, superAdmin: true }] })
    expect(detailsIn(screen.getByRole('region', { name: 'Konto anna' })).Rolle).toBe('Super-Admin')
    await user.click(screen.getByRole('button', { name: 'Rolle entziehen' }))
    expect(onSetSuperAdmin).toHaveBeenLastCalledWith('anna', false)
  })

  it('blocks an account only once confirmed and unblocks it', async () => {
    const user = userEvent.setup()
    const { onBlockAccount, change } = renderSignedIn({ accounts: [ANNA] })
    openArea('Konten')

    await user.click(screen.getByRole('button', { name: 'Sperren' }))
    await user.click(screen.getByRole('button', { name: 'Abbrechen' }))
    expect(onBlockAccount).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Sperren' }))
    await user.click(screen.getByRole('button', { name: 'Ja, sperren' }))
    expect(onBlockAccount).toHaveBeenLastCalledWith('anna', true)

    change({ accounts: [{ ...ANNA, blocked: true }] })
    expect(detailsIn(screen.getByRole('region', { name: 'Konto anna' })).Stand).toBe('gesperrt')
    await user.click(screen.getByRole('button', { name: 'Entsperren' }))
    expect(onBlockAccount).toHaveBeenLastCalledWith('anna', false)
  })

  it('offers nothing for the own account that would lock its owner out', () => {
    renderSignedIn({ signedInAs: 'anna', accounts: [{ ...ANNA, superAdmin: true }] })
    openArea('Konten')

    const own = screen.getByRole('region', { name: 'Konto anna' })
    expect(
      within(own)
        .getAllByRole('button')
        .map((button) => button.textContent),
    ).toEqual(['Passwort zurücksetzen'])
  })

  it('switches a game for all rooms and says why one is not offered although it is on', async () => {
    const user = userEvent.setup()
    const { onSwitchGame } = renderSignedIn({
      siteSettings: {
        ...NO_KEY_AND_TEST_ROUND_OFF,
        games: [
          ESTIMATION,
          {
            id: 'poster',
            name: 'Filmplakate',
            switchedOn: true,
            obstacle: 'Es fehlt der Schlüssel.',
            averageRating: null,
            ratings: 0,
          },
          {
            id: 'musicQuiz',
            name: 'Musikquiz',
            switchedOn: true,
            obstacle: null,
            averageRating: null,
            ratings: 0,
          },
        ],
      },
    })
    openArea('Spiele')

    expect(screen.getAllByRole('switch', { name: 'Musikquiz' })).toHaveLength(1)
    expect(screen.getByText('Wird nicht angeboten: Es fehlt der Schlüssel.')).toBeInTheDocument()
    await user.click(screen.getByRole('switch', { name: 'Schätzduell' }))
    expect(onSwitchGame).toHaveBeenCalledExactlyOnceWith('estimation', false)
  })

  it('shows how the players rated each game, on average', () => {
    renderSignedIn({
      siteSettings: {
        ...NO_KEY_AND_TEST_ROUND_OFF,
        games: [
          { ...ESTIMATION, averageRating: 4.25, ratings: 12 },
          { ...ESTIMATION, id: 'taboo', name: 'Tabu', averageRating: 5, ratings: 1 },
          { ...ESTIMATION, id: 'musicQuiz', name: 'Musikquiz' },
        ],
      },
    })
    openArea('Spiele')

    expect(screen.getByText('4,3 von 5').parentElement).toHaveTextContent(
      '4,3 von 5 (12 Bewertungen)',
    )
    expect(screen.getByText('5,0 von 5').parentElement).toHaveTextContent('5,0 von 5 (1 Bewertung)')
    expect(screen.getByText('Noch keine Bewertung')).toBeInTheDocument()
  })

  it('switches the maintenance mode, which every other area then points to', async () => {
    const user = userEvent.setup()
    const { onSwitchMaintenance, change } = renderSignedIn({
      siteSettings: NO_KEY_AND_TEST_ROUND_OFF,
    })
    openArea('Server')
    await user.click(screen.getByRole('switch', { name: 'Wartungsmodus' }))
    expect(onSwitchMaintenance).toHaveBeenCalledExactlyOnceWith(true)

    change({ siteSettings: { ...NO_KEY_AND_TEST_ROUND_OFF, maintenance: true } })
    openArea('Übersicht')

    expect(screen.getByText(/Der Wartungsmodus ist an/)).toBeInTheDocument()
  })

  it('sends an announcement and empties the field only once it was sent', async () => {
    const user = userEvent.setup()
    const { onSendAnnouncement, change } = renderSignedIn()
    openArea('Server')
    const field = screen.getByLabelText('Durchsage an alle Räume')
    expect(screen.getByRole('button', { name: 'An 1 Raum senden' })).toBeDisabled()

    await user.type(field, 'Gleich Neustart')
    await user.click(screen.getByRole('button', { name: 'An 1 Raum senden' }))
    expect(onSendAnnouncement).toHaveBeenCalledExactlyOnceWith('Gleich Neustart')
    expect(field).toHaveValue('Gleich Neustart')

    change({ announcedTo: 1 })
    expect(screen.getByRole('status')).toHaveTextContent('Durchsage an 1 Raum gesendet.')
    expect(field).toHaveValue('')
  })

  it('shows the log and asks for it only there', () => {
    const { onShowAdminLog } = renderSignedIn({
      adminLog: [
        { at: new Date(2026, 10, 28, 21, 5).getTime(), actor: 'anna', text: 'Angemeldet' },
      ],
    })
    expect(onShowAdminLog).not.toHaveBeenCalled()

    openArea('Protokoll')

    expect(onShowAdminLog).toHaveBeenCalledOnce()
    expect(screen.getByRole('listitem')).toHaveTextContent('28.11.26, 21:05annaAngemeldet')
  })

  it('counts the open reports beside their area and marks one as done', () => {
    const { onShowReports, onSettleReport } = renderSignedIn({
      reports: { type: 'reportsView', open: 1, reports: [REPORT_OF_BEN] },
    })
    expect(onShowReports).toHaveBeenCalled()

    openArea('Meldungen (1)')

    const report = within(screen.getByRole('list', { name: 'Meldungen' }))
    expect(report.getByRole('heading')).toHaveTextContent('Falsche Frage oder Antwort')
    expect(report.getByText('Es sind 157 Meter.')).toBeInTheDocument()
    expect(report.getByText('Wie hoch ist der Kölner Dom?')).toHaveTextContent('(12)')
    expect(report.getByText('Ben in Raum K7PQM')).toBeInTheDocument()

    fireEvent.click(report.getByRole('button', { name: 'Als erledigt markieren' }))
    expect(onSettleReport).toHaveBeenCalledExactlyOnceWith(7, true)
  })

  it('leads from a report to its entry, unless the entry is a film from TMDB', () => {
    renderSignedIn({
      content: CONTENT,
      reports: {
        type: 'reportsView',
        open: 2,
        reports: [
          REPORT_OF_BEN,
          {
            ...REPORT_OF_BEN,
            id: 8,
            game: 'posterRound',
            entries: [{ id: '603', text: 'Matrix' }],
          },
        ],
      },
    })
    openArea('Meldungen (2)')

    fireEvent.click(screen.getByRole('button', { name: 'Eintrag bearbeiten' }))

    expect(screen.getByRole('button', { name: 'Inhalte' })).toHaveAttribute('aria-current', 'page')
    expect(CONTENT.onOpen).toHaveBeenCalledExactlyOnceWith({ game: 'estimationDuel', entry: '12' })
  })

  it('keeps the question of a running round to itself', () => {
    renderSignedIn({
      reports: {
        type: 'reportsView',
        open: 1,
        reports: [{ ...REPORT_OF_BEN, entries: [], entriesHidden: true }],
      },
    })

    openArea('Meldungen (1)')

    expect(screen.getByText('Wird gezeigt, sobald die Runde vorbei ist.')).toBeInTheDocument()
  })

  it('shows settled reports apart and opens one again', () => {
    const { onSettleReport } = renderSignedIn({
      reports: {
        type: 'reportsView',
        open: 0,
        reports: [{ ...REPORT_OF_BEN, doneAt: REPORT_OF_BEN.at, doneBy: 'anna' }],
      },
    })
    openArea('Meldungen')
    expect(screen.getByText('Gerade ist nichts offen.')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Erledigt' }))
    expect(screen.getByText('28.11.26, 21:05 von anna')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Wieder öffnen' }))

    expect(onSettleReport).toHaveBeenCalledExactlyOnceWith(7, false)
  })

  describe('statistics', () => {
    const LAST_DAYS = Array.from({ length: 30 }, (_, index) => ({
      day: `2026-11-${String(index + 1).padStart(2, '0')}`,
      rooms: index === 27 ? 2 : index === 29 ? 1 : 0,
      players: index === 27 ? 9 : index === 29 ? 4 : 0,
    }))
    const USAGE: UsageStatisticsView = {
      type: 'usageStatisticsView',
      days: 30,
      countedSince: '2026-11-20',
      perDay: LAST_DAYS,
      games: [
        { id: 'estimation', name: 'Schätzduell', finished: 5, skipped: 2, abandoned: 1 },
        { id: 'bluff', name: 'Bluff', finished: 1, skipped: 0, abandoned: 0 },
      ],
      unplayedGames: ['Tabu', 'Zeitstrahl'],
    }

    it('shows rooms, players and how the games ended', () => {
      renderSignedIn({ usage: USAGE })
      openArea('Statistik')

      expect(screen.getByRole('figure', { name: 'Räume pro Tag' })).toHaveTextContent(
        'Räume3Höchster Tag Sa., 28.11.: 2',
      )
      expect(screen.getByRole('figure', { name: 'Spieler pro Tag' })).toHaveTextContent(
        'Spieler13Höchster Tag Sa., 28.11.: 9',
      )
      expect(screen.getByText(/Gezählt seit 20\.11\.26/)).toBeInTheDocument()
      const games = screen.getByRole('table', { name: 'Gespielte Spiele' })
      expect(
        within(games)
          .getAllByRole('row')
          .slice(1)
          .map((row) => [...row.children].map((cell) => cell.textContent)),
      ).toEqual([
        ['Schätzduell', '5', '2', '1'],
        ['Bluff', '1', '0', '0'],
      ])
      expect(screen.getByText('Tabu, Zeitstrahl')).toBeInTheDocument()
    })

    it('names the day the pointer is on', () => {
      renderSignedIn({ usage: USAGE })
      openArea('Statistik')
      const bars = screen.getByTestId('rooms-bars')
      vi.spyOn(bars, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 300, 100))
      const rooms = screen.getByRole('figure', { name: 'Räume pro Tag' })

      fireEvent.pointerMove(bars, { clientX: 295 })
      expect(rooms).toHaveTextContent('Mo., 30.11.: 1')

      fireEvent.pointerLeave(bars)
      expect(rooms).toHaveTextContent('Höchster Tag')
    })

    it('asks for another period and shows nothing of the one before', () => {
      const { onShowUsage } = renderSignedIn({ usage: USAGE })
      expect(onShowUsage).not.toHaveBeenCalled()
      openArea('Statistik')
      expect(onShowUsage).toHaveBeenLastCalledWith(30)

      openArea('7 Tage')

      expect(onShowUsage).toHaveBeenLastCalledWith(7)
      expect(screen.getByRole('button', { name: '7 Tage' })).toHaveAttribute('aria-pressed', 'true')
      expect(screen.queryByRole('figure')).not.toBeInTheDocument()
    })

    it('says so while nothing has been counted', () => {
      renderSignedIn({
        usage: {
          ...USAGE,
          countedSince: null,
          perDay: LAST_DAYS.map((day) => ({ ...day, rooms: 0, players: 0 })),
          games: [],
        },
      })
      openArea('Statistik')

      expect(screen.getByText(/Noch wurde nichts gezählt/)).toBeInTheDocument()
      expect(screen.getByText('In diesem Zeitraum wurde noch kein Spiel beendet.')).toBeVisible()
      expect(screen.queryByRole('figure')).not.toBeInTheDocument()
    })
  })

  it('leaves a problem behind when another area is opened', () => {
    const { onDismissProblem } = renderSignedIn({ problem: 'Das geht nicht.' })

    openArea('Konten')

    expect(onDismissProblem).toHaveBeenCalledOnce()
  })
})
