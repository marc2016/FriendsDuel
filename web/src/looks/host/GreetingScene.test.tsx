import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { PlayerView, TeamView } from '@/generated/messages'
import { LookContext } from '@/looks/lookContext'
import { ANY_AVATAR } from '@/test/rooms'
import { GreetingScene } from './GreetingScene'

const player = (nickname: string): PlayerView => ({
  bot: null,
  nickname,
  admin: false,
  self: false,
  connected: true,
  avatar: ANY_AVATAR,
})

const teams: TeamView[] = [
  { id: 'RED', name: 'Rot', players: [player('Anna'), player('Ben')] },
  { id: 'BLUE', name: 'Blau', players: [player('Carla')] },
]

describe('the greeting scene', () => {
  it('lets the show host greet the guest by nickname and team beside their figure', () => {
    render(<GreetingScene greeting={{ nickname: 'Anna', sentence: 4 }} teams={teams} />)

    expect(screen.getByRole('img', { name: 'Moderator' })).toBeInTheDocument()
    expect(screen.getByTestId('speech-bubble')).toHaveTextContent(
      'Da ist ja Anna! Team Rot freut sich auf dich.',
    )
    expect(screen.getByRole('img', { name: 'Anna' })).toBeInTheDocument()
    const nameBand = screen.getByTestId('name-band')
    expect(within(nameBand).getByText('Anna')).toBeInTheDocument()
    expect(within(nameBand).getByText('Team Rot')).toBeInTheDocument()
  })

  it('lets the guest wave with raised arms while waving', () => {
    const { rerender } = render(
      <GreetingScene greeting={{ nickname: 'Anna', sentence: 4 }} teams={teams} />,
    )
    expect(screen.getByRole('img', { name: 'Anna' })).toHaveAttribute('data-mood', 'idle')

    rerender(<GreetingScene greeting={{ nickname: 'Anna', sentence: 4 }} teams={teams} waving />)

    expect(screen.getByRole('img', { name: 'Anna' })).toHaveAttribute('data-mood', 'happy')
  })

  it('tells the greeted player that it is their turn and lets them wave', () => {
    const wave = vi.fn()
    render(
      <GreetingScene
        greeting={{ nickname: 'Anna', sentence: 4 }}
        teams={teams}
        viewerNickname="Anna"
        onWave={wave}
      />,
    )

    expect(screen.getByText('Du bist dran')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Winken' }))

    expect(wave).toHaveBeenCalledOnce()
  })

  it('shows the other players who is being greeted, without a button to wave', () => {
    render(
      <GreetingScene
        greeting={{ nickname: 'Anna', sentence: 4 }}
        teams={teams}
        viewerNickname="Ben"
        onWave={vi.fn()}
      />,
    )

    expect(screen.getByText('Gerade begrüßt: Anna')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Winken' })).not.toBeInTheDocument()
  })

  it('greets everyone on the sofas of the talk show corner, with the name of the guest lit up', () => {
    render(<GreetingScene greeting={{ nickname: 'Ben', sentence: 4 }} teams={teams} />)

    expect(screen.getByTestId('greeting-scene')).toHaveAttribute('data-place', 'sofas')
    const seats = within(screen.getByRole('list', { name: 'Auf den Sofas' }))
    expect(seats.getByText('Ben')).toHaveAttribute('data-highlighted')
    expect(seats.getByText('Anna')).not.toHaveAttribute('data-highlighted')
  })

  it('keeps its own stage in Trickfilm, which has no studio yet', () => {
    render(
      <LookContext value="animated">
        <GreetingScene greeting={{ nickname: 'Ben', sentence: 4 }} teams={teams} />
      </LookContext>,
    )

    expect(screen.getByTestId('greeting-scene')).not.toHaveAttribute('data-place')
    expect(screen.queryByRole('list', { name: 'Auf den Sofas' })).not.toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Ben' })).toBeInTheDocument()
  })
})
