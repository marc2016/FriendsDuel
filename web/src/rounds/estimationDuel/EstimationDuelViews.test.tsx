import { render, screen, within } from '@testing-library/react'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import type {
  EstimationDuelEffectUnion,
  EstimationDuelView,
  PlayerView,
  TeamView,
} from '@/generated/messages'
import { ANY_AVATAR } from '@/test/rooms'
import { estimationDuel } from './estimationDuel'
import { HAMBURG, HAMBURG_REVEALED } from './fixtures'

function effect(content: EstimationDuelEffectUnion, id = 1): NumberedShowMoment {
  return { id, moment: { type: 'roundEffect', roundType: 'estimationDuel', effect: content } }
}

const player = (nickname: string, self = false): PlayerView => ({
  nickname,
  self,
  admin: false,
  bot: null,
  connected: true,
  avatar: ANY_AVATAR,
})

function teamsSeenBy(self?: string): TeamView[] {
  return [
    {
      id: 'RED',
      name: 'Rot',
      players: ['Anna', 'Ben'].map((nickname) => player(nickname, nickname === self)),
    },
    {
      id: 'BLUE',
      name: 'Blau',
      players: ['Carla', 'Dirk'].map((nickname) => player(nickname, nickname === self)),
    },
  ]
}

function renderPhone(content: EstimationDuelView, self = 'Anna') {
  return render(
    <estimationDuel.PhoneView
      content={content}
      allowedActions={['ANSWER']}
      act={vi.fn()}
      teams={teamsSeenBy(self)}
      timer={<p>Noch 20 s</p>}
      input={<p>Eingabefeld</p>}
    />,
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
  it('shows the question with the time and the input, without a second list of the players', () => {
    renderPhone(HAMBURG)

    expect(screen.getByRole('heading', { name: 'Wie viele Brücken hat Hamburg?' })).toBeVisible()
    expect(screen.getByText('Noch 20 s')).toBeVisible()
    expect(screen.getByText('Eingabefeld')).toBeVisible()
    expect(screen.queryByRole('list', { name: 'Spieler' })).not.toBeInTheDocument()
    expect(screen.queryByText(/Warten auf/)).not.toBeInTheDocument()
  })

  it('shows the own estimate and who is still missing after sending it', () => {
    renderPhone({ ...HAMBURG, ownEstimate: 2400000 })

    expect(screen.getByText(/^Deine Schätzung:/).parentElement).toHaveTextContent(
      'Deine Schätzung: 2.400.000 Brücken',
    )
    expect(screen.getByText('Warten auf Ben und Dirk')).toBeVisible()
  })

  it('counts the missing players once there are many', () => {
    const many = ['Eva', 'Fritz', 'Gina', 'Hans', 'Ida']
    renderPhone({
      ...HAMBURG,
      players: many.map((nickname) => ({ nickname, team: 'RED' })),
      estimated: [],
      ownEstimate: 1,
    })

    expect(screen.getByText('Warten auf 5 Spieler')).toBeVisible()
  })

  it('shows the whole reveal: figures on the number line, ranked list, right number, winners and source', () => {
    renderPhone(HAMBURG_REVEALED)

    const line = within(screen.getByRole('figure', { name: 'Zahlenstrahl' }))
    expect(line.getByText('Richtig:').parentElement).toHaveTextContent('Richtig: 2.500 Brücken')
    const figures = line.getAllByRole('img').map((figure) => figure.getAttribute('aria-label'))
    expect(figures).toEqual(['Dirk', 'Ben', 'Carla', 'Anna'])
    const list = within(screen.getByRole('list', { name: 'Schätzungen' })).getAllByRole('listitem')
    expect(list[0]).toHaveTextContent('1.DirkAm nächsten2.200300 daneben')
    expect(list[3]).toHaveTextContent('4.Anna (du)8001.700 daneben')
    expect(screen.getByText('Dirk war am nächsten dran.')).toBeVisible()
    expect(screen.getByText('10 Punkte für Blau')).toBeVisible()
    expect(screen.getByText('Punkte dieser Runde: Rot 10 · Blau 10')).toBeVisible()
    expect(screen.getByText('Quelle: Freie und Hansestadt Hamburg (2024)')).toBeVisible()
  })

  it('tells the player who was closest', () => {
    renderPhone(HAMBURG_REVEALED, 'Dirk')

    expect(screen.getByText('Du bist am nächsten dran!')).toBeVisible()
  })

  it('gives players who were equally far off the same rank', () => {
    const estimates = HAMBURG_REVEALED.reveal!.estimates.map((estimate) =>
      estimate.nickname === 'Ben' ? { ...estimate, distance: 300, closest: true } : estimate,
    )
    renderPhone({
      ...HAMBURG_REVEALED,
      reveal: { ...HAMBURG_REVEALED.reveal!, estimates, winners: ['RED', 'BLUE'] },
    })

    const list = within(screen.getByRole('list', { name: 'Schätzungen' })).getAllByRole('listitem')
    expect(list.map((entry) => entry.textContent!.slice(0, 2))).toEqual(['1.', '1.', '3.', '4.'])
    expect(screen.getByText('Dirk und Ben waren am nächsten dran.')).toBeVisible()
  })

  it('still shows the right number when nobody estimated', () => {
    renderPhone({
      ...HAMBURG_REVEALED,
      reveal: { ...HAMBURG_REVEALED.reveal!, estimates: [], winners: [], points: {} },
    })

    expect(screen.getByText('Niemand hat geschätzt.')).toBeVisible()
    expect(screen.getByText('Richtig:')).toBeInTheDocument()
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
