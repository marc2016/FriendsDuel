import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState, type ComponentProps } from 'react'
import { catalogGame } from '@/test/catalog'
import { NO_FILTER } from '@/rounds/gameFilter'
import { GameLibraryPage as FilteredLibraryPage } from './GameLibraryPage'

type LibraryPageProps = Omit<ComponentProps<typeof FilteredLibraryPage>, 'filter' | 'onFilter'>

/** The app holds the filter, so that it outlasts a look at the details of a game. */
function GameLibraryPage(props: LibraryPageProps) {
  const [filter, setFilter] = useState(NO_FILTER)
  return <FilteredLibraryPage {...props} filter={filter} onFilter={setFilter} />
}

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

  function shownGames() {
    return screen.queryAllByRole('link', { name: /spielbar/ }).map((card) => card.textContent)
  }

  function renderLevels() {
    render(
      <GameLibraryPage
        games={[
          catalogGame('whoAmI', 'Wer bin ich?', 'AGAINST_BOTS', 'BEGINNER'),
          catalogGame('estimationDuel', 'Schätzduell', 'AGAINST_BOTS', 'INTERMEDIATE'),
          catalogGame('towerDefense', 'Turmverteidigung', 'AGAINST_BOTS', 'EXPERT'),
        ]}
        onShowCatalog={vi.fn()}
        onGo={vi.fn()}
      />,
    )
  }

  it('shows how hard each game is', () => {
    renderLevels()

    expect(shownGames()).toEqual([
      expect.stringContaining('Anfänger'),
      expect.stringContaining('Mittel'),
      expect.stringContaining('Experte'),
    ])
  })

  it('narrows the games down to one level and back', async () => {
    renderLevels()

    await userEvent.click(screen.getByRole('button', { name: 'Experte' }))
    expect(shownGames()).toEqual([expect.stringContaining('Turmverteidigung')])
    expect(screen.getByRole('button', { name: 'Experte', pressed: true })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Alle' }))
    expect(shownGames()).toHaveLength(3)
  })

  it('searches within the chosen level and offers all games again when none matches', async () => {
    renderLevels()

    await userEvent.type(screen.getByRole('searchbox', { name: 'Spiel suchen' }), 'schatz')
    expect(shownGames()).toEqual([expect.stringContaining('Schätzduell')])

    await userEvent.click(screen.getByRole('button', { name: 'Anfänger' }))
    expect(shownGames()).toEqual([])
    expect(screen.getByText('Kein Spiel passt dazu.')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Alle Spiele zeigen' }))
    expect(shownGames()).toHaveLength(3)
    expect(screen.getByRole('searchbox', { name: 'Spiel suchen' })).toHaveValue('')
  })
})
