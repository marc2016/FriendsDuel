import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PreviousScoresContext } from '@/connection/previousScores'
import { ShowMomentsContext } from '@/connection/showMoments'
import type { MatchView, RoomView } from '@/generated/messages'
import { ADMIN_CHOOSES, NOT_RATED, ANY_AVATAR, ignoredSettingsControls, seenBy } from '@/test/rooms'
import { ResultPage } from './ResultPage'
import { inMenu } from '@/test/phoneMenu'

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
    signalAt: null,
    atTurn: [],
    everyoneAtTurn: false,
    allowedActions: [],
    content: { firstBuzzer: 'Anna' },
  },
  winner: 'RED',
  upcoming: null,
  accepted: [],
  pause: null,
  roundSkipped: false,
  rounds: [],
  corrections: [],
  wheel: [],
  lead: null,
}

const roomWithResult: RoomView = {
  type: 'roomView',
  code: 'K7PQM',
  phase: 'RESULT',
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
  playlist: [{ roundType: 'testRound', settings: { points: 30 }, multiplier: 1, hidden: false }],
  roundTypes: [
    {
      botsCanPlay: false,
      thinkingBotsCanPlay: false,
      id: 'testRound',
      name: 'Testrunde',
      defaultSettings: { points: 10 },
      settingsChoices: null,
      offered: true,
      notOfferedReason: null,
      description: 'Eine Runde für die Tests, in der zuerst buzzern Punkte bringt.',
      steps: ['Erst dies.', 'Dann das.', 'Am Ende Punkte.'],
      lineup: 'EVERYONE' as const,
      level: 'BEGINNER' as const,
      minutes: 5,
    },
  ],
  teams: [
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
        {
          bot: null,
          nickname: 'Ben',
          admin: false,
          self: true,
          connected: true,
          avatar: ANY_AVATAR,
        },
      ],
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

  it('shows the winner and the final score on the wall of the studio', () => {
    render(
      <ResultPage
        settingsControls={ignoredSettingsControls()}
        room={roomWithResult}
        onReturnToLobby={vi.fn()}
      />,
    )

    const wall = within(screen.getByTestId('studio-wall'))
    expect(wall.getByRole('heading', { name: 'Rot gewinnt' })).toBeInTheDocument()
    expect(wall.getByText(/^Endstand:/)).toHaveTextContent('Endstand: Rot 30 · Blau 0')
    expect(screen.getByTestId('farewell')).toHaveTextContent('Glückwunsch, Rot!')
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
    expect(red.getByTestId('lit-panel')).toBeInTheDocument()
  })

  it('stands both teams in the studio, the winners on the stage', () => {
    render(
      <ResultPage
        settingsControls={ignoredSettingsControls()}
        room={roomWithResult}
        onReturnToLobby={vi.fn()}
      />,
    )

    const winners = screen.getByRole('region', { name: 'Team Rot' })
    const others = screen.getByRole('region', { name: 'Team Blau' })
    expect(winners.parentElement).toHaveAttribute('data-won', 'true')
    expect(others.parentElement).toHaveAttribute('data-won', 'false')
    expect(within(winners).getByRole('img', { name: 'Anna' })).toHaveAttribute('data-mood', 'happy')
    expect(within(others).getByRole('img', { name: 'Ben' })).toHaveAttribute('data-mood', 'sad')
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
    expect(within(winners).getByTestId('lit-panel')).toBeInTheDocument()
    unmount()

    render(
      <ResultPage
        settingsControls={ignoredSettingsControls()}
        room={roomWithResult}
        onReturnToLobby={vi.fn()}
      />,
    )

    const losers = screen.getByRole('region', { name: 'Team Blau' })
    expect(within(losers).queryByTestId('lit-panel')).toBeNull()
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

  it('shows only the result of the evening, without leftovers of the last round', () => {
    render(
      <ResultPage
        settingsControls={ignoredSettingsControls()}
        room={roomWithResult}
        onReturnToLobby={vi.fn()}
      />,
    )

    expect(screen.queryByText('Anna war zuerst')).toBeNull()
    expect(screen.queryByRole('region', { name: 'Letzte Runde' })).toBeNull()
  })

  it('says nothing about a skipped last round on the result', () => {
    render(
      <ResultPage
        settingsControls={ignoredSettingsControls()}
        room={{ ...roomWithResult, match: { ...finalMatch, roundSkipped: true } }}
        onReturnToLobby={vi.fn()}
      />,
    )

    expect(screen.queryByText('Der Raum-Admin hat die Runde übersprungen.')).toBeNull()
  })

  it('lets the figures of a losing team look sad on the result, although their team scored last', () => {
    render(
      <PreviousScoresContext value={{ RED: 30, BLUE: 0 }}>
        <ShowMomentsContext
          value={[{ id: 1, moment: { type: 'scoreChanged', team: 'BLUE', points: 5 } }]}
        >
          <ResultPage
            settingsControls={ignoredSettingsControls()}
            room={roomWithResult}
            onReturnToLobby={vi.fn()}
          />
        </ShowMomentsContext>
      </PreviousScoresContext>,
    )

    expect(screen.getByRole('img', { name: 'Ben' })).toHaveAttribute('data-mood', 'sad')
  })

  it('lets the figures of the winning team rejoice on the result, also after a reload', () => {
    render(
      <ResultPage
        settingsControls={ignoredSettingsControls()}
        room={seenBy(roomWithResult, 'Anna')}
        onReturnToLobby={vi.fn()}
      />,
    )

    expect(screen.getByRole('img', { name: 'Anna' })).toHaveAttribute('data-mood', 'happy')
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

    await user.click(inMenu('Einstellungen'))

    expect(screen.getByRole('dialog', { name: 'Spielleitung' })).toBeInTheDocument()
  })

  it('offers a player without the role room admin no settings menu', () => {
    render(
      <ResultPage
        settingsControls={ignoredSettingsControls()}
        room={roomWithResult}
        onReturnToLobby={vi.fn()}
      />,
    )

    expect(screen.queryByRole('button', { name: 'Admin-Menü' })).toBeNull()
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
