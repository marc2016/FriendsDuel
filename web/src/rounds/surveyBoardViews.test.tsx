import { render, screen, within } from '@testing-library/react'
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
import { ANY_AVATAR, ignoredInterventions, ignoredSettingsControls, seenBy } from '@/test/rooms'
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
    playlist: [{ roundType: 'surveyBoard', settings: {}, multiplier: 1 }],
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
        atTurn: ['Ben'],
        everyoneAtTurn: false,
        allowedActions,
        content,
      },
      winner: null,
      upcoming: null,
      ready: [],
      pause: null,
      roundSkipped: false,
      rounds: [],
      corrections: [],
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
  it('shows which question of how many and its text on the phone', () => {
    renderPhoneView()

    expect(screen.getByText('Frage 1 von 2')).toBeInTheDocument()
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
  it('shows the strikes and the points of both teams in this round', () => {
    renderPhoneView({ ...doraAtTurnForBlue, roundPoints: { RED: 96, BLUE: 0 } })

    expect(screen.getByText('Strikes: 1')).toBeInTheDocument()
    expect(screen.getByText('Punkte dieser Runde: Rot 96 · Blau 0')).toBeInTheDocument()
  })
  it('names the two front players, who answers and the place to beat in a counter', () => {
    renderPhoneView()

    expect(screen.getByText('Vorne: Anna (Rot) gegen Cem (Blau)')).toBeInTheDocument()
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
    expect(screen.getByText('Kontrolle: Team Blau')).toBeInTheDocument()
    expect(screen.getByText('Dora ist am Zug')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Ben: „Duschen“ – Strike')
  })
  it('shows the TV the strikes and the points of both teams in this round', () => {
    render(
      <surveyBoard.SpectatorView
        content={{ ...doraAtTurnForBlue, roundPoints: { RED: 0, BLUE: 80 } }}
      />,
    )

    expect(screen.getByText('Strikes: 1')).toBeInTheDocument()
    expect(screen.getByText('Punkte dieser Runde: Rot 0 · Blau 80')).toBeInTheDocument()
  })
  it('lets the slot that was just revealed pop up', () => {
    const revealed: NumberedShowMoment = {
      id: 1,
      moment: {
        type: 'roundEffect',
        roundType: 'surveyBoard',
        effect: { type: 'revealed', position: 3 },
      },
    }

    render(
      <ShowMomentsContext value={[revealed]}>
        <surveyBoard.SpectatorView content={annaCounters} />
      </ShowMomentsContext>,
    )

    const slots = within(screen.getByRole('list', { name: 'Brett' })).getAllByRole('listitem')
    expect(slots[2]).toHaveClass('motion-safe:animate-pop')
    expect(slots[0]).not.toHaveClass('motion-safe:animate-pop')
  })
  it('lets the strikes pop up on a strike', () => {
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
        <surveyBoard.SpectatorView content={doraAtTurnForBlue} />
      </ShowMomentsContext>,
    )

    expect(screen.getByText('Strikes: 1')).toHaveClass('motion-safe:animate-pop')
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
    expect(screen.getByText('Klaut: Team Blau')).toBeInTheDocument()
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
