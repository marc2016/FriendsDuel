import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { SignedInPlayer } from '@/account/account'
import type { Avatar, PastEveningView, ProfileView } from '@/generated/messages'
import { buildFigure, openFigureDialog } from '@/test/figureDialog'
import { ANY_AVATAR } from '@/test/rooms'
import { ProfilePage } from './ProfilePage'

const WITH_CROWN: Avatar = { ...ANY_AVATAR, hair: 'CROWN' }
const MARC: SignedInPlayer = { username: 'marc_l', nickname: 'Marc', avatar: WITH_CROWN }

const NOT_PLAYED_YET = { played: 0, won: 0, winRate: null, history: [] }

const ACTIONS = {
  onShowProfile: vi.fn(),
  onSaveProfile: vi.fn(),
  onRegister: vi.fn(),
  onSignIn: vi.fn(),
  onChangePassword: vi.fn(),
  onDeleteOwnAccount: vi.fn(),
  onShowOwnRooms: vi.fn(),
  onEnterRoom: vi.fn(),
  onCloseRoom: vi.fn(),
}

const PROFILE_OF_MARC: ProfileView = {
  type: 'profileView',
  username: 'marc_l',
  nickname: 'Marc',
  avatar: null,
  ...NOT_PLAYED_YET,
}

describe('ProfilePage', () => {
  it('shows a visitor who is not signed in no profile but the offer to sign in or register', () => {
    render(<ProfilePage {...ACTIONS} />)

    expect(screen.queryByRole('form', { name: 'Profil' })).not.toBeInTheDocument()
    const account = screen.getByRole('form', { name: 'Konto' })
    expect(within(account).getByRole('button', { name: 'Anmelden' })).toBeInTheDocument()
    expect(within(account).getByRole('button', { name: 'Registrieren' })).toBeInTheDocument()
  })
  it('asks for the profile of the signed-in account when it is shown', () => {
    const onShowProfile = vi.fn()
    render(<ProfilePage {...ACTIONS} onShowProfile={onShowProfile} account={MARC} />)

    expect(onShowProfile).toHaveBeenCalledOnce()
  })
  it('shows the saved nickname and figure of the profile with the username for signing in', async () => {
    const user = userEvent.setup()
    render(
      <ProfilePage
        {...ACTIONS}
        account={MARC}
        profile={{
          type: 'profileView',
          username: 'marc_l',
          nickname: 'Marc',
          avatar: WITH_CROWN,
          ...NOT_PLAYED_YET,
        }}
      />,
    )

    const profile = screen.getByRole('form', { name: 'Profil' })
    expect(profile).toHaveTextContent('marc_l')
    expect(within(profile).getByLabelText('Spitzname')).toHaveValue('Marc')
    expect(within(profile).getByRole('img', { name: 'Deine Figur' })).toBeInTheDocument()
    expect(within(profile).queryByRole('group', { name: 'Stufe' })).not.toBeInTheDocument()
    expect(screen.queryByRole('form', { name: 'Konto' })).not.toBeInTheDocument()
    const dialog = await openFigureDialog(user, profile)
    expect(within(dialog).getByRole('radio', { name: 'Krone' })).toBeChecked()
  })
  it('saves the changed nickname and the built figure of the profile', async () => {
    const user = userEvent.setup()
    const onSaveProfile = vi.fn()
    render(
      <ProfilePage
        {...ACTIONS}
        onSaveProfile={onSaveProfile}
        account={MARC}
        profile={{
          type: 'profileView',
          username: 'marc_l',
          nickname: 'marc_l',
          avatar: null,
          ...NOT_PLAYED_YET,
        }}
      />,
    )

    await user.clear(screen.getByLabelText('Spitzname'))
    await user.type(screen.getByLabelText('Spitzname'), 'Marc')
    await buildFigure(user, 'Krone')
    await user.click(screen.getByRole('button', { name: 'Speichern' }))

    expect(onSaveProfile).toHaveBeenCalledExactlyOnceWith(
      'Marc',
      expect.objectContaining({ hair: 'CROWN' }),
    )
  })
  it('keeps a figure finished in the dialog unsaved until Speichern is pressed', async () => {
    const user = userEvent.setup()
    const onSaveProfile = vi.fn()
    render(
      <ProfilePage
        {...ACTIONS}
        onSaveProfile={onSaveProfile}
        account={MARC}
        profile={{ ...PROFILE_OF_MARC, avatar: WITH_CROWN }}
      />,
    )

    await buildFigure(user, 'Mütze')
    expect(onSaveProfile).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Speichern' }))

    expect(onSaveProfile).toHaveBeenCalledExactlyOnceWith('Marc', { ...WITH_CROWN, hair: 'BEANIE' })
  })
  it('shows why saving the profile was rejected in the profile', () => {
    render(
      <ProfilePage
        {...ACTIONS}
        account={MARC}
        profile={{
          type: 'profileView',
          username: 'marc_l',
          nickname: 'Marc',
          avatar: null,
          ...NOT_PLAYED_YET,
        }}
        problem="Der Spitzname muss 2 bis 20 Zeichen lang sein."
      />,
    )

    expect(
      within(screen.getByRole('form', { name: 'Profil' })).getByRole('alert'),
    ).toHaveTextContent('Der Spitzname muss 2 bis 20 Zeichen lang sein.')
  })
  it('shows four evenings played, two won and a win rate of 50 %', () => {
    render(
      <ProfilePage
        {...ACTIONS}
        account={MARC}
        profile={{
          type: 'profileView',
          username: 'marc_l',
          nickname: 'Marc',
          avatar: null,
          played: 4,
          won: 2,
          winRate: 50,
          history: [],
        }}
      />,
    )

    const evenings = screen.getByRole('region', { name: 'Abende' })
    expect(evenings).toHaveTextContent('4 gespielt')
    expect(evenings).toHaveTextContent('2 gewonnen')
    expect(evenings).toHaveTextContent('50 % Siegquote')
  })
  it('shows no evenings played or won and instead of a win rate that no evening has counted yet', () => {
    render(
      <ProfilePage
        {...ACTIONS}
        account={MARC}
        profile={{
          type: 'profileView',
          username: 'marc_l',
          nickname: 'Marc',
          avatar: null,
          ...NOT_PLAYED_YET,
        }}
      />,
    )

    const evenings = screen.getByRole('region', { name: 'Abende' })
    expect(evenings).toHaveTextContent('0 gespielt')
    expect(evenings).toHaveTextContent('0 gewonnen')
    expect(evenings).not.toHaveTextContent('Siegquote')
    expect(evenings).toHaveTextContent('Noch kein Abend gezählt.')
    expect(screen.queryByRole('list', { name: 'Verlauf' })).not.toBeInTheDocument()
  })
  it('shows an evening won in red with its date, score and every player of both teams', () => {
    render(
      <ProfilePage
        {...ACTIONS}
        account={MARC}
        profile={{
          type: 'profileView',
          username: 'marc_l',
          nickname: 'Marc',
          avatar: null,
          played: 1,
          won: 1,
          winRate: 100,
          history: [
            {
              evening: 'e1',
              finishedAt: Date.parse('2026-12-05T21:30:00Z'),
              ownTeam: 'RED',
              outcome: 'WON',
              teams: [
                { team: 'RED', name: 'Rot', score: 120, nicknames: ['Marc', 'Anna'] },
                { team: 'BLUE', name: 'Blau', score: 90, nicknames: ['Ben', 'Clara'] },
              ],
            },
          ],
        }}
      />,
    )

    const [entry] = within(screen.getByRole('list', { name: 'Verlauf' })).getAllByRole('listitem')
    expect(entry).toHaveTextContent('5. Dezember 2026')
    expect(entry).toHaveTextContent('Team Rot')
    expect(entry).toHaveTextContent('gewonnen')
    expect(entry).toHaveTextContent('120 : 90')
    expect(entry).toHaveTextContent('Rot: Marc, Anna')
    expect(entry).toHaveTextContent('Blau: Ben, Clara')
  })
  it('shows two evenings that finished at the same moment as two entries of their own', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const atTheSameMoment: Omit<PastEveningView, 'evening'> = {
      finishedAt: Date.parse('2026-12-05T21:30:00Z'),
      ownTeam: 'RED',
      outcome: 'DRAW',
      teams: [
        { team: 'RED', name: 'Rot', score: 10, nicknames: ['Marc'] },
        { team: 'BLUE', name: 'Blau', score: 10, nicknames: ['Ben'] },
      ],
    }
    render(
      <ProfilePage
        {...ACTIONS}
        account={MARC}
        profile={{
          type: 'profileView',
          username: 'marc_l',
          nickname: 'Marc',
          avatar: null,
          played: 2,
          won: 0,
          winRate: 0,
          history: [
            { evening: 'e1', ...atTheSameMoment },
            { evening: 'e2', ...atTheSameMoment },
          ],
        }}
      />,
    )

    expect(
      within(screen.getByRole('list', { name: 'Verlauf' })).getAllByRole('listitem'),
    ).toHaveLength(2)
    expect(consoleError).not.toHaveBeenCalled()
    consoleError.mockRestore()
  })
  it('changes the password with the current one and the new one', async () => {
    const user = userEvent.setup()
    const onChangePassword = vi.fn()
    render(
      <ProfilePage
        {...ACTIONS}
        onChangePassword={onChangePassword}
        account={MARC}
        profile={PROFILE_OF_MARC}
      />,
    )

    const form = screen.getByRole('form', { name: 'Passwort ändern' })
    await user.type(within(form).getByLabelText('Bisheriges Passwort'), 'geheim12')
    await user.type(within(form).getByLabelText('Neues Passwort'), 'neues-pw10')
    await user.click(within(form).getByRole('button', { name: 'Passwort ändern' }))

    expect(onChangePassword).toHaveBeenCalledExactlyOnceWith('geheim12', 'neues-pw10')
  })
  it('shows why changing the password was rejected next to the password and not in the profile', async () => {
    const user = userEvent.setup()
    const { rerender } = render(
      <ProfilePage {...ACTIONS} account={MARC} profile={PROFILE_OF_MARC} />,
    )
    const form = screen.getByRole('form', { name: 'Passwort ändern' })
    await user.click(within(form).getByRole('button', { name: 'Passwort ändern' }))

    rerender(
      <ProfilePage
        {...ACTIONS}
        account={MARC}
        profile={PROFILE_OF_MARC}
        problem="Das bisherige Passwort stimmt nicht."
      />,
    )

    expect(within(form).getByRole('alert')).toHaveTextContent(
      'Das bisherige Passwort stimmt nicht.',
    )
    expect(
      within(screen.getByRole('form', { name: 'Profil' })).queryByRole('alert'),
    ).not.toBeInTheDocument()
  })
  it('tells the player that the password is changed and every other device is signed out', () => {
    render(
      <ProfilePage
        {...ACTIONS}
        account={MARC}
        profile={PROFILE_OF_MARC}
        notice="Dein Passwort ist geändert. Alle anderen Geräte sind abgemeldet."
      />,
    )

    expect(screen.getByRole('status')).toHaveTextContent(
      'Dein Passwort ist geändert. Alle anderen Geräte sind abgemeldet.',
    )
  })
  it('deletes the own account only once the player confirms it with the password', async () => {
    const user = userEvent.setup()
    const onDeleteOwnAccount = vi.fn()
    render(
      <ProfilePage
        {...ACTIONS}
        onDeleteOwnAccount={onDeleteOwnAccount}
        account={MARC}
        profile={PROFILE_OF_MARC}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Konto löschen' }))
    const confirmation = screen.getByRole('alertdialog')
    await user.type(within(confirmation).getByLabelText('Passwort zur Bestätigung'), 'geheim12')
    expect(onDeleteOwnAccount).not.toHaveBeenCalled()
    await user.click(within(confirmation).getByRole('button', { name: 'Endgültig löschen' }))

    expect(onDeleteOwnAccount).toHaveBeenCalledExactlyOnceWith('geheim12')
  })
  it('shows why deleting the own account was rejected in the confirmation', async () => {
    const user = userEvent.setup()
    const { rerender } = render(
      <ProfilePage {...ACTIONS} account={MARC} profile={PROFILE_OF_MARC} />,
    )
    await user.click(screen.getByRole('button', { name: 'Konto löschen' }))
    await user.click(screen.getByRole('button', { name: 'Endgültig löschen' }))

    rerender(
      <ProfilePage
        {...ACTIONS}
        account={MARC}
        profile={PROFILE_OF_MARC}
        problem="Das Passwort stimmt nicht."
      />,
    )

    expect(within(screen.getByRole('alertdialog')).getByRole('alert')).toHaveTextContent(
      'Das Passwort stimmt nicht.',
    )
    expect(screen.getAllByRole('alert')).toHaveLength(1)
  })

  it('keeps the own account when the player cancels the confirmation', async () => {
    const user = userEvent.setup()
    const onDeleteOwnAccount = vi.fn()
    render(
      <ProfilePage
        {...ACTIONS}
        onDeleteOwnAccount={onDeleteOwnAccount}
        account={MARC}
        profile={PROFILE_OF_MARC}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Konto löschen' }))

    await user.click(screen.getByRole('button', { name: 'Abbrechen' }))

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(onDeleteOwnAccount).not.toHaveBeenCalled()
  })

  it('leads a signed-in player to the leaderboard', () => {
    render(<ProfilePage {...ACTIONS} account={MARC} />)

    expect(screen.getByRole('link', { name: 'Zur Bestenliste' })).toHaveAttribute(
      'href',
      '/bestenliste',
    )
  })
  it('leads back to the start page', () => {
    render(<ProfilePage {...ACTIONS} />)

    expect(screen.getByRole('link', { name: 'Zur Startseite' })).toHaveAttribute('href', '/')
  })
})
