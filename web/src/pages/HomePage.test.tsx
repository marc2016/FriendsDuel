import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { buildFigure, openFigureDialog } from '@/test/figureDialog'
import { ANY_AVATAR } from '@/test/rooms'
import { HomePage } from './HomePage'

const ACCOUNT_ACTIONS = {
  onOpenRoomWithoutPlaying: vi.fn(),
  onRegister: vi.fn(),
  onSignIn: vi.fn(),
  onSignOut: vi.fn(),
  onGo: vi.fn(),
  onShowOwnRooms: vi.fn(),
  onEnterRoom: vi.fn(),
  onCloseRoom: vi.fn(),
}

describe('HomePage', () => {
  it('shows the FriendsDuel logo as its title', () => {
    render(<HomePage {...ACCOUNT_ACTIONS} onOpenRoom={vi.fn()} onFindRoom={vi.fn()} />)

    expect(
      within(screen.getByRole('heading', { name: 'FriendsDuel' })).getByRole('img', {
        name: 'FriendsDuel',
      }),
    ).toBeInTheDocument()
  })

  it('offers the site admin a way into the admin area', () => {
    render(<HomePage {...ACCOUNT_ACTIONS} onOpenRoom={vi.fn()} onFindRoom={vi.fn()} />)

    expect(screen.getByRole('link', { name: 'Admin-Bereich' })).toHaveAttribute('href', '/admin')
  })

  it('opens a room without a nickname or team for whoever only runs it', async () => {
    const user = userEvent.setup()
    const onOpenRoom = vi.fn()
    const onOpenRoomWithoutPlaying = vi.fn()
    render(
      <HomePage
        {...ACCOUNT_ACTIONS}
        onOpenRoom={onOpenRoom}
        onOpenRoomWithoutPlaying={onOpenRoomWithoutPlaying}
        onFindRoom={vi.fn()}
      />,
    )

    await user.click(screen.getByRole('checkbox', { name: 'Ich spiele selbst mit' }))
    expect(screen.queryByLabelText('Spitzname')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Raum eröffnen' }))

    expect(onOpenRoomWithoutPlaying).toHaveBeenCalledOnce()
    expect(onOpenRoom).not.toHaveBeenCalled()
  })

  it('stands on the studio stage', () => {
    render(<HomePage {...ACCOUNT_ACTIONS} onOpenRoom={vi.fn()} onFindRoom={vi.fn()} />)

    expect(within(screen.getByTestId('stage')).getByRole('main')).toBeInTheDocument()
  })

  it('offers the figure kit with its preview in a dialog beside nickname and team for opening a room', async () => {
    const user = userEvent.setup()
    render(<HomePage {...ACCOUNT_ACTIONS} onOpenRoom={vi.fn()} onFindRoom={vi.fn()} />)

    const seatForm = screen.getByRole('form', { name: 'Raum eröffnen' })
    expect(within(seatForm).getByLabelText('Spitzname')).toBeInTheDocument()
    expect(within(seatForm).getByRole('group', { name: 'Team' })).toBeInTheDocument()
    expect(within(seatForm).getByRole('img', { name: 'Deine Figur' })).toBeInTheDocument()
    expect(
      screen.queryByRole('group', { name: 'Frisur oder Kopfbedeckung' }),
    ).not.toBeInTheDocument()
    const dialog = await openFigureDialog(user, seatForm)
    expect(within(dialog).getByRole('img', { name: 'Vorschau' })).toBeInTheDocument()
    expect(
      within(dialog).getByRole('group', { name: 'Frisur oder Kopfbedeckung' }),
    ).toBeInTheDocument()
  })

  it('asks to open a room with the entered nickname, the chosen team and the built figure', async () => {
    const user = userEvent.setup()
    const onOpenRoom = vi.fn()
    render(<HomePage {...ACCOUNT_ACTIONS} onOpenRoom={onOpenRoom} onFindRoom={vi.fn()} />)

    await user.type(screen.getByLabelText('Spitzname'), 'Marc')
    await buildFigure(user, 'Krone')
    await user.click(screen.getByRole('radio', { name: 'Blau' }))
    await user.click(screen.getByRole('button', { name: 'Raum eröffnen' }))

    expect(onOpenRoom).toHaveBeenCalledExactlyOnceWith(
      'Marc',
      'BLUE',
      expect.objectContaining({ hair: 'CROWN' }),
    )
  })

  it('prefills the saved nickname and figure of a signed-in player for opening a room', async () => {
    const user = userEvent.setup()
    render(
      <HomePage
        {...ACCOUNT_ACTIONS}
        account={{ username: 'marc_l', nickname: 'Marc', avatar: { ...ANY_AVATAR, hair: 'CROWN' } }}
        onOpenRoom={vi.fn()}
        onFindRoom={vi.fn()}
      />,
    )

    const seatForm = screen.getByRole('form', { name: 'Raum eröffnen' })
    expect(within(seatForm).getByLabelText('Spitzname')).toHaveValue('Marc')
    const dialog = await openFigureDialog(user, seatForm)
    expect(within(dialog).getByRole('radio', { name: 'Krone' })).toBeChecked()
  })

  it('asks for a team instead of opening a room when none is chosen', async () => {
    const user = userEvent.setup()
    const onOpenRoom = vi.fn()
    render(<HomePage {...ACCOUNT_ACTIONS} onOpenRoom={onOpenRoom} onFindRoom={vi.fn()} />)

    await user.type(screen.getByLabelText('Spitzname'), 'Marc')
    await user.click(screen.getByRole('button', { name: 'Raum eröffnen' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Bitte wähle ein Team.')
    expect(onOpenRoom).not.toHaveBeenCalled()
  })

  it('shows why the server rejected the attempt', () => {
    render(
      <HomePage
        {...ACCOUNT_ACTIONS}
        onOpenRoom={vi.fn()}
        onFindRoom={vi.fn()}
        problem="Der Spitzname muss 2 bis 20 Zeichen lang sein."
      />,
    )

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Der Spitzname muss 2 bis 20 Zeichen lang sein.',
    )
  })

  it('asks for the room with the entered code', async () => {
    const user = userEvent.setup()
    const onFindRoom = vi.fn()
    render(<HomePage {...ACCOUNT_ACTIONS} onOpenRoom={vi.fn()} onFindRoom={onFindRoom} />)

    await user.type(screen.getByLabelText('Raum-Code'), 'k7pqm')
    await user.click(screen.getByRole('button', { name: 'Raum suchen' }))

    expect(onFindRoom).toHaveBeenCalledExactlyOnceWith('k7pqm')
  })

  describe('searching without a room code', () => {
    it('asks for the code instead of searching when the field is empty', async () => {
      const user = userEvent.setup()
      const onFindRoom = vi.fn()
      render(<HomePage {...ACCOUNT_ACTIONS} onOpenRoom={vi.fn()} onFindRoom={onFindRoom} />)

      await user.click(screen.getByRole('button', { name: 'Raum suchen' }))

      const codeEntry = screen.getByRole('form', { name: 'Mit Code beitreten' })
      expect(within(codeEntry).getByRole('alert')).toHaveTextContent(
        'Bitte gib einen Raum-Code ein.',
      )
      expect(screen.queryByText(/Diesen Raum gibt es nicht/)).not.toBeInTheDocument()
      expect(onFindRoom).not.toHaveBeenCalled()
    })

    it('asks for the code instead of searching when the field holds only spaces', async () => {
      const user = userEvent.setup()
      const onFindRoom = vi.fn()
      render(<HomePage {...ACCOUNT_ACTIONS} onOpenRoom={vi.fn()} onFindRoom={onFindRoom} />)

      await user.type(screen.getByLabelText('Raum-Code'), '   ')
      await user.click(screen.getByRole('button', { name: 'Raum suchen' }))

      const codeEntry = screen.getByRole('form', { name: 'Mit Code beitreten' })
      expect(within(codeEntry).getByRole('alert')).toHaveTextContent(
        'Bitte gib einen Raum-Code ein.',
      )
      expect(onFindRoom).not.toHaveBeenCalled()
    })

    it('replaces the message about an unknown code', async () => {
      const user = userEvent.setup()
      const onFindRoom = vi.fn()
      render(
        <HomePage
          {...ACCOUNT_ACTIONS}
          onOpenRoom={vi.fn()}
          onFindRoom={onFindRoom}
          problem="Diesen Raum gibt es nicht. Prüfe den Code oder eröffne selbst einen Raum."
        />,
      )

      await user.click(screen.getByRole('button', { name: 'Raum suchen' }))

      expect(screen.getAllByRole('alert')).toHaveLength(1)
      expect(screen.getByRole('alert')).toHaveTextContent('Bitte gib einen Raum-Code ein.')
      expect(screen.queryByText(/Diesen Raum gibt es nicht/)).not.toBeInTheDocument()
      expect(onFindRoom).not.toHaveBeenCalled()
    })

    it('searches again and shows the answer of the server once a code is entered', async () => {
      const user = userEvent.setup()
      const onFindRoom = vi.fn()
      const { rerender } = render(
        <HomePage {...ACCOUNT_ACTIONS} onOpenRoom={vi.fn()} onFindRoom={onFindRoom} />,
      )
      await user.click(screen.getByRole('button', { name: 'Raum suchen' }))

      await user.type(screen.getByLabelText('Raum-Code'), 'NOROOM')
      await user.click(screen.getByRole('button', { name: 'Raum suchen' }))
      expect(onFindRoom).toHaveBeenCalledExactlyOnceWith('NOROOM')
      expect(screen.queryByText('Bitte gib einen Raum-Code ein.')).not.toBeInTheDocument()
      rerender(
        <HomePage
          {...ACCOUNT_ACTIONS}
          onOpenRoom={vi.fn()}
          onFindRoom={onFindRoom}
          problem="Diesen Raum gibt es nicht."
        />,
      )

      expect(screen.getByRole('alert')).toHaveTextContent('Diesen Raum gibt es nicht.')
    })

    it('no longer asks for the code once the visitor tries to open a room', async () => {
      const user = userEvent.setup()
      const onOpenRoom = vi.fn()
      render(<HomePage {...ACCOUNT_ACTIONS} onOpenRoom={onOpenRoom} onFindRoom={vi.fn()} />)
      await user.click(screen.getByRole('button', { name: 'Raum suchen' }))

      await user.type(screen.getByLabelText('Spitzname'), 'Marc')
      await user.click(screen.getByRole('radio', { name: 'Blau' }))
      await user.click(screen.getByRole('button', { name: 'Raum eröffnen' }))

      expect(onOpenRoom).toHaveBeenCalledOnce()
      expect(screen.queryByText('Bitte gib einen Raum-Code ein.')).not.toBeInTheDocument()
    })
  })

  it('lets a guest register with username and password', async () => {
    const user = userEvent.setup()
    const onRegister = vi.fn()
    render(
      <HomePage
        {...ACCOUNT_ACTIONS}
        onOpenRoom={vi.fn()}
        onFindRoom={vi.fn()}
        onRegister={onRegister}
      />,
    )

    const accountForm = screen.getByRole('form', { name: 'Konto' })
    await user.type(within(accountForm).getByLabelText('Benutzername'), 'marc_l')
    await user.type(within(accountForm).getByLabelText('Passwort'), 'geheim12')
    await user.click(within(accountForm).getByRole('button', { name: 'Registrieren' }))

    expect(onRegister).toHaveBeenCalledExactlyOnceWith('marc_l', 'geheim12')
  })

  it('lets a guest sign in with username and password', async () => {
    const user = userEvent.setup()
    const onSignIn = vi.fn()
    render(
      <HomePage
        {...ACCOUNT_ACTIONS}
        onOpenRoom={vi.fn()}
        onFindRoom={vi.fn()}
        onSignIn={onSignIn}
      />,
    )

    const accountForm = screen.getByRole('form', { name: 'Konto' })
    await user.type(within(accountForm).getByLabelText('Benutzername'), 'MARC_L')
    await user.type(within(accountForm).getByLabelText('Passwort'), 'geheim12')
    await user.click(within(accountForm).getByRole('button', { name: 'Anmelden' }))

    expect(onSignIn).toHaveBeenCalledExactlyOnceWith('MARC_L', 'geheim12')
  })

  it('shows a signed-in player their nickname and lets them sign out instead of registering', async () => {
    const user = userEvent.setup()
    const onSignOut = vi.fn()
    render(
      <HomePage
        {...ACCOUNT_ACTIONS}
        onOpenRoom={vi.fn()}
        onFindRoom={vi.fn()}
        account={{ username: 'marc_l', nickname: 'Marc', avatar: null }}
        onSignOut={onSignOut}
      />,
    )

    expect(screen.queryByRole('form', { name: 'Konto' })).not.toBeInTheDocument()
    const account = screen.getByRole('region', { name: 'Konto' })
    expect(account).toHaveTextContent('Angemeldet als Marc')
    await user.click(within(account).getByRole('button', { name: 'Abmelden' }))

    expect(onSignOut).toHaveBeenCalledOnce()
  })

  it('leads a signed-in player to the profile', () => {
    render(
      <HomePage
        {...ACCOUNT_ACTIONS}
        onOpenRoom={vi.fn()}
        onFindRoom={vi.fn()}
        account={{ username: 'marc_l', nickname: 'Marc', avatar: null }}
      />,
    )

    expect(
      within(screen.getByRole('region', { name: 'Konto' })).getByRole('link', { name: 'Profil' }),
    ).toHaveAttribute('href', '/profil')
  })

  it('leads a signed-in player to the leaderboard', () => {
    render(
      <HomePage
        {...ACCOUNT_ACTIONS}
        onOpenRoom={vi.fn()}
        onFindRoom={vi.fn()}
        account={{ username: 'marc_l', nickname: 'Marc', avatar: null }}
      />,
    )

    expect(
      within(screen.getByRole('region', { name: 'Konto' })).getByRole('link', {
        name: 'Bestenliste',
      }),
    ).toHaveAttribute('href', '/bestenliste')
  })

  it('shows why the server rejected a registration in the account form', async () => {
    const user = userEvent.setup()
    const { rerender } = render(
      <HomePage
        {...ACCOUNT_ACTIONS}
        onOpenRoom={vi.fn()}
        onFindRoom={vi.fn()}
        onRegister={vi.fn()}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Registrieren' }))

    rerender(
      <HomePage
        {...ACCOUNT_ACTIONS}
        onOpenRoom={vi.fn()}
        onFindRoom={vi.fn()}
        onRegister={vi.fn()}
        problem="Das Passwort muss mindestens 8 Zeichen lang sein."
      />,
    )

    expect(
      within(screen.getByRole('form', { name: 'Konto' })).getByRole('alert'),
    ).toHaveTextContent('Das Passwort muss mindestens 8 Zeichen lang sein.')
  })
})
