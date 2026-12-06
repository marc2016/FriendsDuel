import { render, screen, within } from '@testing-library/react'
import type { SignedInPlayer } from '@/account/account'
import { LeaderboardPage } from './LeaderboardPage'

const MARC: SignedInPlayer = { username: 'marc_l', nickname: 'Marc', avatar: null }

const ACTIONS = {
  onShowLeaderboard: vi.fn(),
  onRegister: vi.fn(),
  onSignIn: vi.fn(),
}

describe('LeaderboardPage', () => {
  it('shows a visitor who is not signed in no leaderboard but the offer to sign in or register', () => {
    render(<LeaderboardPage {...ACTIONS} />)

    expect(screen.queryByRole('table', { name: 'Bestenliste' })).not.toBeInTheDocument()
    const account = screen.getByRole('form', { name: 'Konto' })
    expect(within(account).getByRole('button', { name: 'Anmelden' })).toBeInTheDocument()
    expect(within(account).getByRole('button', { name: 'Registrieren' })).toBeInTheDocument()
  })
  it('asks for the leaderboard when it is shown to a signed-in player', () => {
    const onShowLeaderboard = vi.fn()
    render(<LeaderboardPage {...ACTIONS} onShowLeaderboard={onShowLeaderboard} account={MARC} />)

    expect(onShowLeaderboard).toHaveBeenCalledOnce()
    expect(screen.queryByRole('form', { name: 'Konto' })).not.toBeInTheDocument()
  })
  it('shows every place with nickname, evenings won and played and win rate, a shared place twice', () => {
    render(
      <LeaderboardPage
        {...ACTIONS}
        account={MARC}
        leaderboard={{
          type: 'leaderboardView',
          entries: [
            { place: 1, nickname: 'Anna', won: 3, played: 6, winRate: 50 },
            { place: 1, nickname: 'Ben', won: 3, played: 6, winRate: 50 },
            { place: 3, nickname: 'Clara', won: 2, played: 6, winRate: 33 },
          ],
        }}
      />,
    )

    const rows = within(screen.getByRole('table', { name: 'Bestenliste' })).getAllByRole('row')
    expect(rows.map((row) => row.textContent)).toEqual([
      'PlatzSpitznameSiegeAbendeQuote',
      '1Anna3650 %',
      '1Ben3650 %',
      '3Clara2633 %',
    ])
  })
  it('leads back to the start page', () => {
    render(<LeaderboardPage {...ACTIONS} />)

    expect(screen.getByRole('link', { name: 'Zur Startseite' })).toHaveAttribute('href', '/')
  })
})
