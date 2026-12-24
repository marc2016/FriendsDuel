import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { AccountSummaryView, RoomSummaryView, SiteSettingsView } from '@/generated/messages'
import { SiteAdminPage } from './SiteAdminPage'

const EVENING_OF_K7PQM: RoomSummaryView = {
  code: 'K7PQM',
  phase: 'ROUND',
  players: 4,
  connectedPlayers: 3,
  openedAt: new Date(2026, 10, 28, 20, 0).getTime(),
  lastActivityAt: new Date(2026, 10, 28, 21, 5).getTime(),
}

const LOBBY_OF_ZX3RT: RoomSummaryView = {
  code: 'ZX3RT',
  phase: 'LOBBY',
  players: 1,
  connectedPlayers: 1,
  openedAt: new Date(2026, 10, 28, 21, 0).getTime(),
  lastActivityAt: new Date(2026, 10, 28, 21, 0).getTime(),
}

const MARC_L: AccountSummaryView = {
  username: 'marc_l',
  nickname: 'Marc',
  registeredAt: new Date(2026, 11, 6, 20, 0).getTime(),
  evenings: 3,
}

const ANNA: AccountSummaryView = {
  username: 'anna',
  nickname: 'anna',
  registeredAt: new Date(2026, 11, 1, 18, 30).getTime(),
  evenings: 0,
}

const ACCOUNT_CONTROLS = {
  onShowAccounts: vi.fn(),
  onResetPassword: vi.fn(),
  onDeleteAccount: vi.fn(),
}

const SETTINGS_CONTROLS = {
  onShowSiteSettings: vi.fn(),
  onSaveTmdbApiKey: vi.fn(),
  onRemoveTmdbApiKey: vi.fn(),
  onSwitchTestRound: vi.fn(),
  onSwitchMusicQuiz: vi.fn(),
  onSaveLanguageModel: vi.fn(),
  onRemoveLanguageModel: vi.fn(),
  onSwitchThinkingBots: vi.fn(),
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
    ).toEqual(['Schließen'])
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
        }}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
      />,
    )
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
        }}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
        onSwitchTestRound={onSwitchTestRound}
      />,
    )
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
        }}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
        onSwitchMusicQuiz={onSwitchMusicQuiz}
      />
    )
    const { rerender } = render(page(false))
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
        }}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
      />
    )
    const { rerender } = render(page(false))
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
        }}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
        onSaveTmdbApiKey={onSaveTmdbApiKey}
      />,
    )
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
        }}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
      />
    )
    const { rerender } = render(page(false))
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
        }}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
      />,
    )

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
        }}
        onSignIn={() => {}}
        onCloseRoom={() => {}}
        {...ACCOUNT_CONTROLS}
        {...SETTINGS_CONTROLS}
        onRemoveTmdbApiKey={onRemoveTmdbApiKey}
      />
    )
    const { rerender } = render(page(false))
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
})
