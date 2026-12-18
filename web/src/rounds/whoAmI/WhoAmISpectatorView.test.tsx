import { render, screen, within } from '@testing-library/react'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import type { WhoAmIEffectUnion, WhoAmIView } from '@/generated/messages'
import { whoAmI } from './whoAmI'

const ANNA_ASKED: WhoAmIView = {
  you: null,
  players: [
    {
      nickname: 'Anna',
      team: 'RED',
      questionsUsed: 3,
      questionsLeft: 2,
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
      term: null,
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
      term: null,
    },
  ],
  turn: {
    player: 'Anna',
    phase: 'VOTING',
    kind: 'TYPED_QUESTION',
    text: 'Bin ich ein Mensch?',
    voted: ['Carla'],
  },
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

function effect(content: WhoAmIEffectUnion, id = 1): NumberedShowMoment {
  return { id, moment: { type: 'roundEffect', roundType: 'whoAmI', effect: content } }
}

function renderTv(content: WhoAmIView, moments: NumberedShowMoment[] = []) {
  return render(
    <ShowMomentsContext value={moments}>
      <whoAmI.SpectatorView content={content} />
    </ShowMomentsContext>,
  )
}

function textsIn(list: HTMLElement) {
  return within(list)
    .getAllByRole('listitem')
    .map((item) => item.textContent)
}

const CARLA_AFTER_ANNAS_ANSWER: WhoAmIView = {
  ...ANNA_ASKED,
  turn: { player: 'Carla', phase: 'ASKING', kind: null, text: null, voted: [] },
  lastResult: {
    player: 'Anna',
    entry: {
      kind: 'TYPED_QUESTION',
      text: 'Bin ich ein Mensch?',
      answer: 'YES',
      counts: { yes: 3, no: 0, dontKnow: 0 },
      correct: null,
    },
  },
}

const REVEALED: WhoAmIView = {
  ...ANNA_ASKED,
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

describe('Who am I on the TV', () => {
  it('shows that Anna is at turn, her history, the running question, who has voted and the standing of all players, without hidden terms and without controls', () => {
    renderTv(ANNA_ASKED)

    expect(screen.getByRole('heading', { name: 'Anna' })).toBeVisible()
    expect(textsIn(screen.getByRole('list', { name: 'Frageverlauf von Anna' }))).toEqual([
      'Bin ich eine echte Person? – Ja (3)',
      'gesprochene Frage – Nein (2)',
    ])
    expect(screen.getByText('Bin ich ein Mensch?')).toBeVisible()
    expect(textsIn(screen.getByRole('list', { name: 'Abstimmende' }))).toEqual([
      'Carla✓ hat gestimmt',
      'Ben',
      'Dirk',
    ])
    expect(textsIn(screen.getByRole('list', { name: 'Stand' }))).toEqual([
      'Anna3 von 5 Fragen',
      'Carla0 von 5 Fragen',
      'Ben1 von 5 Fragen',
      'Dirk1 von 5 Fragen',
    ])
    expect(screen.queryByText('???')).not.toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('shows the term Carla has guessed with her points in the standing', () => {
    const carlaGuessed: WhoAmIView = {
      ...ANNA_ASKED,
      players: ANNA_ASKED.players.map((player) =>
        player.nickname === 'Carla'
          ? { ...player, status: 'GUESSED', points: 20, term: 'Pumuckl' }
          : player,
      ),
    }

    renderTv(carlaGuessed)

    expect(textsIn(screen.getByRole('list', { name: 'Stand' }))[1]).toBe(
      'CarlaPumucklerraten · 20 Punkte',
    )
  })

  it('shows the result of the last vote as a banner while the next player thinks', () => {
    const carlaAtTurn: WhoAmIView = {
      ...ANNA_ASKED,
      turn: { player: 'Carla', phase: 'ASKING', kind: null, text: null, voted: [] },
      lastResult: {
        player: 'Anna',
        entry: {
          kind: 'TYPED_QUESTION',
          text: 'Bin ich ein Mensch?',
          answer: 'YES',
          counts: { yes: 3, no: 0, dontKnow: 0 },
          correct: null,
        },
      },
    }

    renderTv(carlaAtTurn)

    expect(screen.getByRole('status')).toHaveTextContent('Anna: Bin ich ein Mensch? – Ja (3)')
  })

  it('shows in the reveal every term with its holder and points and the points of both teams', () => {
    renderTv(REVEALED)

    expect(textsIn(screen.getByRole('list', { name: 'Auflösung' }))).toEqual([
      'AnnaAngela Merkel14 Punkte',
      'CarlaPumuckl20 Punkte',
      'BenPinguin0 Punkte',
      'DirkToaster5 Punkte',
    ])
    expect(screen.getByText('Punkte der Runde: Rot 7 · Blau 13')).toBeVisible()
  })

  it('lets a voter pop up once the vote arrives, not when the view arrives', () => {
    const { unmount } = renderTv(ANNA_ASKED)
    expect(
      within(screen.getByRole('list', { name: 'Abstimmende' })).getByText('Carla'),
    ).not.toHaveClass('motion-safe:animate-pop')
    unmount()

    renderTv(ANNA_ASKED, [effect({ type: 'voted', player: 'Carla' })])

    const voters = screen.getByRole('list', { name: 'Abstimmende' })
    expect(within(voters).getByText('Carla')).toHaveClass('motion-safe:animate-pop')
    expect(within(voters).getByText('Ben')).not.toHaveClass('motion-safe:animate-pop')
  })

  it('lets the question pop up once it is asked, not when the view arrives', () => {
    const { unmount } = renderTv(ANNA_ASKED)
    expect(screen.getByText('Bin ich ein Mensch?')).not.toHaveClass('motion-safe:animate-pop')
    unmount()

    renderTv(ANNA_ASKED, [
      effect({
        type: 'asked',
        player: 'Anna',
        kind: 'TYPED_QUESTION',
        text: 'Bin ich ein Mensch?',
      }),
    ])

    expect(screen.getByText('Bin ich ein Mensch?')).toHaveClass('motion-safe:animate-pop')
  })

  it('lets the banner pop up once the answer arrives, not when the view arrives', () => {
    const { unmount } = renderTv(CARLA_AFTER_ANNAS_ANSWER)
    expect(screen.getByRole('status')).not.toHaveClass('motion-safe:animate-pop')
    unmount()

    renderTv(CARLA_AFTER_ANNAS_ANSWER, [
      effect({ type: 'answered', player: 'Anna', answer: 'YES' }),
    ])

    expect(screen.getByRole('status')).toHaveClass('motion-safe:animate-pop')
  })

  it('lets the banner pop up once a guess has missed', () => {
    const missed: WhoAmIView = {
      ...CARLA_AFTER_ANNAS_ANSWER,
      lastResult: {
        player: 'Anna',
        entry: {
          kind: 'GUESS',
          text: 'Olaf Scholz',
          answer: 'NO',
          counts: { yes: 0, no: 3, dontKnow: 0 },
          correct: false,
        },
      },
    }

    renderTv(missed, [effect({ type: 'missed', player: 'Anna', guess: 'Olaf Scholz', out: false })])

    expect(screen.getByRole('status')).toHaveTextContent('Anna: Tipp: Olaf Scholz – falsch')
    expect(screen.getByRole('status')).toHaveClass('motion-safe:animate-pop')
  })

  it('lets a guessed term pop up once it is guessed, not when the view arrives', () => {
    const annaGuessed: WhoAmIView = {
      ...CARLA_AFTER_ANNAS_ANSWER,
      players: ANNA_ASKED.players.map((player) =>
        player.nickname === 'Anna'
          ? { ...player, status: 'GUESSED', points: 14, term: 'Angela Merkel' }
          : player,
      ),
    }
    const { unmount } = renderTv(annaGuessed)
    expect(screen.getByText('Angela Merkel')).not.toHaveClass('motion-safe:animate-pop')
    unmount()

    renderTv(annaGuessed, [
      effect({ type: 'guessed', player: 'Anna', term: 'Angela Merkel', points: 14 }),
    ])

    expect(screen.getByText('Angela Merkel')).toHaveClass('motion-safe:animate-pop')
  })

  it('lets the reveal pop up once it begins, not when the view arrives', () => {
    const { unmount } = renderTv(REVEALED)
    expect(screen.getByRole('list', { name: 'Auflösung' })).not.toHaveClass(
      'motion-safe:animate-pop',
    )
    unmount()

    renderTv(REVEALED, [effect({ type: 'revealed' })])

    expect(screen.getByRole('list', { name: 'Auflösung' })).toHaveClass('motion-safe:animate-pop')
  })
})
