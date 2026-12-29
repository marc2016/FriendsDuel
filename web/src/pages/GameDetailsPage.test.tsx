import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { RANDOM_NICKNAMES } from '@/lib/randomNickname'
import { catalogGame } from '@/test/catalog'
import { ANY_AVATAR } from '@/test/rooms'
import { GameDetailsPage } from './GameDetailsPage'

const GAMES = [
  catalogGame('estimationDuel', 'Schätzduell', 'AGAINST_BOTS'),
  catalogGame('tapRace', 'Tipp-Rennen', 'ALONE'),
  catalogGame('taboo', 'Tabu', 'IMPOSSIBLE'),
]

function detailsOf(gameId: string, props: Partial<ComponentProps<typeof GameDetailsPage>> = {}) {
  return (
    <GameDetailsPage
      gameId={gameId}
      games={GAMES}
      onShowCatalog={vi.fn()}
      onStart={vi.fn()}
      onStartWithoutPlaying={vi.fn()}
      onGo={vi.fn()}
      {...props}
    />
  )
}

describe('GameDetailsPage', () => {
  beforeEach(() => window.localStorage.clear())

  it('shows what the game is about and how it goes', () => {
    render(detailsOf('estimationDuel'))

    expect(screen.getByRole('heading', { name: 'Schätzduell' })).toBeInTheDocument()
    expect(screen.getByText('Worum es bei Schätzduell geht.')).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'So geht’s' })).toHaveTextContent('Erst das eine.')
  })

  it('opens a quick game for a guest with a random nickname, and only once', async () => {
    const onStart = vi.fn()
    render(detailsOf('estimationDuel', { onStart }))

    const open = screen.getByRole('button', { name: 'Schnelles Spiel eröffnen' })
    await userEvent.dblClick(open)

    expect(onStart).toHaveBeenCalledOnce()
    const [nickname, , bots] = onStart.mock.calls[0]
    expect(RANDOM_NICKNAMES).toContain(nickname)
    expect(bots).toBeNull()
  })

  it('opens a quick game that this device only runs', async () => {
    const user = userEvent.setup()
    const onStart = vi.fn()
    const onStartWithoutPlaying = vi.fn()
    render(detailsOf('estimationDuel', { onStart, onStartWithoutPlaying }))

    await user.click(screen.getByRole('checkbox', { name: 'Ich spiele selbst mit' }))
    expect(screen.queryByRole('textbox', { name: 'Du spielst als' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Mit Bots starten' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Schnelles Spiel eröffnen' }))

    expect(onStartWithoutPlaying).toHaveBeenCalledOnce()
    expect(onStart).not.toHaveBeenCalled()
  })

  it('takes nickname and figure of an account that is resumed later', async () => {
    const onStart = vi.fn()
    const { rerender } = render(detailsOf('estimationDuel', { onStart }))
    const account = { username: 'marc', nickname: 'Marc', avatar: ANY_AVATAR }
    rerender(detailsOf('estimationDuel', { onStart, account }))

    await userEvent.click(screen.getByRole('button', { name: 'Schnelles Spiel eröffnen' }))

    expect(onStart).toHaveBeenCalledExactlyOnceWith('Marc', ANY_AVATAR, null)
  })

  it('starts with the chosen number of bots and remembers the own nickname', async () => {
    const user = userEvent.setup()
    const onStart = vi.fn()
    const { unmount } = render(detailsOf('estimationDuel', { onStart }))

    await user.clear(screen.getByRole('textbox', { name: 'Du spielst als' }))
    await user.type(screen.getByRole('textbox', { name: 'Du spielst als' }), 'Anna')
    await user.clear(screen.getByLabelText('Anzahl Bots'))
    expect(screen.getByRole('button', { name: 'Mit Bots starten' })).toBeDisabled()
    await user.type(screen.getByLabelText('Anzahl Bots'), '5')
    await user.click(screen.getByRole('button', { name: 'Mit Bots starten' }))

    expect(onStart).toHaveBeenCalledExactlyOnceWith('Anna', expect.anything(), 5)
    unmount()
    render(detailsOf('tapRace'))
    expect(screen.getByRole('textbox', { name: 'Du spielst als' })).toHaveValue('Anna')
  })

  it('offers to try a game alone that bots sit out', async () => {
    const onStart = vi.fn()
    render(detailsOf('tapRace', { onStart }))

    expect(screen.queryByLabelText('Anzahl Bots')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Allein ausprobieren' }))

    expect(onStart).toHaveBeenCalledExactlyOnceWith(expect.anything(), expect.anything(), 1)
  })

  it('only offers a game with friends that needs other people', () => {
    render(detailsOf('taboo'))

    expect(screen.getByText(/braucht Mitspieler/)).toBeInTheDocument()
    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual([
      'Figur bearbeiten',
      'Schnelles Spiel eröffnen',
    ])
  })

  it('gives the buttons back after a rejection', async () => {
    const { rerender } = render(detailsOf('estimationDuel'))
    await userEvent.click(screen.getByRole('button', { name: 'Mit Bots starten' }))
    expect(screen.getByRole('button', { name: 'Mit Bots starten' })).toBeDisabled()

    rerender(detailsOf('estimationDuel', { problem: 'Der Spitzname ist zu kurz.' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Der Spitzname ist zu kurz.')
    expect(screen.getByRole('button', { name: 'Mit Bots starten' })).toBeEnabled()
  })

  it('says so when the game is not on offer', () => {
    render(detailsOf('noSuchGame'))

    expect(screen.getByText('Dieses Spiel gibt es gerade nicht.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Alle Spiele' })).toHaveAttribute('href', '/spiele')
  })
})
