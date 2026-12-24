import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { catalogGame } from '@/test/catalog'
import { GameLibraryPage } from './GameLibraryPage'

describe('GameLibraryPage', () => {
  it('asks for the games and says that they are loading', () => {
    const onShowCatalog = vi.fn()
    render(<GameLibraryPage onShowCatalog={onShowCatalog} onGo={vi.fn()} />)

    expect(onShowCatalog).toHaveBeenCalledOnce()
    expect(screen.getByText('Spiele werden geladen …')).toBeInTheDocument()
  })

  it('leads from the card of a game to its details without loading the page anew', async () => {
    const onGo = vi.fn()
    render(
      <GameLibraryPage
        games={[
          catalogGame('estimationDuel', 'Schätzduell', 'AGAINST_BOTS'),
          catalogGame('tapRace', 'Tipp-Rennen', 'ALONE'),
          catalogGame('taboo', 'Tabu', 'IMPOSSIBLE'),
        ]}
        onShowCatalog={vi.fn()}
        onGo={onGo}
      />,
    )

    expect(screen.getByRole('link', { name: /Schätzduell/ })).toHaveTextContent('Mit Bots spielbar')
    expect(screen.getByRole('link', { name: /Tipp-Rennen/ })).toHaveTextContent(
      'Allein ausprobieren',
    )
    expect(screen.getByRole('link', { name: /Tabu/ })).toHaveTextContent('Nur mit Freunden')
    await userEvent.click(screen.getByRole('link', { name: /Tabu/ }))
    expect(onGo).toHaveBeenCalledExactlyOnceWith('/spiele/taboo')
  })

  it('says so when no game is on offer', () => {
    render(<GameLibraryPage games={[]} onShowCatalog={vi.fn()} onGo={vi.fn()} />)

    expect(screen.getByText('Gerade ist kein Spiel verfügbar.')).toBeInTheDocument()
  })
})
