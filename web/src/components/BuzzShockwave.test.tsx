import { render, screen } from '@testing-library/react'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import type { TeamView } from '@/generated/messages'
import { ANY_AVATAR } from '@/test/rooms'
import { BuzzShockwave } from './BuzzShockwave'

const TEAMS: TeamView[] = [
  {
    id: 'RED',
    name: 'Rot',
    players: [
      {
        bot: null,
        nickname: 'Anna',
        admin: true,
        self: false,
        connected: true,
        avatar: ANY_AVATAR,
      },
    ],
  },
  {
    id: 'BLUE',
    name: 'Blau',
    players: [
      { bot: null, nickname: 'Ben', admin: false, self: true, connected: true, avatar: ANY_AVATAR },
    ],
  },
]

const BEN_BUZZED: NumberedShowMoment = {
  id: 1,
  moment: {
    type: 'roundEffect',
    roundType: 'testRound',
    effect: { type: 'buzzed', player: 'Ben' },
  },
}

function renderShockwave(showMoments: NumberedShowMoment[]) {
  return render(
    <ShowMomentsContext value={showMoments}>
      <BuzzShockwave teams={TEAMS} />
    </ShowMomentsContext>,
  )
}

describe('BuzzShockwave', () => {
  it('sends a shockwave out of the buzzer and lets the edge glow in the team colour of the player who buzzed', () => {
    renderShockwave([BEN_BUZZED])

    expect(screen.getByTestId('shockwave')).toBeInTheDocument()
    expect(screen.getByTestId('edge-glow')).toHaveClass('[--team:var(--team-blue)]')
  })

  it('leaves only the glowing edge while animations are off', () => {
    renderShockwave([BEN_BUZZED])

    expect(screen.getByTestId('shockwave')).toHaveClass('motion-reduce:hidden')
    expect(screen.getByTestId('edge-glow')).not.toHaveClass('motion-reduce:hidden')
  })

  it('starts the shockwave in the middle of the screen on a device that showed no buzzer', () => {
    renderShockwave([BEN_BUZZED])

    expect(screen.getByTestId('shockwave')).toHaveStyle({ left: '50%', top: '50%' })
  })
})
