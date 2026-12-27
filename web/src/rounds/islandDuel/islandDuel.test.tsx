import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { IslandDuelView, RoundAction } from '@/generated/messages'
import { cornerInPicture, placeOfCommand, roadInPicture } from './board'
import { house, islandDuelView, islandTeam, stock } from './fixtures'
import { applauds, avatarCues, sounds } from './islandDuel'
import { IslandDuelPhoneView } from './IslandDuelPhoneView'
import { IslandDuelSpectatorView } from './IslandDuelSpectatorView'
import { newsText, resultText, summary } from './islandText'

beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
})

const PLACES = { roads: [{ from: 62, to: 73 }], villages: [73], castles: [42, 104] }

/** The device of Anna, who builds for red. */
function showPhone(
  changes: Partial<IslandDuelView> = {},
  allowedActions: RoundAction[] = ['ANSWER'],
) {
  const act = vi.fn()
  render(
    <IslandDuelPhoneView
      content={islandDuelView({ me: 'Anna', myTeam: 'RED', places: PLACES, ...changes })}
      allowedActions={allowedActions}
      act={act}
    />,
  )
  return act
}

const withStock = (...counts: number[]) => ({
  teams: [islandTeam('RED', { stock: stock(...counts) }), islandTeam('BLUE')],
})

describe('the builder', () => {
  it('chooses a building and then its place', async () => {
    const act = showPhone()
    expect(screen.queryByRole('button', { name: /Bauplatz/ })).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Weg für 1 Holz, 1 Lehm' }))
    await userEvent.click(screen.getByRole('button', { name: 'Weg, Bauplatz 1' }))

    expect(act).toHaveBeenCalledExactlyOnceWith('ANSWER', { text: 'road 62 73' })
  })

  it('cannot choose what the stock does not pay', () => {
    showPhone()

    expect(screen.getByRole('button', { name: /^Dorf für/ })).toBeDisabled()
    expect(screen.getByRole('button', { name: /^Burg für/ })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Tausch' })).toBeDisabled()
  })

  it('turns a village into a castle', async () => {
    const act = showPhone(withStock(0, 0, 2, 2))

    await userEvent.click(screen.getByRole('button', { name: /^Burg für 2 Korn, 2 Stein/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Burg, Bauplatz 2' }))

    expect(act).toHaveBeenCalledWith('ANSWER', { text: 'castle 104' })
  })

  it('swaps three equal cards for one of another kind', async () => {
    const act = showPhone(withStock(3, 0, 4, 0))

    await userEvent.click(screen.getByRole('button', { name: 'Tausch' }))
    const given = within(screen.getByRole('group', { name: 'Du gibst' }))
    await userEvent.click(given.getByRole('button', { name: 'Korn' }))
    expect(screen.queryByRole('group', { name: 'Bauen' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Stein' }))

    expect(act).toHaveBeenCalledWith('ANSWER', { text: 'swap GRAIN STONE' })
    expect(screen.getByRole('group', { name: 'Bauen' })).toBeVisible()
  })

  it('says when the team is done', async () => {
    const act = showPhone()

    await userEvent.click(screen.getByRole('button', { name: 'Fertig' }))

    expect(act).toHaveBeenCalledWith('ANSWER', { text: 'done' })
  })

  it('founds the first village without choosing a building', async () => {
    const act = showPhone({
      phase: 'settling',
      round: 0,
      dice: null,
      places: { roads: [], villages: [42], castles: [] },
    })
    expect(screen.getByText('Setz euer Dorf!')).toBeVisible()

    await userEvent.click(screen.getByRole('button', { name: 'Dorf, Bauplatz 1' }))

    expect(act).toHaveBeenCalledWith('ANSWER', { text: 'village 42' })
  })

  it('throws the dice', async () => {
    const act = showPhone({ phase: 'rolling', dice: null, places: null })

    await userEvent.click(screen.getByRole('button', { name: 'Würfeln!' }))

    expect(act).toHaveBeenCalledWith('ANSWER', { text: 'roll' })
  })
})

describe('the others', () => {
  it('give the builder a tip, even for what the team cannot pay yet', async () => {
    const act = showPhone({ me: 'Ben' }, ['SUGGEST'])
    expect(screen.getByText('Gib Anna einen Tipp!')).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Fertig' })).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /^Dorf für/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Dorf, Bauplatz 1' }))

    expect(act).toHaveBeenCalledWith('SUGGEST', { text: 'village 73' })
  })

  it('see the tips of the team on the island', () => {
    showPhone({ tips: [{ nickname: 'Ben', command: 'road 62 73' }] })

    expect(screen.getByText('Ben')).toBeVisible()
  })

  it('see who still builds once the own team is done', () => {
    showPhone(
      { teams: [islandTeam('RED', { atTurn: false }), islandTeam('BLUE')], places: null },
      [],
    )

    expect(screen.getByText('Carla baut noch für Blau')).toBeVisible()
    expect(screen.queryByRole('group', { name: 'Bauen' })).not.toBeInTheDocument()
  })
})

const RESULT: Partial<IslandDuelView> = {
  phase: 'result',
  dice: null,
  houses: [house(42, 'RED', true), house(104, 'RED'), house(46, 'BLUE')],
  teams: [
    islandTeam('RED', { points: 5, longestRoad: 4, longRoad: true }),
    islandTeam('BLUE', { points: 1 }),
  ],
  roundPoints: { RED: 20, BLUE: 0 },
}

describe('the result', () => {
  it('names the winner and what each team has built on the phone', () => {
    showPhone(RESULT, [])

    expect(screen.getByText('Team Rot gewinnt die Insel!')).toBeVisible()
    const result = screen.getByRole('region', { name: 'Ergebnis' })
    expect(result).toHaveTextContent('Dörfer 1, Burgen 1')
    expect(result).toHaveTextContent('Straße 4 (+2)')
    expect(result).toHaveTextContent('+20 Punkte')
  })

  it('stands beside the island on the television', () => {
    render(<IslandDuelSpectatorView content={islandDuelView(RESULT)} />)

    expect(screen.getByRole('region', { name: 'Team Rot' })).toHaveTextContent('+20 Punkte')
    expect(screen.getByRole('region', { name: 'Team Blau' })).toHaveTextContent('+0 Punkte')
  })

  it('can be a draw', () => {
    expect(resultText(islandDuelView())).toBe('Unentschieden!')
  })
})

describe('the television', () => {
  it('shows island, dice, stocks and builders, but nothing to press', () => {
    render(
      <IslandDuelSpectatorView
        content={islandDuelView({
          phase: 'harvest',
          teams: [islandTeam('RED', { harvest: stock(1) }), islandTeam('BLUE')],
        })}
      />,
    )

    expect(screen.getByRole('img', { name: /^Die Insel\. Rot: Dörfer 2/ })).toBeVisible()
    expect(screen.getByRole('img', { name: 'Gewürfelt: 2 und 6' })).toBeVisible()
    const red = screen.getByRole('region', { name: 'Team Rot' })
    expect(red).toHaveTextContent('+1')
    expect(red).toHaveTextContent('Baut: Anna')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('announces a double', () => {
    expect(newsText(islandDuelView({ phase: 'harvest', dice: { first: 3, second: 3 } }))).toBe(
      'Pasch! Doppelte Ernte!',
    )
  })
})

describe('the picture', () => {
  it('puts a road between its corners', () => {
    const [from, to] = [cornerInPicture(42), cornerInPicture(62)]

    const place = roadInPicture({ from: 42, to: 62 })

    expect(place).toMatchObject({ x: from.x, y: (from.y + to.y) / 2, degrees: 90 })
    expect(placeOfCommand('road 42 62')).toEqual(place)
    expect(placeOfCommand('village 42')).toEqual(from)
  })
})

describe('the show', () => {
  it('sums up the settings', () => {
    expect(summary({ rounds: 12, pointsToWin: 8, secondsToBuild: 40, points: 20 })).toBe(
      '12 Runden · bis 8 Siegpunkte · 40 s · 20 Punkte',
    )
  })

  it('applauds castles and the winner, whose opponents are sad', () => {
    expect(applauds({ type: 'islandBuilt', building: 'CASTLE', team: 'RED' })).toBe(true)
    expect(applauds({ type: 'islandBuilt', building: 'ROAD', team: 'RED' })).toBe(false)
    expect(avatarCues({ type: 'islandWon', team: 'RED' })).toEqual([{ mood: 'sad', team: 'BLUE' }])
    expect(avatarCues({ type: 'islandWon', team: null })).toEqual([])
    expect(sounds({ type: 'islandDiceThrown', dice: { first: 1, second: 2 } })).not.toHaveLength(0)
  })
})
