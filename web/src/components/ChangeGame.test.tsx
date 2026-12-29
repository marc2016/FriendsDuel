import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { GameChangeContext } from '@/connection/gameChange'
import type { PlayerView, RoomView } from '@/generated/messages'
import { catalogGame } from '@/test/catalog'
import { ADMIN_CHOOSES, ANY_AVATAR } from '@/test/rooms'
import { ChangeGame } from './ChangeGame'

const GAMES = [
  catalogGame('estimationDuel', 'Schätzduell', 'AGAINST_BOTS'),
  catalogGame('taboo', 'Tabu', 'IMPOSSIBLE'),
]

function player(nickname: string, bot: PlayerView['bot'] = null): PlayerView {
  return {
    nickname,
    bot,
    admin: nickname === 'Anna',
    self: nickname === 'Anna',
    connected: true,
    avatar: ANY_AVATAR,
  }
}

function room(changes: Partial<RoomView> = {}, second = player('Ben')): RoomView {
  return {
    phase: 'LOBBY',
    vote: null,
    choice: ADMIN_CHOOSES,
    playlist: [{ roundType: 'estimationDuel', settings: {}, multiplier: 1, hidden: false }],
    teams: [
      { id: 'RED', name: 'Rot', players: [player('Anna')] },
      { id: 'BLUE', name: 'Blau', players: [second] },
    ],
    ...changes,
  } as RoomView
}

function show(shown: RoomView) {
  const onChange = vi.fn()
  const onShowCatalog = vi.fn()
  render(
    <GameChangeContext value={{ games: GAMES, onShowCatalog, onChange }}>
      <ChangeGame room={shown} />
    </GameChangeContext>,
  )
  return { onChange, onShowCatalog }
}

const openGames = () => userEvent.click(screen.getByRole('button', { name: 'Spiel wechseln' }))
const game = (name: RegExp) => screen.getByRole('button', { name })

test('one tap changes the game and closes the list', async () => {
  const { onChange, onShowCatalog } = show(room())
  await openGames()
  expect(onShowCatalog).toHaveBeenCalled()
  expect(game(/Schätzduell.*Ausgewählt/)).toBeDisabled()

  await userEvent.click(game(/Tabu/))

  expect(onChange).toHaveBeenCalledExactlyOnceWith('taboo')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

test('the games can be searched', async () => {
  show(room())
  await openGames()
  await userEvent.type(screen.getByRole('searchbox', { name: 'Spiel suchen' }), 'tabu')
  const cards = within(screen.getByRole('list', { name: 'Spiele' })).getAllByRole('listitem')
  expect(cards).toHaveLength(1)
})

test('a room without any game lets the admin choose one', () => {
  show(room({ playlist: [] }))
  expect(screen.getByRole('button', { name: 'Spiel wählen' })).toBeVisible()
})

test('during a game the list says that it ends', async () => {
  show(room({ phase: 'ROUND' }))
  await openGames()
  expect(screen.getByText(/Das jetzige endet ohne Ergebnis/)).toBeVisible()
  expect(game(/Schätzduell.*Läuft gerade/)).toBeDisabled()
  expect(game(/Tabu/)).toBeEnabled()
})

test('after a game the same one can be played once more', async () => {
  const { onChange } = show(room({ phase: 'RESULT' }))
  await openGames()
  await userEvent.click(game(/Schätzduell.*Nochmal spielen/))
  expect(onChange).toHaveBeenCalledWith('estimationDuel')
})

test('alone with bots a game that needs people cannot be chosen', async () => {
  show(room({ phase: 'RESULT' }, player('Byte', 'MEDIUM')))
  await openGames()
  expect(game(/Tabu.*Nur mit Freunden/)).toBeDisabled()
})

test('an evening with a playlist or a vote has no such button', () => {
  const [entry] = room().playlist
  show(room({ playlist: [entry, entry] }))
  show(room({ choice: { ...ADMIN_CHOOSES, chooser: 'PLAYERS' } }))
  expect(screen.queryByRole('button')).not.toBeInTheDocument()
})
