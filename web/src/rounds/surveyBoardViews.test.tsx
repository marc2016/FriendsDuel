import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type {
  RoomView,
  RoundAction,
  SurveyBoardResult,
  SurveyBoardSlot,
  SurveyBoardView,
} from '@/generated/messages'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import { MatchPage } from '@/pages/MatchPage'
import {
  ADMIN_CHOOSES,
  NOT_RATED,
  ANY_AVATAR,
  ignoredInterventions,
  ignoredSettingsControls,
  seenBy,
} from '@/test/rooms'
import { surveyBoard } from './surveyBoard'

function hidden(position: number): SurveyBoardSlot {
  return { position, revealed: false, scored: false, text: null, points: null }
}

const annaCounters: SurveyBoardView = {
  phase: 'FACEOFF_ANSWER',
  questionNumber: 1,
  questionCount: 2,
  question: 'Nenne etwas, das man morgens als Erstes macht.',
  slots: [
    hidden(1),
    hidden(2),
    { position: 3, revealed: true, scored: true, text: 'Kaffee kochen', points: 17 },
    hidden(4),
    hidden(5),
    hidden(6),
  ],
  front: { RED: 'Anna', BLUE: 'Cem' },
  actor: 'Anna',
  pot: 17,
  strikes: 0,
  controlTeam: null,
  stealingTeam: null,
  potWinner: null,
  lastResult: {
    player: 'Cem',
    input: 'Kaffee',
    outcome: 'HIT',
    position: 3,
    text: 'Kaffee kochen',
    points: 17,
  },
  rankToBeat: 3,
  roundPoints: { RED: 0, BLUE: 0 },
  suggestions: [],
  correction: null,
}

const doraAtTurnForBlue: SurveyBoardView = {
  ...annaCounters,
  phase: 'TEAM_TURN',
  actor: 'Dora',
  strikes: 1,
  controlTeam: 'BLUE',
  lastResult: {
    player: 'Ben',
    input: 'Duschen',
    outcome: 'STRIKE',
    position: null,
    text: null,
    points: null,
  },
  rankToBeat: null,
}

const noSlot = { position: null, text: null, points: null }

const benAtTurnForRed: SurveyBoardView = {
  ...doraAtTurnForBlue,
  front: { RED: 'Anna', BLUE: 'Cem' },
  actor: 'Ben',
  controlTeam: 'RED',
}

const blueSteals: SurveyBoardView = {
  ...benAtTurnForRed,
  phase: 'STEALING',
  actor: 'Cem',
  strikes: 3,
  stealingTeam: 'BLUE',
  suggestions: [{ player: 'Dora', text: 'Handy' }],
}

const bensStrikeAcceptable: SurveyBoardView = {
  ...benAtTurnForRed,
  phase: 'VERDICT',
  actor: 'Carla',
  lastResult: { ...noSlot, player: 'Ben', input: 'Morgenkaffee', outcome: 'STRIKE' },
  correction: { player: 'Ben', input: 'Morgenkaffee', hiddenPositions: [1, 2, 4, 5, 6] },
}

const carlasStrikeAcceptable: SurveyBoardView = {
  ...bensStrikeAcceptable,
  actor: 'Anna',
  strikes: 2,
  lastResult: { ...noSlot, player: 'Carla', input: 'Zeitung', outcome: 'STRIKE' },
  correction: { player: 'Carla', input: 'Zeitung', hiddenPositions: [1, 2, 4, 5, 6] },
}

function renderMatchSeenBy(
  nickname: string,
  allowedActions: RoundAction[],
  content: SurveyBoardView = benAtTurnForRed,
) {
  const room: RoomView = {
    type: 'roomView',
    code: 'K7PQM',
    phase: 'ROUND',
    serverTime: 1_000_000,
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
    playlist: [{ roundType: 'surveyBoard', settings: {}, multiplier: 1, hidden: false }],
    roundTypes: [],
    teams: [
      {
        id: 'RED',
        name: 'Rot',
        players: ['Anna', 'Ben', 'Carla'].map((player) => ({
          nickname: player,
          admin: player === 'Anna',
          self: false,
          connected: true,
          avatar: ANY_AVATAR,
          bot: null,
        })),
      },
      {
        id: 'BLUE',
        name: 'Blau',
        players: ['Cem', 'Dora'].map((player) => ({
          nickname: player,
          admin: false,
          self: false,
          connected: true,
          avatar: ANY_AVATAR,
          bot: null,
        })),
      },
    ],
    match: {
      scores: [
        { team: 'RED', name: 'Rot', points: 0 },
        { team: 'BLUE', name: 'Blau', points: 0 },
      ],
      round: {
        number: 1,
        count: 1,
        multiplier: 1,
        roundType: 'surveyBoard',
        timeLimitStart: 995_000,
        deadline: 1_035_000,
        signalAt: null,
        atTurn: ['Ben'],
        everyoneAtTurn: false,
        allowedActions,
        content,
      },
      winner: null,
      upcoming: null,
      accepted: [],
      pause: null,
      roundSkipped: false,
      rounds: [],
      corrections: [],
      wheel: [],
      lead: null,
    },
  }
  return render(
    <MatchPage
      room={seenBy(room, nickname)}
      serverClockOffset={0}
      onBuzz={vi.fn()}
      onAct={vi.fn()}
      interventions={ignoredInterventions()}
      settingsControls={ignoredSettingsControls()}
    />,
  )
}

function renderPhoneView(
  content: SurveyBoardView = annaCounters,
  allowedActions: RoundAction[] = [],
  act = vi.fn(),
) {
  return render(
    <surveyBoard.PhoneView content={content} allowedActions={allowedActions} act={act} />,
  )
}

describe('surveyBoard views', () => {
  it('shows the question on the phone, and the platform which question of how many it is', () => {
    renderPhoneView()

    expect(surveyBoard.taskPanel!.progress!(annaCounters)).toBe('Frage 1 von 2')
    expect(
      screen.getByRole('heading', { name: 'Nenne etwas, das man morgens als Erstes macht.' }),
    ).toBeInTheDocument()
  })
  it('shows hidden slots only with their number and revealed slots with text and points', () => {
    renderPhoneView()

    const slots = within(screen.getByRole('list', { name: 'Brett' })).getAllByRole('listitem')
    expect(slots.map((slot) => slot.textContent)).toEqual([
      '1',
      '2',
      '3Kaffee kochen17',
      '4',
      '5',
      '6',
    ])
  })
  it('dims slots the resolution revealed without points for the pot', () => {
    renderPhoneView({
      ...annaCounters,
      phase: 'REVEAL',
      slots: [
        { position: 1, revealed: true, scored: true, text: 'Wecker ausmachen', points: 31 },
        { position: 2, revealed: true, scored: false, text: 'Toilette', points: 22 },
      ],
    })

    const slots = within(screen.getByRole('list', { name: 'Brett' })).getAllByRole('listitem')
    expect(slots[0]).not.toHaveClass('opacity-60')
    expect(slots[1]).toHaveClass('opacity-60')
  })
  it('shows the pot, the strikes and the team in control', () => {
    renderPhoneView(doraAtTurnForBlue)

    expect(screen.getByText('Topf: 17')).toBeInTheDocument()
    expect(screen.getByText('Strikes: 1')).toBeInTheDocument()
    expect(screen.getByText('Kontrolle: Team Blau')).toBeInTheDocument()
  })
  it('shows the strikes and at the reveal the points of both teams in this round', () => {
    renderPhoneView({ ...doraAtTurnForBlue, phase: 'REVEAL', roundPoints: { RED: 96, BLUE: 0 } })

    expect(screen.getByText('Strikes: 1')).toBeInTheDocument()
    expect(screen.getByText('Punkte dieser Runde: Rot 96 · Blau 0')).toBeInTheDocument()
  })
  it('names the two front players, who answers and the place to beat in a counter', () => {
    renderPhoneView()

    expect(screen.getByText(/^Vorne: Anna/)).toHaveTextContent('Vorne: Anna (Rot) gegen Cem (Blau)')
    expect(screen.getByText('Anna antwortet')).toBeInTheDocument()
    expect(screen.getByText('Zu schlagen: Platz 3')).toBeInTheDocument()
  })
  it.each([
    [{ phase: 'INTRO', actor: null }, 'Gleich geht’s los'],
    [{ phase: 'BUZZING', actor: null }, 'Anna und Cem buzzern'],
    [{ phase: 'TEAM_TURN', actor: 'Dora' }, 'Dora ist am Zug'],
    [{ phase: 'VERDICT', actor: 'Dora' }, 'Als Nächstes: Dora'],
    [{ phase: 'REVEAL', actor: null }, 'Auflösung'],
  ] as const)('says who acts in the phase %o', (phaseAndActor, sentence) => {
    renderPhoneView({ ...annaCounters, ...phaseAndActor, rankToBeat: null })

    expect(screen.getByText(sentence)).toBeInTheDocument()
  })
  it.each<[SurveyBoardResult, string]>([
    [annaCounters.lastResult!, 'Cem: „Kaffee“ – Platz 3 „Kaffee kochen“ mit 17 Punkten'],
    [
      { ...noSlot, player: 'Cem', input: 'Fahrrad fahren', outcome: 'MISS' },
      'Cem: „Fahrrad fahren“ – nicht auf dem Brett',
    ],
    [{ ...noSlot, player: 'Ben', input: 'Duschen', outcome: 'STRIKE' }, 'Ben: „Duschen“ – Strike'],
    [{ ...noSlot, player: 'Cem', input: null, outcome: 'TIME_UP' }, 'Cem: Zeit abgelaufen'],
    [
      { ...noSlot, player: 'Anna', input: 'Kaffee', outcome: 'ALREADY_REVEALED', position: 3 },
      'Anna: „Kaffee“ – schon aufgedeckt (Platz 3)',
    ],
    [
      { ...annaCounters.lastResult!, player: 'Ben', input: 'Morgenkaffee', outcome: 'ACCEPTED' },
      'Ben: „Morgenkaffee“ – vom Raum-Admin anerkannt: Platz 3 „Kaffee kochen“ mit 17 Punkten',
    ],
  ])('shows the result of the last input %#', (lastResult, sentence) => {
    renderPhoneView({ ...annaCounters, lastResult })

    expect(screen.getByRole('status')).toHaveTextContent(sentence)
  })
  it('lets the platform answer field ask for an answer of at most 80 characters', () => {
    expect(surveyBoard.answerField).toEqual({ placeholder: 'Antwort eingeben', maxLength: 80 })
  })
  it('shows the player at turn question, board, pot, strikes and an answer field, but not Carla', () => {
    const ben = renderMatchSeenBy('Ben', ['ANSWER'])

    expect(screen.getByRole('heading', { name: annaCounters.question! })).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Brett' })).toBeInTheDocument()
    expect(screen.getByText('Topf: 17')).toBeInTheDocument()
    expect(screen.getByText('Strikes: 1')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Antwort' })).toHaveAttribute(
      'placeholder',
      'Antwort eingeben',
    )
    ben.unmount()

    renderMatchSeenBy('Carla', [])

    expect(screen.queryByRole('textbox', { name: 'Antwort' })).toBeNull()
  })
  it('shows the TV the question, board, pot and last result in a container filling its slot', () => {
    const { container } = render(<surveyBoard.SpectatorView content={doraAtTurnForBlue} />)

    expect(container.firstChild).toHaveClass('h-full', 'w-full', '[container-type:size]')
    expect(screen.getByText('Frage 1 von 2')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: annaCounters.question! })).toBeInTheDocument()
    expect(
      within(screen.getByRole('list', { name: 'Brett' })).getAllByRole('listitem'),
    ).toHaveLength(6)
    expect(screen.getByText('Topf: 17')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Ben: „Duschen“ – Strike')
  })
  it('leaves who is at turn to the frame of the TV', () => {
    render(<surveyBoard.SpectatorView content={doraAtTurnForBlue} />)

    expect(screen.queryByText(/am Zug/)).toBeNull()
    expect(screen.queryByText(/Kontrolle/)).toBeNull()
  })
  it.each([
    [{ phase: 'INTRO', controlTeam: null }, 'Gleich geht’s los', undefined],
    [{ phase: 'BUZZING', controlTeam: null }, 'Buzzer frei!', undefined],
    [{ phase: 'FACEOFF_ANSWER', controlTeam: null }, 'Duell', undefined],
    [{ phase: 'VERDICT', controlTeam: null }, 'Duell', undefined],
    [{ phase: 'TEAM_TURN', controlTeam: 'RED' }, 'Team Rot spielt', 'RED'],
    [{ phase: 'TEAM_TURN', controlTeam: 'BLUE' }, 'Team Blau spielt', 'BLUE'],
    [{ phase: 'VERDICT', controlTeam: 'RED' }, 'Team Rot spielt', 'RED'],
    [{ phase: 'VERDICT', controlTeam: 'BLUE', potWinner: null }, 'Team Blau spielt', 'BLUE'],
    [{ phase: 'VERDICT', controlTeam: 'BLUE', potWinner: 'BLUE' }, 'Topf für Team Blau', 'BLUE'],
    [{ phase: 'VERDICT', controlTeam: 'RED', potWinner: 'RED' }, 'Topf für Team Rot', 'RED'],
    [{ phase: 'STEALING', controlTeam: 'RED', stealingTeam: 'BLUE' }, 'Team Blau klaut!', 'BLUE'],
    [{ phase: 'REVEAL', controlTeam: 'RED' }, 'Auflösung', undefined],
    [{ phase: 'REVEAL', controlTeam: 'BLUE', potWinner: 'RED' }, 'Auflösung', undefined],
  ] as const)('shows the TV a badge for the phase %o', (phase, badge, team) => {
    render(<surveyBoard.SpectatorView content={{ ...doraAtTurnForBlue, ...phase }} />)

    const shown = screen.getByText(badge)
    if (team) {
      expect(shown).toHaveAttribute('data-team', team)
    } else {
      expect(shown).not.toHaveAttribute('data-team')
    }
  })
  it('names on the TV badge the team that stole the pot, not the team that lost it', () => {
    const redStoleFromBlue: SurveyBoardView = {
      ...doraAtTurnForBlue,
      phase: 'VERDICT',
      strikes: 3,
      controlTeam: 'BLUE',
      stealingTeam: null,
      potWinner: 'RED',
      lastResult: { ...noSlot, player: 'Anna', input: 'Kaffee', outcome: 'HIT', position: 3 },
    }

    render(<surveyBoard.SpectatorView content={redStoleFromBlue} />)

    expect(screen.getByText('Topf für Team Rot')).toHaveAttribute('data-team', 'RED')
    expect(screen.queryByText('Team Blau spielt')).toBeNull()
  })
  it('shows the TV no badge once the question is done', () => {
    render(<surveyBoard.SpectatorView content={{ ...doraAtTurnForBlue, phase: 'DONE' }} />)

    expect(screen.queryByText(/Team Blau spielt|Auflösung|Duell/)).toBeNull()
  })
  it('shows the TV the two front players against each other and the place to beat', () => {
    render(<surveyBoard.SpectatorView content={annaCounters} />)

    const versus = screen.getByTestId('versus')
    expect(versus).toHaveTextContent('Anna gegen Cem')
    expect(within(versus).getByText('Anna')).toHaveAttribute('data-team', 'RED')
    expect(within(versus).getByText('Cem')).toHaveAttribute('data-team', 'BLUE')
    expect(screen.getByText('Zu schlagen: Platz 3')).toBeInTheDocument()
  })
  it('marks the front player who answers in the faceoff on the TV, but nobody once a team plays', () => {
    const { unmount } = render(<surveyBoard.SpectatorView content={annaCounters} />)

    const versus = screen.getByTestId('versus')
    expect(within(versus).getByText('Anna')).toHaveAttribute('data-acting', 'true')
    expect(within(versus).getByText('Cem')).not.toHaveAttribute('data-acting')
    unmount()

    render(<surveyBoard.SpectatorView content={{ ...benAtTurnForRed, actor: 'Anna' }} />)

    expect(within(screen.getByTestId('versus')).getByText('Anna')).not.toHaveAttribute(
      'data-acting',
    )
  })
  it('lets the TV pop up the front player who buzzed first', () => {
    const buzzed: NumberedShowMoment = {
      id: 1,
      moment: {
        type: 'roundEffect',
        roundType: 'surveyBoard',
        effect: { type: 'buzzed', player: 'Cem' },
      },
    }

    render(
      <ShowMomentsContext value={[buzzed]}>
        <surveyBoard.SpectatorView content={{ ...annaCounters, actor: 'Cem' }} />
      </ShowMomentsContext>,
    )

    const versus = screen.getByTestId('versus')
    expect(within(versus).getByText('Cem')).toHaveClass('motion-safe:animate-pop')
    expect(within(versus).getByText('Anna')).not.toHaveClass('motion-safe:animate-pop')
  })
  it('shows the TV the strikes as three slots of which as many light up as there are strikes', () => {
    render(<surveyBoard.SpectatorView content={{ ...doraAtTurnForBlue, strikes: 2 }} />)

    expect(screen.getByText('Strikes: 2')).toBeInTheDocument()
    expect(screen.getAllByTestId('strike-slot').map((slot) => slot.dataset.lit)).toEqual([
      'true',
      'true',
      'false',
    ])
  })
  it('shows the TV the points of both teams in this round', () => {
    render(
      <surveyBoard.SpectatorView
        content={{ ...doraAtTurnForBlue, roundPoints: { RED: 0, BLUE: 80 } }}
      />,
    )

    expect(screen.getByText('Punkte dieser Runde: Rot 0 · Blau 80')).toBeInTheDocument()
  })
  it('shows the TV strikes, pot and the points of this round side by side in one bar below the board', () => {
    render(<surveyBoard.SpectatorView content={doraAtTurnForBlue} />)

    const bar = screen.getByTestId('status-bar')
    expect(within(bar).getByText('Strikes: 1')).toBeInTheDocument()
    expect(within(bar).getByText('Topf: 17')).toBeInTheDocument()
    expect(within(bar).getByText('Punkte dieser Runde: Rot 0 · Blau 0')).toBeInTheDocument()
    expect(
      screen.getByRole('list', { name: 'Brett' }).compareDocumentPosition(bar) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })
  it('lets the slot that was just revealed pop up on the phone', () => {
    const revealed: NumberedShowMoment = {
      id: 1,
      moment: {
        type: 'roundEffect',
        roundType: 'surveyBoard',
        effect: { type: 'revealed', position: 3, scored: true },
      },
    }

    render(
      <ShowMomentsContext value={[revealed]}>
        <surveyBoard.PhoneView content={annaCounters} allowedActions={[]} act={vi.fn()} />
      </ShowMomentsContext>,
    )

    const slots = within(screen.getByRole('list', { name: 'Brett' })).getAllByRole('listitem')
    expect(slots[2]).toHaveClass('motion-safe:animate-pop')
    expect(slots[0]).not.toHaveClass('motion-safe:animate-pop')
  })
  it('lets the slot that was just revealed flip open on the TV', () => {
    const revealed: NumberedShowMoment = {
      id: 1,
      moment: {
        type: 'roundEffect',
        roundType: 'surveyBoard',
        effect: { type: 'revealed', position: 3, scored: true },
      },
    }

    render(
      <ShowMomentsContext value={[revealed]}>
        <surveyBoard.SpectatorView content={annaCounters} />
      </ShowMomentsContext>,
    )

    const slots = within(screen.getByRole('list', { name: 'Brett' })).getAllByRole('listitem')
    expect(slots[2]).toHaveClass('motion-safe:animate-flip-in')
    expect(slots[0]).not.toHaveClass('motion-safe:animate-flip-in')
  })
  it('lets the strikes pop up on a strike on the phone', () => {
    const struck: NumberedShowMoment = {
      id: 1,
      moment: {
        type: 'roundEffect',
        roundType: 'surveyBoard',
        effect: { type: 'struck', team: 'BLUE', count: 1 },
      },
    }

    render(
      <ShowMomentsContext value={[struck]}>
        <surveyBoard.PhoneView content={doraAtTurnForBlue} allowedActions={[]} act={vi.fn()} />
      </ShowMomentsContext>,
    )

    expect(screen.getByText('Strikes: 1')).toHaveClass('motion-safe:animate-pop')
  })
  describe('on a strike on the TV', () => {
    const struck: NumberedShowMoment = {
      id: 1,
      moment: {
        type: 'roundEffect',
        roundType: 'surveyBoard',
        effect: { type: 'struck', team: 'BLUE', count: 2 },
      },
    }

    beforeEach(() => {
      vi.useFakeTimers()
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    function renderStruck() {
      return render(
        <ShowMomentsContext value={[struck]}>
          <surveyBoard.SpectatorView content={{ ...doraAtTurnForBlue, strikes: 2 }} />
        </ShowMomentsContext>,
      )
    }

    it('lights up the slot of the new strike with a pop', () => {
      renderStruck()

      const slots = screen.getAllByTestId('strike-slot')
      expect(slots[1]).toHaveClass('motion-safe:animate-pop')
      expect(slots[0]).not.toHaveClass('motion-safe:animate-pop')
    })
    it('flashes as many big crosses as there are strikes over the round view, only with animations on', () => {
      renderStruck()

      const flash = screen.getByTestId('strike-flash')
      expect(within(flash).getAllByTestId('cross')).toHaveLength(2)
      expect(flash).toHaveClass('motion-safe:animate-strike-flash', 'motion-reduce:hidden')
    })
    it('takes the flash away after a moment', () => {
      renderStruck()

      act(() => vi.advanceTimersByTime(1_300))

      expect(screen.queryByTestId('strike-flash')).toBeNull()
    })
    it('flashes nothing without a strike', () => {
      render(<surveyBoard.SpectatorView content={doraAtTurnForBlue} />)

      expect(screen.queryByTestId('strike-flash')).toBeNull()
    })
  })
  describe('the pot on the TV', () => {
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'requestAnimationFrame', 'performance'] })
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    const revealedThird: NumberedShowMoment = {
      id: 1,
      moment: {
        type: 'roundEffect',
        roundType: 'surveyBoard',
        effect: { type: 'revealed', position: 3, scored: true },
      },
    }
    const nothingRevealed: SurveyBoardView = {
      ...annaCounters,
      slots: annaCounters.slots.map((slot) => hidden(slot.position)),
      pot: 0,
    }

    it('counts up to the new pot once an answer is revealed', () => {
      const { rerender } = render(
        <ShowMomentsContext value={[]}>
          <surveyBoard.SpectatorView content={nothingRevealed} />
        </ShowMomentsContext>,
      )
      expect(screen.getByTestId('pot-count')).toHaveTextContent(/^0$/)

      rerender(
        <ShowMomentsContext value={[revealedThird]}>
          <surveyBoard.SpectatorView content={annaCounters} />
        </ShowMomentsContext>,
      )
      act(() => vi.advanceTimersByTime(400))

      const counting = Number(screen.getByTestId('pot-count').textContent)
      expect(counting).toBeGreaterThan(0)
      expect(counting).toBeLessThan(17)
      expect(screen.getByText('Topf: 17')).toBeInTheDocument()
      act(() => vi.advanceTimersByTime(600))
      expect(screen.getByTestId('pot-count')).toHaveTextContent(/^17$/)
    })
    it('shows the pot of a view that comes without a reveal without counting', () => {
      render(<surveyBoard.SpectatorView content={annaCounters} />)

      expect(screen.getByTestId('pot-count')).toHaveTextContent(/^17$/)
    })
  })
  it('announces the team that won the pot with a pop', () => {
    const potWon: NumberedShowMoment = {
      id: 1,
      moment: {
        type: 'roundEffect',
        roundType: 'surveyBoard',
        effect: { type: 'potWon', team: 'RED', pot: 96 },
      },
    }

    render(
      <ShowMomentsContext value={[potWon]}>
        <surveyBoard.PhoneView content={doraAtTurnForBlue} allowedActions={[]} act={vi.fn()} />
      </ShowMomentsContext>,
    )

    expect(screen.getByText('Team Rot gewinnt den Topf mit 96 Punkten')).toHaveClass(
      'motion-safe:animate-pop',
    )
  })
  it('announces the team that won the pot on the TV', () => {
    const potWon: NumberedShowMoment = {
      id: 1,
      moment: {
        type: 'roundEffect',
        roundType: 'surveyBoard',
        effect: { type: 'potWon', team: 'RED', pot: 96 },
      },
    }

    render(
      <ShowMomentsContext value={[potWon]}>
        <surveyBoard.SpectatorView content={doraAtTurnForBlue} />
      </ShowMomentsContext>,
    )

    expect(screen.getByText('Team Rot gewinnt den Topf mit 96 Punkten')).toBeInTheDocument()
  })
  it('lets the line with who buzzed first pop up', () => {
    const buzzed: NumberedShowMoment = {
      id: 1,
      moment: {
        type: 'roundEffect',
        roundType: 'surveyBoard',
        effect: { type: 'buzzed', player: 'Cem' },
      },
    }

    render(
      <ShowMomentsContext value={[buzzed]}>
        <surveyBoard.PhoneView
          content={{ ...annaCounters, actor: 'Cem', rankToBeat: null, lastResult: null }}
          allowedActions={[]}
          act={vi.fn()}
        />
      </ShowMomentsContext>,
    )

    expect(screen.getByText('Cem antwortet')).toHaveClass('motion-safe:animate-pop')
  })
  it('shows the stealing team the suggestions with names and a field to suggest at most 140 characters', async () => {
    const act = vi.fn()
    renderPhoneView(blueSteals, ['SUGGEST'], act)

    expect(
      within(screen.getByRole('list', { name: 'Vorschläge' })).getByRole('listitem'),
    ).toHaveTextContent('Dora: Handy')
    const field = screen.getByRole('textbox', { name: 'Vorschlag' })
    expect(field).toHaveAttribute('placeholder', 'Vorschlag eingeben')
    expect(field).toHaveAttribute('maxLength', '140')
    await userEvent.type(field, 'Smartphone')
    await userEvent.click(screen.getByRole('button', { name: 'Vorschlagen' }))
    expect(act).toHaveBeenCalledWith('SUGGEST', { text: 'Smartphone' })
  })
  it('shows the rejection of a suggestion at the suggestion field', () => {
    render(
      <surveyBoard.PhoneView
        content={blueSteals}
        allowedActions={['SUGGEST']}
        act={vi.fn()}
        problem="Der Vorschlag ist zu lang."
      />,
    )

    expect(screen.getByText('Der Vorschlag ist zu lang.')).toBeInTheDocument()
  })
  it('names the stealing team and who submits for it', () => {
    renderPhoneView(blueSteals)

    expect(screen.getByText('Team Blau klaut, Cem reicht ein')).toBeInTheDocument()
    expect(screen.getByText('Klaut: Team Blau')).toBeInTheDocument()
    expect(screen.getByText('Strikes: 3')).toBeInTheDocument()
  })
  it('gives Cem who submits for the stealing team the platform answer field and the suggestion field, Dora only the suggestion field', () => {
    const cem = renderMatchSeenBy('Cem', ['ANSWER', 'SUGGEST'], blueSteals)

    expect(screen.getByRole('textbox', { name: 'Antwort' })).toHaveAttribute(
      'placeholder',
      'Antwort eingeben',
    )
    expect(screen.getByRole('textbox', { name: 'Vorschlag' })).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Vorschläge' })).toHaveTextContent('Dora: Handy')
    cem.unmount()

    renderMatchSeenBy('Dora', ['SUGGEST'], blueSteals)

    expect(screen.queryByRole('textbox', { name: 'Antwort' })).toBeNull()
    expect(screen.getByRole('textbox', { name: 'Vorschlag' })).toBeInTheDocument()
  })
  it('shows the TV question, board, pot, strikes, the stealing team and the round points, but no suggestions and no input', () => {
    render(
      <surveyBoard.SpectatorView content={{ ...blueSteals, roundPoints: { RED: 39, BLUE: 0 } }} />,
    )

    expect(screen.getByRole('heading', { name: annaCounters.question! })).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Brett' })).toBeInTheDocument()
    expect(screen.getByText('Topf: 17')).toBeInTheDocument()
    expect(screen.getByText('Strikes: 3')).toBeInTheDocument()
    expect(screen.getByText('Team Blau klaut!')).toBeInTheDocument()
    expect(screen.getByText('Punkte dieser Runde: Rot 39 · Blau 0')).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Vorschläge' })).toBeNull()
    expect(screen.queryByText(/Handy/)).toBeNull()
    expect(screen.queryByRole('textbox')).toBeNull()
  })
  it('offers “Doch richtig” to the room admin only', () => {
    const anna = renderMatchSeenBy('Anna', ['ACCEPT_ANSWER'], bensStrikeAcceptable)

    expect(screen.getByRole('button', { name: 'Doch richtig' })).toBeInTheDocument()
    anna.unmount()

    renderMatchSeenBy('Ben', [], bensStrikeAcceptable)

    expect(screen.queryByRole('button', { name: 'Doch richtig' })).toBeNull()
  })
  it('lets the room admin choose one of the slots hidden back then for Bens typed answer', async () => {
    const act = vi.fn()
    renderPhoneView(bensStrikeAcceptable, ['ACCEPT_ANSWER'], act)

    await userEvent.click(screen.getByRole('button', { name: 'Doch richtig' }))

    const choice = screen.getByRole('group', { name: 'Doch richtig' })
    expect(choice).toHaveTextContent('Ben: „Morgenkaffee“')
    expect(
      within(choice)
        .getAllByRole('button')
        .map((slot) => slot.textContent),
    ).toEqual(['Platz 1', 'Platz 2', 'Platz 4', 'Platz 5', 'Platz 6'])
    await userEvent.click(within(choice).getByRole('button', { name: 'Platz 4' }))
    expect(act).toHaveBeenCalledWith('ACCEPT_ANSWER', { choice: 4 })
  })
  it('shows the rejection of an acceptance at “Doch richtig”, not at the suggestion field', async () => {
    const content = { ...blueSteals, correction: bensStrikeAcceptable.correction }
    const allowedActions: RoundAction[] = ['SUGGEST', 'ACCEPT_ANSWER']
    const { rerender } = render(
      <surveyBoard.PhoneView content={content} allowedActions={allowedActions} act={vi.fn()} />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Doch richtig' }))
    await userEvent.click(screen.getByRole('button', { name: 'Platz 4' }))

    rerender(
      <surveyBoard.PhoneView
        content={content}
        allowedActions={allowedActions}
        act={vi.fn()}
        problem="Dieser Platz war nicht verdeckt."
      />,
    )

    expect(screen.getAllByText('Dieser Platz war nicht verdeckt.')).toHaveLength(1)
    expect(screen.getByRole('group', { name: 'Doch richtig' })).toHaveTextContent(
      'Dieser Platz war nicht verdeckt.',
    )
  })
  it('tells assistive technology whether the choice of “Doch richtig” is open', async () => {
    renderPhoneView(bensStrikeAcceptable, ['ACCEPT_ANSWER'])
    const button = screen.getByRole('button', { name: 'Doch richtig' })
    expect(button).toHaveAttribute('aria-expanded', 'false')

    await userEvent.click(button)

    expect(button).toHaveAttribute('aria-expanded', 'true')
  })
  it('closes the choice of “Doch richtig” when the button is pressed again', async () => {
    renderPhoneView(bensStrikeAcceptable, ['ACCEPT_ANSWER'])
    const button = screen.getByRole('button', { name: 'Doch richtig' })
    await userEvent.click(button)

    await userEvent.click(button)

    expect(screen.queryByRole('group', { name: 'Doch richtig' })).toBeNull()
    expect(button).toHaveAttribute('aria-expanded', 'false')
  })
  it('closes the choice of “Doch richtig” once another answer is the one to accept', async () => {
    const allowedActions: RoundAction[] = ['ACCEPT_ANSWER']
    const { rerender } = render(
      <surveyBoard.PhoneView
        content={bensStrikeAcceptable}
        allowedActions={allowedActions}
        act={vi.fn()}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Doch richtig' }))

    rerender(
      <surveyBoard.PhoneView
        content={carlasStrikeAcceptable}
        allowedActions={allowedActions}
        act={vi.fn()}
      />,
    )

    expect(screen.queryByRole('group', { name: 'Doch richtig' })).toBeNull()
  })
  it('drops the rejection of an acceptance once another answer is the one to accept', async () => {
    const allowedActions: RoundAction[] = ['ACCEPT_ANSWER']
    const problem = 'Dieser Platz war nicht verdeckt.'
    const { rerender } = render(
      <surveyBoard.PhoneView
        content={bensStrikeAcceptable}
        allowedActions={allowedActions}
        act={vi.fn()}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Doch richtig' }))
    await userEvent.click(screen.getByRole('button', { name: 'Platz 4' }))
    rerender(
      <surveyBoard.PhoneView
        content={bensStrikeAcceptable}
        allowedActions={allowedActions}
        act={vi.fn()}
        problem={problem}
      />,
    )
    expect(screen.getByText(problem)).toBeInTheDocument()

    rerender(
      <surveyBoard.PhoneView
        content={carlasStrikeAcceptable}
        allowedActions={allowedActions}
        act={vi.fn()}
        problem={problem}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Doch richtig' }))

    expect(screen.getByRole('group', { name: 'Doch richtig' })).toHaveTextContent(
      'Carla: „Zeitung“',
    )
    expect(screen.queryByText(problem)).toBeNull()
  })
  it('says that the catalog had no question for a round without questions', () => {
    const { container } = render(
      <surveyBoard.SpectatorView
        content={{
          ...annaCounters,
          phase: 'DONE',
          questionNumber: 0,
          questionCount: 0,
          question: null,
          slots: [],
          front: {},
          actor: null,
          pot: 0,
          lastResult: null,
          rankToBeat: null,
        }}
      />,
    )

    expect(container).toHaveTextContent(/^Der Fragenkatalog hatte keine Frage für diese Runde\.$/)
  })
})
