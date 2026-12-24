import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { WhoAmIView } from '@/generated/messages'
import { whoAmI } from './whoAmI'
import { WhoAmIPhoneView } from './WhoAmIPhoneView'

const ANNA_AT_TURN: WhoAmIView = {
  you: 'Anna',
  players: [
    {
      nickname: 'Anna',
      team: 'RED',
      questionsUsed: 2,
      questionsLeft: 3,
      status: 'OPEN',
      points: null,
      term: null,
    },
    {
      nickname: 'Carla',
      team: 'BLUE',
      questionsUsed: 0,
      questionsLeft: 5,
      status: 'OPEN',
      points: null,
      term: 'Pumuckl',
    },
    {
      nickname: 'Ben',
      team: 'RED',
      questionsUsed: 1,
      questionsLeft: 4,
      status: 'OPEN',
      points: null,
      term: 'Pinguin',
    },
    {
      nickname: 'Dirk',
      team: 'BLUE',
      questionsUsed: 1,
      questionsLeft: 4,
      status: 'OPEN',
      points: null,
      term: 'Toaster',
    },
  ],
  turn: { player: 'Anna', phase: 'ASKING', kind: null, text: null, voted: [] },
  ownVote: null,
  histories: {
    Anna: [
      {
        kind: 'TYPED_QUESTION',
        text: 'Bin ich eine echte Person?',
        answer: 'YES',
        counts: { yes: 3, no: 0, dontKnow: 0 },
        correct: null,
      },
      {
        kind: 'SPOKEN_QUESTION',
        text: null,
        answer: 'NO',
        counts: { yes: 0, no: 2, dontKnow: 1 },
        correct: null,
      },
    ],
    Carla: [],
    Ben: [],
    Dirk: [],
  },
  lastResult: null,
  reveal: null,
}

const BEN_VOTING: WhoAmIView = {
  ...ANNA_AT_TURN,
  you: 'Ben',
  players: [
    {
      nickname: 'Anna',
      team: 'RED',
      questionsUsed: 3,
      questionsLeft: 2,
      status: 'OPEN',
      points: null,
      term: 'Angela Merkel',
    },
    {
      nickname: 'Carla',
      team: 'BLUE',
      questionsUsed: 0,
      questionsLeft: 5,
      status: 'OPEN',
      points: null,
      term: 'Pumuckl',
    },
    {
      nickname: 'Ben',
      team: 'RED',
      questionsUsed: 1,
      questionsLeft: 4,
      status: 'OPEN',
      points: null,
      term: null,
    },
    {
      nickname: 'Dirk',
      team: 'BLUE',
      questionsUsed: 1,
      questionsLeft: 4,
      status: 'OPEN',
      points: null,
      term: 'Toaster',
    },
  ],
  turn: {
    player: 'Anna',
    phase: 'VOTING',
    kind: 'TYPED_QUESTION',
    text: 'Bin ich ein Mensch?',
    voted: [],
  },
}

const ANNA_ASKED: WhoAmIView = {
  ...ANNA_AT_TURN,
  turn: BEN_VOTING.turn,
}

const REVEALED: WhoAmIView = {
  ...ANNA_AT_TURN,
  turn: null,
  reveal: {
    terms: [
      { player: 'Anna', team: 'RED', term: 'Angela Merkel', points: 14 },
      { player: 'Carla', team: 'BLUE', term: 'Pumuckl', points: 20 },
      { player: 'Ben', team: 'RED', term: 'Pinguin', points: 0 },
      { player: 'Dirk', team: 'BLUE', term: 'Toaster', points: 5 },
    ],
    teamPoints: { RED: 7, BLUE: 13 },
  },
}

function textsIn(list: HTMLElement) {
  return within(list)
    .getAllByRole('listitem')
    .map((item) => item.textContent)
}

describe('WhoAmIPhoneView', () => {
  it('shows Anna at her turn her history with answers, the questions left, „Laut gefragt“, „Ich weiß es!“ and the terms of the others', () => {
    render(<WhoAmIPhoneView content={ANNA_AT_TURN} allowedActions={['ANSWER']} act={vi.fn()} />)

    expect(textsIn(screen.getByRole('list', { name: 'Dein Frageverlauf' }))).toEqual([
      'Bin ich eine echte Person? – Ja (3)',
      'gesprochene Frage – Nein (2)',
    ])
    expect(screen.getByText('noch 3 Fragen')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Laut gefragt' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Ich weiß es!' })).toBeVisible()
    const players = textsIn(screen.getByRole('list', { name: 'Spieler' }))
    expect(players).toEqual([
      expect.stringMatching(/^Anna.*\?\?\?/),
      expect.stringMatching(/^Carla.*Pumuckl/),
      expect.stringMatching(/^Ben.*Pinguin/),
      expect.stringMatching(/^Dirk.*Toaster/),
    ])
  })

  it('tells the others with „Laut gefragt“ that Anna has asked her question aloud', async () => {
    const act = vi.fn()
    render(<WhoAmIPhoneView content={ANNA_AT_TURN} allowedActions={['ANSWER']} act={act} />)

    await userEvent.click(screen.getByRole('button', { name: 'Laut gefragt' }))

    expect(act).toHaveBeenCalledExactlyOnceWith('ANSWER', { choice: 1 })
  })

  it('sends a guess typed into the field with „Ich weiß es!“', async () => {
    const act = vi.fn()
    render(<WhoAmIPhoneView content={ANNA_AT_TURN} allowedActions={['ANSWER']} act={act} />)

    await userEvent.type(screen.getByLabelText('Frage oder Tipp'), 'merkel')
    await userEvent.click(screen.getByRole('button', { name: 'Ich weiß es!' }))

    expect(act).toHaveBeenCalledExactlyOnceWith('ANSWER', { choice: 2, text: 'merkel' })
  })

  it('keeps the standing short with more than eight players', () => {
    const [anna] = ANNA_AT_TURN.players
    const extra = Array.from({ length: 9 }, (_, index) => ({ ...anna, nickname: `Gast ${index}` }))
    render(
      <WhoAmIPhoneView
        content={{ ...ANNA_AT_TURN, players: [anna, ...extra] }}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    const rows = within(screen.getByRole('list', { name: 'Spieler' })).getAllByRole('listitem')
    expect(rows).toHaveLength(10)
    const used = `${anna.questionsUsed}/${anna.questionsUsed + anna.questionsLeft}`
    expect(within(rows[0]).getByText(used)).toBeVisible()
  })

  it('sends a typed question with „Fragen“', async () => {
    const act = vi.fn()
    render(<WhoAmIPhoneView content={ANNA_AT_TURN} allowedActions={['ANSWER']} act={act} />)

    await userEvent.type(screen.getByLabelText('Frage oder Tipp'), 'Lebe ich noch?')
    await userEvent.click(screen.getByRole('button', { name: 'Fragen' }))

    expect(act).toHaveBeenCalledExactlyOnceWith('ANSWER', { text: 'Lebe ich noch?' })
  })

  it('offers Anna with all 5 questions used only the last guess in the answer field', () => {
    const allUsed = {
      ...ANNA_AT_TURN,
      players: ANNA_AT_TURN.players.map((player) =>
        player.nickname === 'Anna' ? { ...player, questionsUsed: 5, questionsLeft: 0 } : player,
      ),
    }

    render(<WhoAmIPhoneView content={allUsed} allowedActions={['ANSWER']} act={vi.fn()} />)

    expect(screen.getByText('Letzter Tipp: Schreib deinen Tipp in das Feld.')).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Laut gefragt' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Ich weiß es!' })).not.toBeInTheDocument()
    expect(screen.queryByText(/noch \d+ Fragen/)).not.toBeInTheDocument()
  })

  it('shows Ben during a vote the question, Annas term, her history so far and the buttons „Ja“, „Nein“ and „Weiß nicht“', () => {
    render(<WhoAmIPhoneView content={BEN_VOTING} allowedActions={['SUGGEST']} act={vi.fn()} />)

    const vote = screen.getByRole('region', { name: 'Abstimmung' })
    expect(within(vote).getByText('Bin ich ein Mensch?')).toBeVisible()
    expect(within(vote).getByText('Begriff von Anna: Angela Merkel')).toBeVisible()
    expect(textsIn(screen.getByRole('list', { name: 'Frageverlauf von Anna' }))).toEqual([
      'Bin ich eine echte Person? – Ja (3)',
      'gesprochene Frage – Nein (2)',
    ])
    for (const name of ['Ja', 'Nein', 'Weiß nicht']) {
      expect(within(vote).getByRole('button', { name })).toBeVisible()
    }
  })

  it.each([
    ['Ja', 0],
    ['Nein', 1],
    ['Weiß nicht', 2],
  ])('sends Bens vote „%s“ as choice %i', async (name, choice) => {
    const act = vi.fn()
    render(<WhoAmIPhoneView content={BEN_VOTING} allowedActions={['SUGGEST']} act={act} />)

    await userEvent.click(screen.getByRole('button', { name }))

    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { choice })
  })

  it('offers Anna no buttons to vote on her own question', () => {
    render(<WhoAmIPhoneView content={ANNA_ASKED} allowedActions={[]} act={vi.fn()} />)

    expect(screen.getByText('Bin ich ein Mensch?')).toBeVisible()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('shows Anna during the vote on her question no line for her own hidden term', () => {
    render(<WhoAmIPhoneView content={ANNA_ASKED} allowedActions={[]} act={vi.fn()} />)

    expect(screen.queryByText(/^Begriff von/)).not.toBeInTheDocument()
  })

  it('shows Ben after reloading the same vote, that he has voted and his own vote', () => {
    const benVoted: WhoAmIView = {
      ...BEN_VOTING,
      turn: { ...BEN_VOTING.turn!, voted: ['Ben'] },
      ownVote: 'YES',
    }

    render(<WhoAmIPhoneView content={benVoted} allowedActions={[]} act={vi.fn()} />)

    const vote = screen.getByRole('region', { name: 'Abstimmung' })
    expect(within(vote).getByText('Bin ich ein Mensch?')).toBeVisible()
    expect(whoAmI.taskPanel!.finished!(benVoted)).toEqual({ Ben: true, Carla: false, Dirk: false })
    expect(within(vote).getByText('Deine Stimme: Ja')).toBeVisible()
    expect(within(vote).queryByRole('button')).not.toBeInTheDocument()
  })

  it('shows for every player the term, the questions used or whether the term was guessed with points or the player is out', () => {
    const later: WhoAmIView = {
      ...ANNA_AT_TURN,
      players: [
        ANNA_AT_TURN.players[0],
        { ...ANNA_AT_TURN.players[1], questionsUsed: 0, status: 'GUESSED', points: 20 },
        ANNA_AT_TURN.players[2],
        { ...ANNA_AT_TURN.players[3], questionsUsed: 5, questionsLeft: 0, status: 'OUT' },
      ],
    }

    render(<WhoAmIPhoneView content={later} allowedActions={[]} act={vi.fn()} />)

    expect(textsIn(screen.getByRole('list', { name: 'Spieler' }))).toEqual([
      'Anna???2 von 5 Fragen',
      'CarlaPumucklerraten · 20 Punkte',
      'BenPinguin1 von 5 Fragen',
      'DirkToasterausgeschieden',
    ])
  })

  it('shows Anna who is at turn and the history of that player while Carla thinks about her question', () => {
    const carlaAtTurn: WhoAmIView = {
      ...ANNA_AT_TURN,
      turn: { player: 'Carla', phase: 'ASKING', kind: null, text: null, voted: [] },
      histories: {
        ...ANNA_AT_TURN.histories,
        Carla: [{ kind: 'TIME_UP', text: null, answer: null, counts: null, correct: null }],
      },
    }

    render(<WhoAmIPhoneView content={carlaAtTurn} allowedActions={[]} act={vi.fn()} />)

    expect(screen.getByRole('heading', { name: 'Carla ist am Zug' })).toBeVisible()
    expect(textsIn(screen.getByRole('list', { name: 'Frageverlauf von Carla' }))).toEqual([
      'Zeit abgelaufen',
    ])
  })

  it('shows in the reveal every term with its holder and points and the points of both teams', () => {
    render(<WhoAmIPhoneView content={REVEALED} allowedActions={[]} act={vi.fn()} />)

    expect(textsIn(screen.getByRole('list', { name: 'Auflösung' }))).toEqual([
      'AnnaAngela Merkel14 Punkte',
      'CarlaPumuckl20 Punkte',
      'BenPinguin0 Punkte',
      'DirkToaster5 Punkte',
    ])
    expect(screen.getByText('Punkte der Runde: Rot 7 · Blau 13')).toBeVisible()
  })

  it('shows the rejection of a guess under the field', async () => {
    const { rerender } = render(
      <WhoAmIPhoneView content={ANNA_AT_TURN} allowedActions={['ANSWER']} act={vi.fn()} />,
    )
    await userEvent.type(screen.getByLabelText('Frage oder Tipp'), 'merkel')
    await userEvent.click(screen.getByRole('button', { name: 'Ich weiß es!' }))

    rerender(
      <WhoAmIPhoneView
        content={ANNA_AT_TURN}
        allowedActions={['ANSWER']}
        act={vi.fn()}
        problem="Der Tipp ist zu lang."
      />,
    )

    const guess = screen.getByRole('button', { name: 'Ich weiß es!' }).closest('form')!
    expect(within(guess).getByText('Der Tipp ist zu lang.')).toBeVisible()
  })

  it('shows the rejection of a vote at the buttons to vote', () => {
    render(
      <WhoAmIPhoneView
        content={BEN_VOTING}
        allowedActions={['SUGGEST']}
        act={vi.fn()}
        problem="Das ist gerade nicht erlaubt."
      />,
    )

    const vote = screen.getByRole('region', { name: 'Abstimmung' })
    expect(within(vote).getByText('Das ist gerade nicht erlaubt.')).toBeVisible()
  })

  it('shows a question asked aloud as „Gesprochene Frage“', () => {
    const spoken: WhoAmIView = {
      ...BEN_VOTING,
      turn: { ...BEN_VOTING.turn!, kind: 'SPOKEN_QUESTION', text: null },
    }

    render(<WhoAmIPhoneView content={spoken} allowedActions={['SUGGEST']} act={vi.fn()} />)

    const vote = screen.getByRole('region', { name: 'Abstimmung' })
    expect(within(vote).getByText('Gesprochene Frage')).toBeVisible()
  })

  it('asks the voters about an unrecognised guess „Ist es ‚Mutti‘?“', () => {
    const guess: WhoAmIView = {
      ...BEN_VOTING,
      turn: { ...BEN_VOTING.turn!, kind: 'GUESS', text: 'Mutti' },
    }

    render(<WhoAmIPhoneView content={guess} allowedActions={['SUGGEST']} act={vi.fn()} />)

    const vote = screen.getByRole('region', { name: 'Abstimmung' })
    expect(within(vote).getByText('Ist es ‚Mutti‘?')).toBeVisible()
  })

  it('still shows Carla her own question history once she has guessed her term', () => {
    const carlaGuessed: WhoAmIView = {
      ...ANNA_AT_TURN,
      you: 'Carla',
      players: ANNA_AT_TURN.players.map((player) =>
        player.nickname === 'Carla' ? { ...player, status: 'GUESSED', points: 20 } : player,
      ),
      histories: {
        ...ANNA_AT_TURN.histories,
        Carla: [
          {
            kind: 'GUESS',
            text: 'Pumuckl',
            answer: null,
            counts: null,
            correct: true,
          },
        ],
      },
    }
    render(<WhoAmIPhoneView content={carlaGuessed} allowedActions={[]} act={vi.fn()} />)

    expect(textsIn(screen.getByRole('list', { name: 'Dein Frageverlauf' }))).toEqual([
      'Tipp: Pumuckl – richtig',
    ])
  })
})
