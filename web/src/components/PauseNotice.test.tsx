import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { PauseView, TeamView } from '@/generated/messages'
import { ANY_AVATAR } from '@/test/rooms'
import { PauseNotice } from './PauseNotice'

const teams: TeamView[] = [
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
  { id: 'BLUE', name: 'Blau', players: [] },
]

const standings: PauseView = {
  since: 1_000,
  missingTeams: [],
  forMissingTeam: false,
  intro: false,
  reading: false,
  standings: true,
  introEndsAt: null,
  greetingStartsAt: null,
  greetings: [],
  endsAt: null,
}

describe('PauseNotice', () => {
  it('says that the room admin moves the show on after a question', () => {
    render(<PauseNotice pause={standings} teams={teams} />)

    expect(screen.getByRole('status')).toHaveTextContent(
      "Gleich geht's weiter: Anna (Raum-Admin) drückt „Weiter“.",
    )
  })

  it('gives the room admin "Weiter" after a question', async () => {
    const user = userEvent.setup()
    const moveOn = vi.fn()
    render(<PauseNotice pause={standings} teams={teams} onMoveOn={moveOn} />)

    expect(screen.getByRole('status')).toHaveTextContent('Dann geht es mit „Weiter“ weiter.')
    await user.click(screen.getByRole('button', { name: 'Weiter' }))

    expect(moveOn).toHaveBeenCalledOnce()
  })
})
