import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import type { RoomView } from '@/generated/messages'
import { ADMIN_CHOOSES, NOT_RATED, ANY_AVATAR } from '@/test/rooms'
import { RoomSection } from './RoomSection'

const lobbySeenByItsAdmin: RoomView = {
  type: 'roomView',
  code: 'K7QM',
  phase: 'LOBBY',
  serverTime: 0,
  maxPlayers: 12,
  watched: false,
  directors: [],
  look: 'pixel',
  order: 'FIXED' as const,
  preview: 'SHOWN' as const,
  advance: 'AUTOMATIC' as const,
  choice: ADMIN_CHOOSES,
  ratings: NOT_RATED,
  rating: null,
  vote: null,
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
  it('saves a changed number of places in the lobby by itself', async () => {
    const user = userEvent.setup()
    const onSetMaxPlayers = vi.fn()
    renderSection({ onSetMaxPlayers })

    const places = screen.getByLabelText('Spielerplätze')
    expect(places).toHaveValue(12)
    await user.clear(places)
    await user.type(places, '6')

    await waitFor(() => expect(onSetMaxPlayers).toHaveBeenCalledExactlyOnceWith(6))
    expect(screen.queryByRole('button', { name: /übernehmen/ })).toBeNull()
  })

  it('only shows the number of places once the evening runs', () => {
    renderSection({}, { ...lobbySeenByItsAdmin, phase: 'ROUND', maxPlayers: 8 })

    expect(screen.queryByLabelText('Spielerplätze')).toBeNull()
    expect(screen.queryByRole('button', { name: /übernehmen/ })).toBeNull()
    expect(screen.getByText('Spielerplätze').nextElementSibling).toHaveTextContent('8')
  })

  it('offers the room admin Pixel, Trickfilm and 3D-Show with the look of the room marked as chosen', () => {
    renderSection({}, { ...lobbySeenByItsAdmin, look: 'animated' })

    const looks = screen.getByRole('group', { name: 'Look' })
    const pixel = within(looks).getByRole('radio', { name: 'Pixel' })
    const animated = within(looks).getByRole('radio', { name: 'Trickfilm' })
    const show3d = within(looks).getByRole('radio', { name: '3D-Show' })
    expect(within(looks).getAllByRole('radio')).toEqual([pixel, animated, show3d])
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

  it('says where the 3D show is to be seen once the room has it', () => {
    renderSection({}, { ...lobbySeenByItsAdmin, look: 'show3d' })

    expect(screen.getByRole('region', { name: 'Look' })).toHaveTextContent(
      'Die 3D-Show läuft auf Fernseher, PC und Tablet. Handys zeigen Trickfilm.',
    )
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

describe('RoomSection: Automatisch weiter', () => {
  it('shows whether the show goes on by itself', () => {
    renderSection({}, { ...lobbySeenByItsAdmin, advance: 'MANUAL' })

    expect(screen.getByRole('checkbox', { name: 'Automatisch weiter' })).not.toBeChecked()
    expect(screen.getByText(/wartet die Show, bis du „Weiter“ drückst/)).toBeInTheDocument()
  })

  it('switches the show to go on by itself', async () => {
    const user = userEvent.setup()
    const onSetShowAdvance = vi.fn()
    renderSection({ onSetShowAdvance }, { ...lobbySeenByItsAdmin, advance: 'MANUAL' })

    await user.click(screen.getByRole('checkbox', { name: 'Automatisch weiter' }))

    expect(onSetShowAdvance).toHaveBeenCalledExactlyOnceWith('AUTOMATIC')
  })

  it('lets the room admin stop playing and keep running the room', async () => {
    const onStopPlaying = vi.fn()
    renderSection({ playing: { onStopPlaying, onStartPlaying: vi.fn() } })

    await userEvent.click(screen.getByRole('checkbox', { name: 'Ich spiele selbst mit' }))

    expect(onStopPlaying).toHaveBeenCalledOnce()
  })

  it('asks a room admin who does not play for nickname and team before they join in', async () => {
    const user = userEvent.setup()
    const onStartPlaying = vi.fn()
    renderSection(
      { playing: { onStopPlaying: vi.fn(), onStartPlaying } },
      {
        ...lobbySeenByItsAdmin,
        teams: [],
        directors: [{ nickname: 'Regie', admin: true, self: true, connected: true }],
      },
    )

    const playing = screen.getByRole('checkbox', { name: 'Ich spiele selbst mit' })
    expect(playing).not.toBeChecked()
    await user.click(playing)
    await user.clear(screen.getByLabelText('Spitzname'))
    await user.type(screen.getByLabelText('Spitzname'), 'Marc')
    await user.click(screen.getByRole('radio', { name: 'Blau' }))
    await user.click(screen.getByRole('button', { name: 'Mitspielen' }))

    expect(onStartPlaying).toHaveBeenCalledExactlyOnceWith('Marc', 'BLUE', expect.anything())
  })

  it('switches the show back to wait for the room admin, also during the evening', async () => {
    const user = userEvent.setup()
    const onSetShowAdvance = vi.fn()
    renderSection({ onSetShowAdvance }, { ...lobbySeenByItsAdmin, phase: 'ROUND_BREAK' })

    await user.click(screen.getByRole('checkbox', { name: 'Automatisch weiter' }))

    expect(onSetShowAdvance).toHaveBeenCalledExactlyOnceWith('MANUAL')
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
        onSetShowAdvance: vi.fn(),
        onSetRoomLook: vi.fn(),
        onCloseRoom: vi.fn(),
        playing: { onStopPlaying: vi.fn(), onStartPlaying: vi.fn() },
        ...controls,
      }}
    />,
  )
}
