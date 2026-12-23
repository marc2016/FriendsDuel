import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { GameChoice, RoomView } from '@/generated/messages'
import { ADMIN_CHOOSES } from '@/test/rooms'
import { GameChoiceSettings } from './GameChoiceSettings'

const PLAYERS_VOTE: GameChoice = { ...ADMIN_CHOOSES, chooser: 'PLAYERS' }

function renderSettings(choice: GameChoice, editable = true) {
  const onSetGameChoice = vi.fn()
  render(
    <GameChoiceSettings
      room={{ choice } as RoomView}
      editable={editable}
      onSetGameChoice={onSetGameChoice}
    />,
  )
  return onSetGameChoice
}

describe('GameChoiceSettings', () => {
  it('hides how the players vote until the room admin lets them', async () => {
    const onSetGameChoice = renderSettings(ADMIN_CHOOSES)
    expect(screen.queryByRole('group', { name: 'Abstimmung' })).toBeNull()

    await userEvent.click(screen.getByRole('radio', { name: /Die Spieler stimmen ab/ }))

    expect(onSetGameChoice).toHaveBeenCalledWith(PLAYERS_VOTE)
  })

  it('offers only the rules the method needs', () => {
    renderSettings({ ...PLAYERS_VOTE, method: 'WISH' })
    expect(screen.queryByLabelText('Zahl der Spiele')).toBeNull()
    expect(screen.queryByLabelText('Stimmen pro Person')).toBeNull()
    expect(screen.getByLabelText('Zeit zum Abstimmen')).toBeVisible()
  })

  it('sends method, votes and time', async () => {
    const onSetGameChoice = renderSettings({ ...PLAYERS_VOTE, method: 'SPREAD' })

    await userEvent.click(screen.getByRole('radio', { name: /Lostopf/ }))
    expect(onSetGameChoice).toHaveBeenLastCalledWith({ ...PLAYERS_VOTE, method: 'LOTTERY' })

    await userEvent.selectOptions(screen.getByLabelText('Zeit zum Abstimmen'), '90')
    expect(onSetGameChoice).toHaveBeenLastCalledWith({
      ...PLAYERS_VOTE,
      method: 'LOTTERY',
      seconds: 90,
    })

    await userEvent.clear(screen.getByLabelText('Stimmen pro Person'))
    await userEvent.type(screen.getByLabelText('Stimmen pro Person'), '5')
    await vi.waitFor(() =>
      expect(onSetGameChoice).toHaveBeenLastCalledWith({
        ...PLAYERS_VOTE,
        method: 'LOTTERY',
        seconds: 90,
        votes: 5,
      }),
    )
  })

  it('keeps both numbers changed right before the menu closes', async () => {
    const onSetGameChoice = vi.fn()
    const { unmount } = render(
      <GameChoiceSettings
        room={{ choice: { ...PLAYERS_VOTE, method: 'SPREAD' } } as RoomView}
        editable
        onSetGameChoice={onSetGameChoice}
      />,
    )
    fireEvent.change(screen.getByLabelText('Zahl der Spiele'), { target: { value: '1' } })
    fireEvent.change(screen.getByLabelText('Stimmen pro Person'), { target: { value: '4' } })
    unmount()
    expect(onSetGameChoice).toHaveBeenLastCalledWith({
      ...PLAYERS_VOTE,
      method: 'SPREAD',
      games: 1,
      votes: 4,
    })
  })

  it('stands fixed during the evening', () => {
    renderSettings(PLAYERS_VOTE, false)
    expect(screen.getByRole('radio', { name: /Mehrheit/ })).toBeDisabled()
    expect(screen.queryByLabelText('Zahl der Spiele')).toBeNull()
  })
})
