import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { MatchView, RoomView } from '@/generated/messages'
import { ANY_AVATAR, ignoredSettingsControls, seenBy } from '@/test/rooms'
import { ResultPage } from './ResultPage'

const finalMatch: MatchView = {
  scores: [
    { team: 'RED', name: 'Rot', points: 30 },
    { team: 'BLUE', name: 'Blau', points: 0 },
  ],
  round: {
    number: 1,
    count: 1,
    multiplier: 1,
    roundType: 'testRound',
    timeLimitStart: null,
    deadline: null,
    atTurn: [],
    everyoneAtTurn: false,
    allowedActions: [],
    content: { firstBuzzer: 'Anna' },
  },
  winner: 'RED',
  upcoming: null,
  ready: [],
  pause: null,
  roundSkipped: false,
  rounds: [],
  corrections: [],
}

const roomWithResult: RoomView = {
  type: 'roomView',
  code: 'K7PQM',
  phase: 'RESULT',
  serverTime: 0,
  maxPlayers: 12,
  playlist: [{ roundType: 'testRound', settings: { points: 30 }, multiplier: 1 }],
  roundTypes: [
    { id: 'testRound', name: 'Testrunde', defaultSettings: { points: 10 }, settingsChoices: null },
  ],
  teams: [
    {
      id: 'RED',
      name: 'Rot',
      players: [
        { nickname: 'Anna', admin: true, self: false, connected: true, avatar: ANY_AVATAR },
      ],
    },
    {
      id: 'BLUE',
      name: 'Blau',
      players: [{ nickname: 'Ben', admin: false, self: true, connected: true, avatar: ANY_AVATAR }],
    },
  ],
  match: finalMatch,
}

describe('ResultPage', () => {
  it('shows the final score and the team with more points as winner', () => {
    render(
      <ResultPage
        settingsControls={ignoredSettingsControls()}
        room={roomWithResult}
        onReturnToLobby={vi.fn()}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Rot gewinnt' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Punktestand' })).toHaveTextContent(
      /Rot\s*30.*Blau\s*0/,
    )
  })

  it('stands on the studio stage', () => {
    render(
      <ResultPage
        settingsControls={ignoredSettingsControls()}
        room={roomWithResult}
        onReturnToLobby={vi.fn()}
      />,
    )

    expect(within(screen.getByTestId('stage')).getByRole('main')).toBeInTheDocument()
  })

  it('frames the winner and the final score with stage lights', () => {
    render(
      <ResultPage
        settingsControls={ignoredSettingsControls()}
        room={roomWithResult}
        onReturnToLobby={vi.fn()}
      />,
    )

    const stageLights = within(screen.getAllByTestId('stage-lights')[0])
    expect(stageLights.getByRole('heading', { name: 'Rot gewinnt' })).toBeInTheDocument()
    expect(stageLights.getByRole('region', { name: 'Punktestand' })).toBeInTheDocument()
  })

  it('puts the winning team under a spotlight in its own frame of stage lights', () => {
    render(
      <ResultPage
        settingsControls={ignoredSettingsControls()}
        room={roomWithResult}
        onReturnToLobby={vi.fn()}
      />,
    )

    const red = within(screen.getByRole('group', { name: 'Rot 30' }))
    expect(red.getByTestId('winner-spotlight')).toBeInTheDocument()
    expect(red.getByTestId('stage-lights')).toBeInTheDocument()
  })

  it('shows the viewer the compact podium of the own team under the score', () => {
    render(
      <ResultPage
        settingsControls={ignoredSettingsControls()}
        room={roomWithResult}
        onReturnToLobby={vi.fn()}
      />,
    )

    const podium = screen.getByRole('region', { name: 'Team Blau' })
    expect(podium).toHaveAttribute('data-size', 'compact')
    expect(within(podium).getByRole('img', { name: 'Ben' })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Team Rot' })).toBeNull()
  })

  it('highlights the podium of the viewer when the own team won, not when it lost', () => {
    const { unmount } = render(
      <ResultPage
        settingsControls={ignoredSettingsControls()}
        room={seenBy(roomWithResult, 'Anna')}
        onReturnToLobby={vi.fn()}
      />,
    )
    const winners = screen.getByRole('region', { name: 'Team Rot' })
    expect(within(winners).getByTestId('stage-lights')).toBeInTheDocument()
    unmount()

    render(
      <ResultPage
        settingsControls={ignoredSettingsControls()}
        room={roomWithResult}
        onReturnToLobby={vi.fn()}
      />,
    )

    const losers = screen.getByRole('region', { name: 'Team Blau' })
    expect(within(losers).queryByTestId('stage-lights')).toBeNull()
  })

  it('shows the final score and a draw when both teams have the same points', () => {
    const draw: MatchView = {
      ...finalMatch,
      scores: [
        { team: 'RED', name: 'Rot', points: 20 },
        { team: 'BLUE', name: 'Blau', points: 20 },
      ],
      winner: null,
    }

    render(
      <ResultPage
        settingsControls={ignoredSettingsControls()}
        room={{ ...roomWithResult, match: draw }}
        onReturnToLobby={vi.fn()}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Unentschieden' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Punktestand' })).toHaveTextContent(
      /Rot\s*20.*Blau\s*20/,
    )
  })

  it('still shows how the last round ended', () => {
    render(
      <ResultPage
        settingsControls={ignoredSettingsControls()}
        room={roomWithResult}
        onReturnToLobby={vi.fn()}
      />,
    )

    expect(screen.getByRole('region', { name: 'Letzte Runde' })).toHaveTextContent(
      'Anna war zuerst',
    )
  })

  it('tells every player that the room admin skipped the last round', () => {
    render(
      <ResultPage
        settingsControls={ignoredSettingsControls()}
        room={{ ...roomWithResult, match: { ...finalMatch, roundSkipped: true } }}
        onReturnToLobby={vi.fn()}
      />,
    )

    expect(screen.getByText('Der Raum-Admin hat die Runde übersprungen.')).toBeInTheDocument()
  })

  it('lets the room admin lead everyone back into the lobby of the room', async () => {
    const user = userEvent.setup()
    const onReturnToLobby = vi.fn()
    render(
      <ResultPage
        settingsControls={ignoredSettingsControls()}
        room={seenBy(roomWithResult, 'Anna')}
        onReturnToLobby={onReturnToLobby}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Zurück in die Lobby' }))

    expect(onReturnToLobby).toHaveBeenCalledOnce()
  })

  it('shows why the server rejected an action', () => {
    render(
      <ResultPage
        settingsControls={ignoredSettingsControls()}
        room={roomWithResult}
        onReturnToLobby={vi.fn()}
        problem="Das darf nur der Raum-Admin."
      />,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Das darf nur der Raum-Admin.')
  })

  it('offers the room admin the settings menu', async () => {
    const user = userEvent.setup()
    render(
      <ResultPage
        settingsControls={ignoredSettingsControls()}
        room={seenBy(roomWithResult, 'Anna')}
        onReturnToLobby={vi.fn()}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Einstellungen' }))

    expect(screen.getByRole('dialog', { name: 'Einstellungen' })).toBeInTheDocument()
  })

  it('offers a player without the role room admin no settings menu', () => {
    render(
      <ResultPage
        settingsControls={ignoredSettingsControls()}
        room={roomWithResult}
        onReturnToLobby={vi.fn()}
      />,
    )

    expect(screen.queryByRole('button', { name: 'Einstellungen' })).toBeNull()
  })

  it('offers a player without the role room admin no way back into the lobby', () => {
    render(
      <ResultPage
        settingsControls={ignoredSettingsControls()}
        room={roomWithResult}
        onReturnToLobby={vi.fn()}
      />,
    )

    expect(screen.queryByRole('button', { name: 'Zurück in die Lobby' })).toBeNull()
  })
})
