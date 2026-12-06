import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { SignedInPlayer } from '@/account/account'
import type { Avatar } from '@/generated/messages'
import { ANY_AVATAR } from '@/test/rooms'
import { ProfilePage } from './ProfilePage'

const WITH_CROWN: Avatar = { ...ANY_AVATAR, hair: 'CROWN' }
const MARC: SignedInPlayer = { username: 'marc_l', nickname: 'Marc', avatar: WITH_CROWN }

const ACTIONS = {
  onShowProfile: vi.fn(),
  onSaveProfile: vi.fn(),
  onRegister: vi.fn(),
  onSignIn: vi.fn(),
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
  it('shows the saved nickname and figure of the profile with the username for signing in', () => {
    render(
      <ProfilePage
        {...ACTIONS}
        account={MARC}
        profile={{ type: 'profileView', username: 'marc_l', nickname: 'Marc', avatar: WITH_CROWN }}
      />,
    )

    const profile = screen.getByRole('form', { name: 'Profil' })
    expect(profile).toHaveTextContent('marc_l')
    expect(within(profile).getByLabelText('Spitzname')).toHaveValue('Marc')
    expect(within(profile).getByRole('radio', { name: 'Krone' })).toBeChecked()
    expect(screen.queryByRole('form', { name: 'Konto' })).not.toBeInTheDocument()
  })
  it('saves the changed nickname and the built figure of the profile', async () => {
    const user = userEvent.setup()
    const onSaveProfile = vi.fn()
    render(
      <ProfilePage
        {...ACTIONS}
        onSaveProfile={onSaveProfile}
        account={MARC}
        profile={{ type: 'profileView', username: 'marc_l', nickname: 'marc_l', avatar: null }}
      />,
    )

    await user.clear(screen.getByLabelText('Spitzname'))
    await user.type(screen.getByLabelText('Spitzname'), 'Marc')
    await user.click(screen.getByRole('radio', { name: 'Krone' }))
    await user.click(screen.getByRole('button', { name: 'Speichern' }))

    expect(onSaveProfile).toHaveBeenCalledExactlyOnceWith(
      'Marc',
      expect.objectContaining({ hair: 'CROWN' }),
    )
  })
  it('shows why saving the profile was rejected in the profile', () => {
    render(
      <ProfilePage
        {...ACTIONS}
        account={MARC}
        profile={{ type: 'profileView', username: 'marc_l', nickname: 'Marc', avatar: null }}
        problem="Der Spitzname muss 2 bis 20 Zeichen lang sein."
      />,
    )

    expect(
      within(screen.getByRole('form', { name: 'Profil' })).getByRole('alert'),
    ).toHaveTextContent('Der Spitzname muss 2 bis 20 Zeichen lang sein.')
  })
  it('leads back to the start page', () => {
    render(<ProfilePage {...ACTIONS} />)

    expect(screen.getByRole('link', { name: 'Zur Startseite' })).toHaveAttribute('href', '/')
  })
})
