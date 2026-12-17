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
  look: 'primetime',
  match: null,
  roundTypes: [],
  playlist: [],
  teams: [
    {
      id: 'RED',
      name: 'Rot',
      players: [{ nickname: 'Anna', admin: true, self: true, connected: true, avatar: ANY_AVATAR }],
    },
    {
      id: 'BLUE',
      name: 'Blau',
      players: [
        { nickname: 'Ben', admin: false, self: false, connected: true, avatar: ANY_AVATAR },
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

  it('offers the room admin Pixel, Primetime and Comic-Pop with the look of the room marked as chosen', () => {
    renderSection({}, { ...lobbySeenByItsAdmin, look: 'comic-pop' })

    const looks = screen.getByRole('group', { name: 'Look' })
    const pixel = within(looks).getByRole('radio', { name: 'Pixel' })
    const primetime = within(looks).getByRole('radio', { name: 'Primetime' })
    const comicPop = within(looks).getByRole('radio', { name: 'Comic-Pop' })
    expect(within(looks).getAllByRole('radio')).toEqual([pixel, primetime, comicPop])
    expect(comicPop).toBeChecked()
    expect(pixel).not.toBeChecked()
    expect(primetime).not.toBeChecked()
  })

  it('asks for Comic-Pop once the room admin chooses it', async () => {
    const user = userEvent.setup()
    const onSetRoomLook = vi.fn()
    renderSection({ onSetRoomLook })

    await user.click(screen.getByRole('radio', { name: 'Comic-Pop' }))

    expect(onSetRoomLook).toHaveBeenCalledExactlyOnceWith('comic-pop')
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
