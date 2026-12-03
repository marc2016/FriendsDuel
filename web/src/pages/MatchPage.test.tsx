import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import type { MatchView, RoomView, RoundView } from '@/generated/messages'
import { ignoredInterventions, ignoredSettingsControls, seenBy } from '@/test/rooms'
import { MatchPage } from './MatchPage'

const roomInRound: RoomView = {
  type: 'roomView',
  code: 'K7PQM',
  phase: 'ROUND',
  serverTime: 1_000_000,
  playlist: [
    { roundType: 'testRound', settings: { points: 10 }, multiplier: 1 },
    { roundType: 'testRound', settings: { points: 30 }, multiplier: 2 },
  ],
  roundTypes: [{ id: 'testRound', name: 'Testrunde', defaultSettings: { points: 10 } }],
  teams: [
    {
      id: 'RED',
      name: 'Rot',
      players: [{ nickname: 'Anna', admin: true, self: false, connected: true }],
    },
    {
      id: 'BLUE',
      name: 'Blau',
      players: [{ nickname: 'Ben', admin: false, self: true, connected: true }],
    },
  ],
  match: {
    scores: [
      { team: 'RED', name: 'Rot', points: 10 },
      { team: 'BLUE', name: 'Blau', points: 0 },
    ],
    round: {
      number: 2,
      count: 2,
      multiplier: 2,
      roundType: 'testRound',
      timeLimitStart: 995_000,
      deadline: 1_015_000,
      atTurn: ['Anna', 'Ben'],
      everyoneAtTurn: true,
      allowedActions: ['BUZZ'],
      content: { firstBuzzer: null },
    },
    winner: null,
    upcoming: null,
    ready: [],
    pause: null,
    roundSkipped: false,
  },
}

describe('MatchPage', () => {
  it('shows the score of both teams, which round of how many runs and its multiplier', () => {
    renderMatch()

    expect(screen.getByRole('region', { name: 'Punktestand' })).toHaveTextContent(
      /Rot\s*10.*Blau\s*0/,
    )
    expect(screen.getByText('Runde 2 von 2')).toBeInTheDocument()
    expect(screen.getByText('Zählt ×2')).toBeInTheDocument()
  })

  it('stands on the studio stage together with the control bar of the room admin', () => {
    renderMatch({ room: seenBy(roomInRound, 'Anna') })

    const stage = screen.getByTestId('stage')
    expect(within(stage).getByRole('main')).toBeInTheDocument()
    expect(
      within(stage).getByRole('region', { name: 'Bedienleiste Raum-Admin' }),
    ).toBeInTheDocument()
  })

  it('frames the score with stage lights', () => {
    renderMatch()

    expect(
      within(screen.getByTestId('stage-lights')).getByRole('region', { name: 'Punktestand' }),
    ).toBeInTheDocument()
  })

  it('does not announce how often a round counts when it counts once', () => {
    renderMatch({ room: withRound({ multiplier: 1 }) })

    expect(screen.queryByText(/Zählt/)).toBeNull()
  })

  it('says that everyone is at turn when every player may act', () => {
    renderMatch()

    expect(screen.getByText('Am Zug: alle')).toBeInTheDocument()
  })

  it('says that everyone is at turn while a player who joined during the round cannot act', () => {
    renderMatch({ room: withRound({ atTurn: ['Anna'], everyoneAtTurn: true }) })

    expect(screen.getByText('Am Zug: alle')).toBeInTheDocument()
  })

  it('names the players at turn when not everyone may act', () => {
    renderMatch({
      room: withRound({ atTurn: ['Anna'], everyoneAtTurn: false, allowedActions: [] }),
    })

    expect(screen.getByText('Am Zug: Anna')).toBeInTheDocument()
  })

  it('lets the viewer buzz when the round allows it', async () => {
    const user = userEvent.setup()
    const onBuzz = vi.fn()
    renderMatch({ onBuzz })

    await user.click(screen.getByRole('button', { name: 'Buzzer' }))

    expect(onBuzz).toHaveBeenCalledOnce()
  })

  it('offers no buzzer when the round allows the viewer no action', () => {
    renderMatch({
      room: withRound({ atTurn: ['Anna'], everyoneAtTurn: false, allowedActions: [] }),
    })

    expect(screen.queryByRole('button', { name: 'Buzzer' })).toBeNull()
  })

  it('shows the content of the round with the phone view of its round type', () => {
    renderMatch({ room: withRound({ content: { firstBuzzer: 'Anna' } }) })

    expect(screen.getByRole('region', { name: 'Runde' })).toHaveTextContent('Anna war zuerst')
  })

  it('asks who buzzes first while nobody has buzzed in the test round', () => {
    renderMatch()

    expect(screen.getByRole('region', { name: 'Runde' })).toHaveTextContent('Wer buzzert zuerst?')
  })

  it('keeps the remaining time where it stood when the game was paused', () => {
    renderMatch({
      room: withMatch({ pause: { since: 1_003_000, missingTeams: [], forMissingTeam: false } }),
    })

    expect(screen.getByRole('timer', { name: 'Restzeit' })).toHaveTextContent('12 s')
  })

  it('names nobody at turn while the game is paused', () => {
    const paused = withRound({ atTurn: [], everyoneAtTurn: false })
    renderMatch({
      room: {
        ...paused,
        match: {
          ...paused.match!,
          pause: { since: 1_003_000, missingTeams: [], forMissingTeam: false },
        },
      },
    })

    expect(screen.queryByText(/Am Zug/)).toBeNull()
  })

  it('tells every player that the game is paused', () => {
    renderMatch({
      room: withMatch({ pause: { since: 1_003_000, missingTeams: [], forMissingTeam: false } }),
    })

    expect(screen.getByRole('status')).toHaveTextContent('Das Spiel ist angehalten.')
  })

  it('names a team that went missing while the game was paused for another reason', () => {
    renderMatch({
      room: withMatch({
        pause: { since: 1_003_000, missingTeams: ['BLUE'], forMissingTeam: false },
      }),
    })

    expect(screen.getByRole('status')).toHaveTextContent(
      'Das Spiel ist angehalten. Team Blau fehlt.',
    )
  })

  it('tells every player that the game is paused because a team is missing', () => {
    renderMatch({
      room: withMatch({
        pause: { since: 1_003_000, missingTeams: ['BLUE'], forMissingTeam: true },
      }),
    })

    expect(screen.getByRole('status')).toHaveTextContent(
      'Das Spiel ist angehalten, weil Team Blau fehlt.',
    )
  })

  it('shows the room admin the control bar for interventions', () => {
    renderMatch({ room: seenBy(roomInRound, 'Anna') })

    expect(screen.getByRole('region', { name: 'Bedienleiste Raum-Admin' })).toBeInTheDocument()
  })

  it('offers the room admin during a round the settings menu with all five sections, whose opening leaves the round running', async () => {
    const user = userEvent.setup()
    const interventions = ignoredInterventions()
    renderMatch({ room: seenBy(roomInRound, 'Anna'), interventions })

    await user.click(screen.getByRole('button', { name: 'Einstellungen' }))

    const menu = screen.getByRole('dialog', { name: 'Einstellungen' })
    expect(
      within(menu)
        .getAllByRole('tab')
        .map((tab) => tab.textContent),
    ).toEqual(['Raum', 'Playlist', 'Spiele', 'Spieler', 'Punkte'])
    for (const intervention of Object.values(interventions)) {
      expect(intervention).not.toHaveBeenCalled()
    }
  })

  it('shows a player without the role room admin why the server rejected an action', () => {
    renderMatch({ problem: 'Das Spiel ist angehalten.' })

    expect(screen.getByRole('alert')).toHaveTextContent('Das Spiel ist angehalten.')
  })

  it('offers a player without the role room admin no settings menu', () => {
    renderMatch()

    expect(screen.queryByRole('button', { name: 'Einstellungen' })).toBeNull()
  })

  it('shows a player without the role room admin no control bar', () => {
    renderMatch()

    expect(screen.queryByRole('region', { name: 'Bedienleiste Raum-Admin' })).toBeNull()
  })

  it('names both teams in the plural when both are missing', () => {
    renderMatch({
      room: withMatch({
        pause: { since: 1_003_000, missingTeams: ['RED', 'BLUE'], forMissingTeam: true },
      }),
    })

    expect(screen.getByRole('status')).toHaveTextContent(
      'Das Spiel ist angehalten, weil Team Rot und Team Blau fehlen.',
    )
  })
})

function withMatch(changes: Partial<MatchView>): RoomView {
  return { ...roomInRound, match: { ...roomInRound.match!, ...changes } }
}

function withRound(changes: Partial<RoundView>): RoomView {
  return {
    ...roomInRound,
    match: { ...roomInRound.match!, round: { ...roomInRound.match!.round, ...changes } },
  }
}

function renderMatch(props: Partial<ComponentProps<typeof MatchPage>> = {}) {
  render(
    <MatchPage
      room={roomInRound}
      serverClockOffset={0}
      onBuzz={vi.fn()}
      interventions={ignoredInterventions()}
      settingsControls={ignoredSettingsControls()}
      {...props}
    />,
  )
}
