import { render, screen, within } from '@testing-library/react'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import type { EstimationDuelEffectUnion, EstimationDuelView } from '@/generated/messages'
import { estimationDuel } from './estimationDuel'
import { HAMBURG, HAMBURG_REVEALED } from './fixtures'

function effect(content: EstimationDuelEffectUnion, id = 1): NumberedShowMoment {
  return { id, moment: { type: 'roundEffect', roundType: 'estimationDuel', effect: content } }
}

function renderPhone(content: EstimationDuelView) {
  return render(
    <estimationDuel.PhoneView content={content} allowedActions={['ANSWER']} act={vi.fn()} />,
  )
}

function renderTv(content: EstimationDuelView, moments: NumberedShowMoment[] = []) {
  return render(
    <ShowMomentsContext value={moments}>
      <estimationDuel.SpectatorView content={content} />
    </ShowMomentsContext>,
  )
}

describe('the estimation duel on the phone', () => {
  it('shows the question, its number, the unit and who has estimated', () => {
    renderPhone(HAMBURG)

    expect(screen.getByRole('heading', { name: 'Wie viele Brücken hat Hamburg?' })).toBeVisible()
    expect(screen.getByText('Frage 2 von 5 · Einheit: Brücken')).toBeVisible()
    const players = within(screen.getByRole('list', { name: 'Spieler' })).getAllByRole('listitem')
    expect(players.map((player) => player.textContent)).toEqual([
      'Anna✓ hat geschätzt',
      'Ben',
      'Carla✓ hat geschätzt',
      'Dirk',
    ])
    expect(screen.getByText('Punkte dieser Runde: Rot 10 · Blau 0')).toBeVisible()
  })

  it('shows the own estimate after sending it', () => {
    renderPhone({ ...HAMBURG, ownEstimate: 2400000 })

    expect(screen.getByText('Deine Schätzung: 2.400.000 Brücken')).toBeVisible()
  })

  it('shows the whole reveal: number line, list with percent, right number, winners and source', () => {
    renderPhone(HAMBURG_REVEALED)

    expect(screen.getByRole('figure', { name: 'Zahlenstrahl' })).toBeInTheDocument()
    const list = within(screen.getByRole('list', { name: 'Schätzungen' })).getAllByRole('listitem')
    expect(list[0]).toHaveTextContent('Dirk')
    expect(list[0]).toHaveTextContent('12 % daneben')
    expect(list[0]).toHaveTextContent('Am nächsten')
    expect(list[3]).toHaveTextContent('Anna')
    expect(list[3]).toHaveTextContent('68 % daneben')
    expect(screen.getByText(/^Richtig:/)).toHaveTextContent('Richtig: 2.500 Brücken')
    expect(screen.getByText(/Am nächsten: Team Blau/)).toBeVisible()
    expect(screen.getByText('Quelle: Freie und Hansestadt Hamburg (2024)')).toBeVisible()
  })

  it('shows the distance as a number when the right number is 0', () => {
    renderPhone({
      ...HAMBURG_REVEALED,
      reveal: {
        ...HAMBURG_REVEALED.reveal!,
        answer: 0,
        estimates: [
          {
            nickname: 'Ben',
            team: 'RED',
            value: 3,
            distance: 3,
            percent: null,
            closest: true,
            bullseye: false,
          },
        ],
      },
    })

    expect(screen.getByText('3 daneben')).toBeVisible()
  })

  it('names a bullseye', () => {
    renderPhone({
      ...HAMBURG_REVEALED,
      reveal: {
        ...HAMBURG_REVEALED.reveal!,
        estimates: [
          {
            nickname: 'Carla',
            team: 'BLUE',
            value: 2500,
            distance: 0,
            percent: 0,
            closest: true,
            bullseye: true,
          },
        ],
      },
    })

    expect(screen.getByText('Volltreffer')).toBeVisible()
  })

  it('says so when the catalog had no question', () => {
    renderPhone({ ...HAMBURG, questionCount: 0, questionNumber: 0, question: null, unit: null })

    expect(screen.getByText('Der Katalog hatte keine Frage für diese Runde.')).toBeVisible()
  })
})

describe('the estimation duel on the TV', () => {
  it('shows the question large and every player with a check mark at those who estimated, without input', () => {
    renderTv(HAMBURG)

    expect(screen.getByRole('heading', { name: 'Wie viele Brücken hat Hamburg?' })).toBeVisible()
    const players = within(screen.getByRole('list', { name: 'Spieler' })).getAllByRole('listitem')
    expect(players.map((player) => player.dataset.team)).toEqual(['RED', 'RED', 'BLUE', 'BLUE'])
    expect(players[2]).toHaveTextContent('hat geschätzt')
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.queryByRole('figure')).not.toBeInTheDocument()
  })

  it('lets a player pop up once the estimate arrives', () => {
    renderTv(HAMBURG, [effect({ type: 'estimated', player: 'Carla' })])

    expect(screen.getByText('Carla').closest('li')).toHaveClass('motion-safe:animate-pop')
    expect(screen.getByText('Anna').closest('li')).not.toHaveClass('motion-safe:animate-pop')
  })

  it('shows the number line with the right number, the winners and the source in the reveal', () => {
    renderTv(HAMBURG_REVEALED)

    expect(screen.getByRole('figure', { name: 'Zahlenstrahl' })).toBeInTheDocument()
    expect(screen.getByTestId('answer-mark')).toHaveTextContent('2.500 Brücken')
    expect(screen.getByText(/Punkte für Team Blau/)).toBeVisible()
    expect(screen.getByText('Quelle: Freie und Hansestadt Hamburg (2024)')).toBeVisible()
    expect(screen.queryByRole('list', { name: 'Spieler' })).not.toBeInTheDocument()
  })

  it('lets the estimates drop once the reveal effect arrives', () => {
    renderTv(HAMBURG_REVEALED, [
      effect({ type: 'revealed', winners: ['BLUE'], bullseyes: [], points: { RED: 0, BLUE: 10 } }),
    ])

    expect(screen.getByTestId('answer-mark')).toHaveClass('motion-safe:animate-pop')
  })

  it('says so on the TV when the catalog had no question', () => {
    renderTv({ ...HAMBURG, questionCount: 0, questionNumber: 0, question: null, unit: null })

    expect(screen.getByText('Der Katalog hatte keine Frage für diese Runde.')).toBeVisible()
    expect(screen.queryByRole('list', { name: 'Spieler' })).not.toBeInTheDocument()
  })

  it('leaves out the unit when the question has none', () => {
    renderTv({ ...HAMBURG, unit: null })

    expect(screen.getByText('Frage 2 von 5')).toBeVisible()
    expect(screen.queryByText(/Einheit/)).not.toBeInTheDocument()
  })

  it('names both teams when they share the points and says so when nobody estimated', () => {
    const reveal = HAMBURG_REVEALED.reveal!
    const { unmount } = renderTv({
      ...HAMBURG_REVEALED,
      reveal: { ...reveal, winners: ['RED', 'BLUE'] },
    })
    expect(screen.getByText(/Punkte für Team Rot und Team Blau/)).toBeVisible()
    unmount()

    renderTv({ ...HAMBURG_REVEALED, reveal: { ...reveal, estimates: [], winners: [] } })
    expect(screen.getByText(/Niemand hat geschätzt\./)).toBeVisible()
  })
})
