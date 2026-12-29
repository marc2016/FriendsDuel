import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LeaveRoomButton } from '@/components/LeaveRoom'
import { ReportMenu } from '@/components/ReportProblem'
import { LeavingRoomContext } from '@/connection/leavingRoom'
import { inMenu } from '@/test/phoneMenu'

describe('leaving the room', () => {
  it('asks first during an evening and stays when the question is cancelled', async () => {
    const user = userEvent.setup()
    const leave = vi.fn()
    render(
      <LeavingRoomContext value={{ leave, duringEvening: true, plays: true }}>
        <LeaveRoomButton />
      </LeavingRoomContext>,
    )

    await user.click(screen.getByRole('button', { name: 'Raum verlassen' }))
    await user.click(screen.getByRole('button', { name: 'Abbrechen' }))
    expect(leave).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Raum verlassen' }))
    await user.click(screen.getByRole('button', { name: 'Ja, verlassen' }))
    expect(leave).toHaveBeenCalledOnce()
  })

  it('stands in the menu of a player during a game', async () => {
    const user = userEvent.setup()
    const leave = vi.fn()
    render(
      <LeavingRoomContext value={{ leave, duringEvening: true, plays: true }}>
        <ReportMenu />
      </LeavingRoomContext>,
    )

    await user.click(inMenu('Raum verlassen'))
    await user.click(screen.getByRole('button', { name: 'Ja, verlassen' }))

    expect(leave).toHaveBeenCalledOnce()
  })

  it('offers nothing to someone who sits in no room', () => {
    render(<LeaveRoomButton />)

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
