import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import type { RoomView } from '@/generated/messages'
import { ANY_AVATAR } from '@/test/rooms'
import { RoomSection } from './RoomSection'

const lobbySeenByItsAdmin: RoomView = {
  type: 'roomView',
  code: 'K7QM',
  phase: 'LOBBY',
  serverTime: 0,
  maxPlayers: 12,
  look: 'pixel',
  order: 'FIXED' as const,
  preview: 'SHOWN' as const,
  match: null,
  roundTypes: [],
  playlist: [],
  teams: [
    {
      id: 'RED',
      name: 'Rot',
      players: [
        {
          bot: null,
          nickname: 'Anna',
          admin: true,
          self: true,
          connected: true,
          avatar: ANY_AVATAR,
        },
      ],
    },
    {
      id: 'BLUE',
      name: 'Blau',
      players: [
        {
          bot: null,
          nickname: 'Ben',
          admin: false,
          self: false,
          connected: true,
          avatar: ANY_AVATAR,
        },
      ],
    },
  ],
}

describe('RoomSection', () => {
  it('applies a changed number of places in the lobby', async () => {
    const user = userEvent.setup()
    const onSetMaxPlayers = vi.fn()
    renderSection({ onSetMaxPlayers })

    const places = screen.getByLabelText('Spielerplätze')
    expect(places).toHaveValue(12)
    await user.clear(places)
    await user.type(places, '6')
    await user.click(screen.getByRole('button', { name: 'Spielerplätze übernehmen' }))

    expect(onSetMaxPlayers).toHaveBeenCalledExactlyOnceWith(6)
  })

  it('only shows the number of places once the evening runs', () => {
    renderSection({}, { ...lobbySeenByItsAdmin, phase: 'ROUND', maxPlayers: 8 })

    expect(screen.queryByLabelText('Spielerplätze')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Spielerplätze übernehmen' })).toBeNull()
    expect(screen.getByText('Spielerplätze').nextElementSibling).toHaveTextContent('8')
  })

  it('offers the room admin Pixel and Trickfilm with the look of the room marked as chosen', () => {
    renderSection({}, { ...lobbySeenByItsAdmin, look: 'animated' })

    const looks = screen.getByRole('group', { name: 'Look' })
    const pixel = within(looks).getByRole('radio', { name: 'Pixel' })
    const animated = within(looks).getByRole('radio', { name: 'Trickfilm' })
    expect(within(looks).getAllByRole('radio')).toEqual([pixel, animated])
    expect(animated).toBeChecked()
    expect(pixel).not.toBeChecked()
  })

  it('asks for Trickfilm once the room admin chooses it', async () => {
    const user = userEvent.setup()
    const onSetRoomLook = vi.fn()
    renderSection({ onSetRoomLook })

    await user.click(screen.getByRole('radio', { name: 'Trickfilm' }))

    expect(onSetRoomLook).toHaveBeenCalledExactlyOnceWith('animated')
  })

  it('closes the room only once the room admin confirms it', async () => {
    const user = userEvent.setup()
    const onCloseRoom = vi.fn()
    renderSection({ onCloseRoom })

    await user.click(screen.getByRole('button', { name: 'Raum schließen' }))
    expect(onCloseRoom).not.toHaveBeenCalled()
    expect(screen.getByRole('alertdialog')).toHaveTextContent('Raum K7QM wirklich schließen?')
    await user.click(screen.getByRole('button', { name: 'Ja, schließen' }))

    expect(onCloseRoom).toHaveBeenCalledOnce()
  })

  it('keeps the room when the room admin cancels the question', async () => {
    const user = userEvent.setup()
    const onCloseRoom = vi.fn()
    renderSection({ onCloseRoom })
    await user.click(screen.getByRole('button', { name: 'Raum schließen' }))

    await user.click(screen.getByRole('button', { name: 'Abbrechen' }))

    expect(onCloseRoom).not.toHaveBeenCalled()
    expect(screen.queryByRole('alertdialog')).toBeNull()
    expect(screen.getByRole('button', { name: 'Raum schließen' })).toBeInTheDocument()
  })
})

function renderSection(
  controls: Partial<ComponentProps<typeof RoomSection>['controls']> = {},
  room: RoomView = lobbySeenByItsAdmin,
) {
  render(
    <RoomSection
      room={room}
      controls={{
        onSetMaxPlayers: vi.fn(),
        onSetRoomLook: vi.fn(),
        onCloseRoom: vi.fn(),
        ...controls,
      }}
    />,
  )
}
