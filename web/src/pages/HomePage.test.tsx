import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HomePage } from './HomePage'

describe('HomePage', () => {
  it('shows the FriendsDuel logo as its title', () => {
    render(<HomePage onOpenRoom={vi.fn()} onFindRoom={vi.fn()} />)

    expect(
      within(screen.getByRole('heading', { name: 'FriendsDuel' })).getByRole('img', {
        name: 'FriendsDuel',
      }),
    ).toBeInTheDocument()
  })

  it('offers the site admin a way into the admin area', () => {
    render(<HomePage onOpenRoom={vi.fn()} onFindRoom={vi.fn()} />)

    expect(screen.getByRole('link', { name: 'Admin-Bereich' })).toHaveAttribute('href', '/admin')
  })

  it('stands on the studio stage', () => {
    render(<HomePage onOpenRoom={vi.fn()} onFindRoom={vi.fn()} />)

    expect(within(screen.getByTestId('stage')).getByRole('main')).toBeInTheDocument()
  })

  it('offers the figure kit with its preview beside nickname and team for opening a room', () => {
    render(<HomePage onOpenRoom={vi.fn()} onFindRoom={vi.fn()} />)

    const seatForm = screen.getByRole('form', { name: 'Raum eröffnen' })
    expect(within(seatForm).getByLabelText('Spitzname')).toBeInTheDocument()
    expect(within(seatForm).getByRole('group', { name: 'Team' })).toBeInTheDocument()
    expect(within(seatForm).getByRole('img', { name: 'Vorschau' })).toBeInTheDocument()
    expect(
      within(seatForm).getByRole('group', { name: 'Frisur oder Kopfbedeckung' }),
    ).toBeInTheDocument()
  })

  it('asks to open a room with the entered nickname, the chosen team and the built figure', async () => {
    const user = userEvent.setup()
    const onOpenRoom = vi.fn()
    render(<HomePage onOpenRoom={onOpenRoom} onFindRoom={vi.fn()} />)

    await user.type(screen.getByLabelText('Spitzname'), 'Marc')
    await user.click(screen.getByRole('radio', { name: 'Krone' }))
    await user.click(screen.getByRole('radio', { name: 'Blau' }))
    await user.click(screen.getByRole('button', { name: 'Raum eröffnen' }))

    expect(onOpenRoom).toHaveBeenCalledExactlyOnceWith(
      'Marc',
      'BLUE',
      expect.objectContaining({ hair: 'CROWN' }),
    )
  })

  it('asks for a team instead of opening a room when none is chosen', async () => {
    const user = userEvent.setup()
    const onOpenRoom = vi.fn()
    render(<HomePage onOpenRoom={onOpenRoom} onFindRoom={vi.fn()} />)

    await user.type(screen.getByLabelText('Spitzname'), 'Marc')
    await user.click(screen.getByRole('button', { name: 'Raum eröffnen' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Bitte wähle ein Team.')
    expect(onOpenRoom).not.toHaveBeenCalled()
  })

  it('shows why the server rejected the attempt', () => {
    render(
      <HomePage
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
    render(<HomePage onOpenRoom={vi.fn()} onFindRoom={onFindRoom} />)

    await user.type(screen.getByLabelText('Raum-Code'), 'k7pqm')
    await user.click(screen.getByRole('button', { name: 'Raum suchen' }))

    expect(onFindRoom).toHaveBeenCalledExactlyOnceWith('k7pqm')
  })
})
