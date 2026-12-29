import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LeavingRoomContext } from '@/connection/leavingRoom'
import type { RoomView } from '@/generated/messages'
import { ignoredInterventions, ignoredSettingsControls } from '@/test/rooms'
import { onLargeScreen } from '@/test/largeScreen'
import { inMenu } from '@/test/phoneMenu'
import { roomInRound } from '@/test/roomInRound'
import { GameChangeContext } from '@/connection/gameChange'
import { DirectorBar, type DirectorControls } from './DirectorBar'

const DIRECTOR = { nickname: 'Regie', admin: true, self: true, connected: true }
const IN_LOBBY: RoomView = {
  ...roomInRound(),
  phase: 'LOBBY',
  match: null,
  directors: [DIRECTOR],
}

function controlsWith(own: Partial<DirectorControls> = {}): DirectorControls {
  return {
    onStartMatch: vi.fn(),
    onCloseVote: vi.fn(),
    onCancelVote: vi.fn(),
    onStartNextRound: vi.fn(),
    onReturnToLobby: vi.fn(),
    onAct: vi.fn(),
    interventions: ignoredInterventions(),
    settingsControls: ignoredSettingsControls(),
    ...own,
  }
}

describe('DirectorBar', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('starts the evening from the lobby and tells why it cannot start yet', async () => {
    onLargeScreen()
    const onStartMatch = vi.fn()
    render(
      <DirectorBar room={IN_LOBBY} controls={controlsWith({ onStartMatch })} problem="Zu wenige" />,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Abend starten' }))

    expect(onStartMatch).toHaveBeenCalledOnce()
    expect(screen.getByRole('button', { name: 'Einstellungen' })).toBeInTheDocument()
    expect(screen.getByText('Zu wenige')).toBeInTheDocument()
  })

  it('keeps everything but the next step in a menu on a small screen', async () => {
    const leave = vi.fn()
    render(
      <LeavingRoomContext value={{ leave, duringEvening: false, plays: false }}>
        <DirectorBar room={IN_LOBBY} controls={controlsWith()} />
      </LeavingRoomContext>,
    )

    expect(screen.queryByRole('button', { name: 'Raum verlassen' })).not.toBeInTheDocument()
    await userEvent.click(inMenu('Raum verlassen'))

    expect(leave).toHaveBeenCalledOnce()
  })

  it('can only leave the room once the role went to a player, in the lobby and during a game', () => {
    const directors = [{ ...DIRECTOR, admin: false }]
    for (const room of [IN_LOBBY, roomInRound()]) {
      const { unmount } = render(
        <LeavingRoomContext value={{ leave: vi.fn(), duringEvening: true, plays: false }}>
          <DirectorBar room={{ ...room, directors }} controls={controlsWith()} />
        </LeavingRoomContext>,
      )
      expect(screen.getAllByRole('button')).toHaveLength(1)
      expect(screen.getByRole('button', { name: 'Raum verlassen' })).toBeInTheDocument()
      unmount()
    }
  })

  it('closes a vote, calls it off and begins the evening after it', async () => {
    const onCloseVote = vi.fn()
    const onCancelVote = vi.fn()
    const onStartMatch = vi.fn()
    const controls = controlsWith({ onCloseVote, onCancelVote, onStartMatch })
    const voting = (closed: boolean): RoomView => ({
      ...IN_LOBBY,
      phase: 'VOTE',
      vote: { closed } as RoomView['vote'],
    })
    const { rerender } = render(<DirectorBar room={voting(false)} controls={controls} />)

    await userEvent.click(screen.getByRole('button', { name: 'Abstimmung beenden' }))
    await userEvent.click(screen.getByRole('button', { name: 'Abbrechen' }))
    rerender(<DirectorBar room={voting(true)} controls={controls} />)
    await userEvent.click(screen.getByRole('button', { name: 'Abend beginnen' }))
    await userEvent.click(screen.getByRole('button', { name: 'Zurück in die Lobby' }))

    expect(onCloseVote).toHaveBeenCalledOnce()
    expect(onCancelVote).toHaveBeenCalledTimes(2)
    expect(onStartMatch).toHaveBeenCalledOnce()
  })

  it('starts the next round in the break and skips a running one', async () => {
    onLargeScreen()
    const onStartNextRound = vi.fn()
    const interventions = ignoredInterventions()
    const controls = controlsWith({ onStartNextRound, interventions })
    const { rerender } = render(
      <DirectorBar
        room={{ ...roomInRound(), phase: 'ROUND_BREAK', directors: [DIRECTOR] }}
        controls={controls}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Rad drehen' }))
    expect(onStartNextRound).toHaveBeenCalledOnce()

    rerender(<DirectorBar room={{ ...roomInRound(), directors: [DIRECTOR] }} controls={controls} />)
    await userEvent.click(screen.getByRole('button', { name: 'Runde überspringen' }))
    expect(interventions.onSkipRound).toHaveBeenCalledOnce()
    expect(screen.queryByRole('button', { name: 'Antwort anerkennen' })).not.toBeInTheDocument()
  })

  it.each(['LOBBY', 'ROUND', 'RESULT'] as const)('changes the game in the phase %s', (phase) => {
    onLargeScreen()
    const change = { games: [], onShowCatalog: vi.fn(), onChange: vi.fn() }
    render(
      <GameChangeContext value={change}>
        <DirectorBar
          room={{ ...roomInRound(), phase, directors: [DIRECTOR] }}
          controls={controlsWith()}
        />
      </GameChangeContext>,
    )

    expect(screen.getByRole('button', { name: /^Spiel (wechseln|wählen)$/ })).toBeInTheDocument()
  })

  it('offers to accept an answer after all when the game allows it', async () => {
    render(
      <DirectorBar
        room={{ ...roomInRound({ allowedActions: ['ACCEPT_ANSWER'] }), directors: [DIRECTOR] }}
        controls={controlsWith()}
      />,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Antwort anerkennen' }))

    expect(screen.getByRole('dialog', { name: 'Antwort anerkennen' })).toBeInTheDocument()
  })
})
