import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PhoneMenu } from './PhoneMenu'
import { RoomAccountField } from './RoomAccountField'

const ACTIONS = { onRegister: vi.fn(), onSignIn: vi.fn(), onSignOut: vi.fn() }

describe('RoomAccountField', () => {
  it('lets a guest sign in with username and password without leaving the seat', async () => {
    const user = userEvent.setup()
    const onSignIn = vi.fn()
    render(<RoomAccountField {...ACTIONS} onSignIn={onSignIn} />)

    await user.click(screen.getByRole('button', { name: 'Konto' }))
    const dialog = screen.getByRole('dialog', { name: 'Konto' })
    await user.type(within(dialog).getByLabelText('Benutzername'), 'marc_l')
    await user.type(within(dialog).getByLabelText('Passwort'), 'geheim12')
    await user.click(within(dialog).getByRole('button', { name: 'Anmelden' }))

    expect(onSignIn).toHaveBeenCalledExactlyOnceWith('marc_l', 'geheim12')
  })
  it('lets a signed-in player sign out without leaving the seat', async () => {
    const user = userEvent.setup()
    const onSignOut = vi.fn()
    render(
      <RoomAccountField
        {...ACTIONS}
        onSignOut={onSignOut}
        account={{ username: 'marc_l', nickname: 'Marc', avatar: null }}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Konto' }))
    const dialog = screen.getByRole('dialog', { name: 'Konto' })
    expect(dialog).toHaveTextContent('Angemeldet als Marc')
    expect(within(dialog).queryByLabelText('Passwort')).not.toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Abmelden' }))

    expect(onSignOut).toHaveBeenCalledOnce()
  })
  it('tells a guest that signing in links only the next joined seat to the account', async () => {
    const user = userEvent.setup()
    render(<RoomAccountField {...ACTIONS} />)

    await user.click(screen.getByRole('button', { name: 'Konto' }))

    expect(screen.getByRole('dialog', { name: 'Konto' })).toHaveTextContent(
      'Du spielst auf deinem Platz weiter. Deinem Konto gehört erst ein Platz, mit dem du angemeldet beitrittst.',
    )
  })

  it('tells a guest before joining that the evening counts for the account', async () => {
    const user = userEvent.setup()
    render(<RoomAccountField {...ACTIONS} beforeJoining />)

    await user.click(screen.getByRole('button', { name: 'Konto' }))

    expect(screen.getByRole('dialog', { name: 'Konto' })).toHaveTextContent(
      'Melde dich an, bevor du mitspielst, dann zählt der Abend für dein Konto.',
    )
  })

  it('takes a problem along when it closes, and closes the menu it stands in', async () => {
    const user = userEvent.setup()
    const onDismissProblem = vi.fn()
    render(
      <PhoneMenu kind="player">
        <RoomAccountField {...ACTIONS} onDismissProblem={onDismissProblem} />
      </PhoneMenu>,
    )

    await user.click(screen.getByRole('button', { name: 'Menü' }))
    await user.click(screen.getByRole('button', { name: 'Konto' }))
    onDismissProblem.mockClear()
    await user.click(screen.getByRole('button', { name: 'Schließen' }))

    expect(onDismissProblem).toHaveBeenCalledOnce()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
