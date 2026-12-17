import { render, screen, within } from '@testing-library/react'
import { EntrancesContext, NO_ENTRANCES } from '@/connection/entrances'
import { PreviousScoresContext } from '@/connection/previousScores'
import { ShowMomentsContext } from '@/connection/showMoments'
import type { PlayerView, TeamView } from '@/generated/messages'
import { TEAM_COLOURS } from '@/lib/teamColours'
import { ANY_AVATAR } from '@/test/rooms'
import { TeamPodium } from './TeamPodium'

function player(nickname: string, seat: Partial<PlayerView> = {}): PlayerView {
  return { nickname, admin: false, self: false, connected: true, avatar: ANY_AVATAR, ...seat }
}

function red(...players: PlayerView[]): TeamView {
  return { id: 'RED', name: 'Rot', players }
}

function seatOf(nickname: string) {
  return screen.getByRole('img', { name: nickname }).closest('li')!
}

function motionOf(nickname: string) {
  return within(screen.getByRole('img', { name: nickname })).getByTestId('avatar-motion')
}

describe('TeamPodium', () => {
  it.each(['hero', 'compact'] as const)(
    'shows the figure of a player who lost the connection dimmed and marked absent on a %s podium',
    (size) => {
      render(
        <TeamPodium team={red(player('Anna'), player('Cleo', { connected: false }))} size={size} />,
      )

      expect(screen.getByRole('img', { name: 'Cleo' }).parentElement).toHaveClass('opacity-50')
      expect(seatOf('Cleo')).toHaveTextContent('Abwesend')
      expect(screen.getByRole('img', { name: 'Anna' }).parentElement).not.toHaveClass('opacity-50')
      expect(seatOf('Anna')).not.toHaveTextContent('Abwesend')
    },
  )

  it('stands twelve figures with their nicknames on a hero podium in two rows of six', () => {
    const nicknames = Array.from({ length: 12 }, (_, place) => `Spieler ${place + 1}`)

    render(<TeamPodium team={red(...nicknames.map((nickname) => player(nickname)))} size="hero" />)

    expect(screen.getAllByRole('img').map((figure) => figure.getAttribute('aria-label'))).toEqual(
      nicknames,
    )
    expect(screen.getAllByTestId('nickname').map((nickname) => nickname.textContent)).toEqual(
      nicknames,
    )
    expect(screen.getByRole('list')).toHaveStyle({ '--figures-per-row': '6' })
  })

  it('stands eight figures with their nicknames on a television podium in two rows of four', () => {
    const nicknames = Array.from({ length: 8 }, (_, place) => `Spieler ${place + 1}`)

    render(<TeamPodium team={red(...nicknames.map((nickname) => player(nickname)))} size="tv" />)

    expect(screen.getAllByRole('img').map((figure) => figure.getAttribute('aria-label'))).toEqual(
      nicknames,
    )
    expect(screen.getAllByTestId('nickname').map((nickname) => nickname.textContent)).toEqual(
      nicknames,
    )
    expect(screen.getByRole('list')).toHaveStyle({ '--figures-per-row': '4' })
  })

  it('lets the figure of a player who just entered jump onto the podium while the others bob', () => {
    render(
      <EntrancesContext value={{ ...NO_ENTRANCES, players: ['Cleo'] }}>
        <TeamPodium team={red(player('Anna'), player('Cleo'))} size="hero" />
      </EntrancesContext>,
    )

    expect(motionOf('Cleo')).toHaveClass('motion-safe:animate-avatar-jump')
    expect(motionOf('Anna')).toHaveClass('motion-safe:animate-avatar-bob')
  })

  it('lets neighbouring figures bob out of step', () => {
    render(<TeamPodium team={red(player('Anna'), player('Cleo'))} size="hero" />)

    const delayOf = (nickname: string) =>
      seatOf(nickname).style.getPropertyValue('--avatar-bob-delay')
    expect(delayOf('Anna')).not.toBe('')
    expect(delayOf('Cleo')).not.toBe(delayOf('Anna'))
  })

  it('puts the players at turn under a spotlight', () => {
    render(
      <TeamPodium team={red(player('Anna'), player('Cleo'))} size="compact" spotlit={['Cleo']} />,
    )

    expect(within(seatOf('Cleo')).getByTestId('podium-spotlight')).toBeInTheDocument()
    expect(within(seatOf('Anna')).queryByTestId('podium-spotlight')).toBeNull()
  })

  it('lets the name of Anna, who stands at the front for team red, shine in the colour of her team, but not those of her teammates', () => {
    render(<TeamPodium team={red(player('Anna'), player('Carla'))} size="tv" spotlit={['Anna']} />)

    expect(within(seatOf('Anna')).getByTestId('nickname')).toHaveAttribute('data-spotlit')
    expect(within(seatOf('Carla')).getByTestId('nickname')).not.toHaveAttribute('data-spotlit')
    expect(screen.getByRole('region', { name: 'Team Rot' })).toHaveClass(TEAM_COLOURS.RED.team)
  })

  it.each([undefined, { team: 'RED', name: 'Rot', points: 120 } as const])(
    'stands the figures on a riser between them and the desk that screen readers skip, with score %o',
    (score) => {
      render(<TeamPodium team={red(player('Anna'))} size="tv" score={score} />)

      const riser = screen.getByTestId('podium-riser')
      expect(riser).toHaveAttribute('aria-hidden', 'true')
      expect(screen.getByRole('list').compareDocumentPosition(riser)).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      )
      expect(riser.compareDocumentPosition(screen.getByTestId('podium-desk'))).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      )
    },
  )

  it('names its team, so that the look can colour the desk and a shining name', () => {
    render(<TeamPodium team={red(player('Anna'))} size="tv" />)

    expect(screen.getByRole('region', { name: 'Team Rot' })).toHaveAttribute('data-team', 'RED')
  })

  it('shows the faces its figures make as the game goes on', () => {
    render(
      <PreviousScoresContext value={{ RED: 10 }}>
        <ShowMomentsContext
          value={[{ id: 1, moment: { type: 'scoreChanged', team: 'RED', points: 20 } }]}
        >
          <TeamPodium team={red(player('Anna'))} size="tv" />
        </ShowMomentsContext>
      </PreviousScoresContext>,
    )

    expect(screen.getByRole('img', { name: 'Anna' })).toHaveAttribute('data-mood', 'happy')
  })

  it.each([
    ['won', 'happy'],
    ['lost', 'sad'],
    ['tie', 'happy'],
  ] as const)(
    'shows the figures of a team that %s the evening %s, whatever the last points were',
    (outcome, mood) => {
      render(
        <PreviousScoresContext value={{ RED: 10, BLUE: 0 }}>
          <ShowMomentsContext
            value={[{ id: 1, moment: { type: 'scoreChanged', team: 'BLUE', points: 5 } }]}
          >
            <TeamPodium team={red(player('Anna'), player('Cleo'))} size="tv" outcome={outcome} />
          </ShowMomentsContext>
        </PreviousScoresContext>,
      )

      expect(screen.getByRole('img', { name: 'Anna' })).toHaveAttribute('data-mood', mood)
      expect(screen.getByRole('img', { name: 'Cleo' })).toHaveAttribute('data-mood', mood)
    },
  )

  it('says so while no player stands on the podium', () => {
    render(<TeamPodium team={red()} size="compact" />)

    expect(screen.getByRole('region', { name: 'Team Rot' })).toHaveTextContent('Noch keine Spieler')
  })
})
