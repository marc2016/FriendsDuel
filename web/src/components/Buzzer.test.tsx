import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import type { TeamView } from '@/generated/messages'
import { ANY_AVATAR } from '@/test/rooms'
import { Buzzer } from './Buzzer'
import { BuzzShockwave } from './BuzzShockwave'

const TEAMS: TeamView[] = [
  {
    id: 'RED',
    name: 'Rot',
    players: [
      { bot: null, nickname: 'Anna', admin: true, self: true, connected: true, avatar: ANY_AVATAR },
    ],
  },
]

const ANNA_BUZZED: NumberedShowMoment = {
  id: 1,
  moment: {
    type: 'roundEffect',
    roundType: 'testRound',
    effect: { type: 'buzzed', player: 'Anna' },
  },
}

describe('Buzzer', () => {
  it('lets the shockwave of a buzz start in its centre even once the next page has replaced it', async () => {
    const user = userEvent.setup()
    const page = render(<Buzzer team="RED" onBuzz={vi.fn()} />)
    vi.spyOn(
      screen.getByRole('button', { name: 'Buzzer' }),
      'getBoundingClientRect',
    ).mockReturnValue(DOMRect.fromRect({ x: 100, y: 400, width: 160, height: 160 }))

    await user.click(screen.getByRole('button', { name: 'Buzzer' }))
    page.rerender(
      <ShowMomentsContext value={[ANNA_BUZZED]}>
        <BuzzShockwave teams={TEAMS} />
      </ShowMomentsContext>,
    )

    expect(screen.getByTestId('shockwave')).toHaveStyle({ left: '180px', top: '480px' })
  })
})
