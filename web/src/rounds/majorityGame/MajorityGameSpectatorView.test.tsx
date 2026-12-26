import { act, render, screen, within } from '@testing-library/react'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import type { MajorityGameEffectUnion, MajorityGameView } from '@/generated/messages'
import { majorityGame } from './majorityGame'

const FRIDGE_QUESTION: MajorityGameView = {
  questionNumber: 2,
  questionCount: 5,
  question: 'Nenne etwas, das man im Kühlschrank fast immer hat.',
  players: [
    { nickname: 'Anna', team: 'RED' },
    { nickname: 'Ben', team: 'RED' },
    { nickname: 'Emil', team: 'RED' },
    { nickname: 'Carla', team: 'BLUE' },
    { nickname: 'Dirk', team: 'BLUE' },
  ],
  answered: ['Ben', 'Carla'],
  ownAnswer: null,
  roundPoints: { RED: 8, BLUE: 6 },
  suspense: null,
  reveal: null,
}

const FRIDGE_REVEALED: MajorityGameView = {
  ...FRIDGE_QUESTION,
  answered: ['Anna', 'Ben', 'Emil', 'Carla', 'Dirk'],
  roundPoints: { RED: 16, BLUE: 12 },
  reveal: {
    groups: [
      {
        number: 1,
        name: 'Milch',
        members: [
          { nickname: 'Anna', team: 'RED', typed: 'Milch' },
          { nickname: 'Ben', team: 'RED', typed: 'Vollmilch' },
          { nickname: 'Carla', team: 'BLUE', typed: 'MILCH!' },
        ],
        majority: true,
      },
      {
        number: 2,
        name: 'Butter',
        members: [{ nickname: 'Emil', team: 'RED', typed: 'Butter' }],
        majority: false,
      },
      {
        number: 3,
        name: 'Ketchup',
        members: [{ nickname: 'Dirk', team: 'BLUE', typed: 'Ketchup' }],
        majority: false,
      },
    ],
    points: { RED: 8, BLUE: 6 },
    selectedGroup: null,
  },
}

function effect(content: MajorityGameEffectUnion, id = 1): NumberedShowMoment {
  return { id, moment: { type: 'roundEffect', roundType: 'majorityGame', effect: content } }
}

function renderTv(content: MajorityGameView, moments: NumberedShowMoment[] = []) {
  return render(
    <ShowMomentsContext value={moments}>
      <majorityGame.SpectatorView content={content} />
    </ShowMomentsContext>,
  )
}

describe('the majority game on the TV', () => {
  it('shows the question large with its number while the players answer', () => {
    renderTv(FRIDGE_QUESTION)

    expect(
      screen.getByRole('heading', { name: 'Nenne etwas, das man im Kühlschrank fast immer hat.' }),
    ).toBeVisible()
    expect(screen.getByText('Frage 2 von 5')).toBeVisible()
  })

  it('shows every player in the colour of the team with a check mark at those who have answered', () => {
    renderTv(FRIDGE_QUESTION)

    const players = within(screen.getByRole('list', { name: 'Spieler' })).getAllByRole('listitem')
    expect(players.map((player) => player.textContent)).toEqual([
      'Anna',
      'Ben✓ hat geantwortet',
      'Emil',
      'Carla✓ hat geantwortet',
      'Dirk',
    ])
    expect(players.map((player) => player.dataset.team)).toEqual([
      'RED',
      'RED',
      'RED',
      'BLUE',
      'BLUE',
    ])
    expect(players[0]).toHaveClass('text-team-red-soft')
    expect(players[3]).toHaveClass('text-team-blue-soft')
  })

  it('lets a player pop up once the answer arrives, not when the view arrives', () => {
    const { unmount } = renderTv(FRIDGE_QUESTION)
    expect(screen.getByText('Carla')).not.toHaveClass('motion-safe:animate-pop')
    unmount()

    renderTv(FRIDGE_QUESTION, [effect({ type: 'answered', player: 'Carla' })])

    expect(screen.getByText('Carla')).toHaveClass('motion-safe:animate-pop')
    expect(screen.getByText('Ben')).not.toHaveClass('motion-safe:animate-pop')
  })

  it('shows the groups of the reveal by size, first Milch with Anna, Ben and Carla as the majority in the stage light, then Butter with Emil and Ketchup with Dirk', () => {
    renderTv(FRIDGE_REVEALED)

    const groups = groupsIn(screen.getByRole('list', { name: 'Antwortgruppen' }))
    expect(groups.map((group) => within(group).getByRole('heading').textContent)).toEqual([
      'Milch',
      'Butter',
      'Ketchup',
    ])
    expect(groups[0]).toHaveTextContent('3 Spieler')
    expect(groups[0]).toHaveTextContent('Mehrheit')
    expect(groups[0]).toHaveClass('panel-lit')
    expect(nicknamesIn(groups[0])).toEqual(['Anna', 'Ben', 'Carla'])
    expect(groups[1]).toHaveTextContent('1 Spieler')
    expect(groups[1]).not.toHaveTextContent('Mehrheit')
    expect(groups[1]).not.toHaveClass('panel-lit')
    expect(nicknamesIn(groups[1])).toEqual(['Emil'])
    expect(nicknamesIn(groups[2])).toEqual(['Dirk'])
    expect(screen.queryByRole('list', { name: 'Spieler' })).not.toBeInTheDocument()
  })

  it('draws each group as a bar as long as its share of the largest group', () => {
    renderTv(FRIDGE_REVEALED)

    const groups = groupsIn(screen.getByRole('list', { name: 'Antwortgruppen' }))
    expect(groups.map((group) => within(group).getByTestId('bar').style.width)).toEqual([
      '100%',
      '33.3333%',
      '33.3333%',
    ])
  })

  it('stacks a few groups in one column of rows that shrink into the height left over', () => {
    renderTv(FRIDGE_REVEALED)

    const list = screen.getByRole('list', { name: 'Antwortgruppen' })
    expect(list.style.getPropertyValue('--columns')).toBe('1')
    expect(list.style.getPropertyValue('--rows')).toBe('3')
  })

  it('splits twelve single answers into two columns of six, filled from top to bottom', () => {
    renderTv(twelveSingleAnswers())

    const list = screen.getByRole('list', { name: 'Antwortgruppen' })
    expect(list).toHaveClass('grid-flow-col')
    expect(list.style.getPropertyValue('--columns')).toBe('2')
    expect(list.style.getPropertyValue('--rows')).toBe('6')
  })

  it('starts a second column earlier on the broad wall, which is less high', () => {
    renderTv({
      ...FRIDGE_REVEALED,
      reveal: {
        ...FRIDGE_REVEALED.reveal!,
        groups: ['Milch', 'Butter', 'Ketchup', 'Eier'].map((name, index) => ({
          ...FRIDGE_REVEALED.reveal!.groups[1],
          number: index + 1,
          name,
        })),
      },
    })

    const list = screen.getByRole('list', { name: 'Antwortgruppen' })
    expect(list.style.getPropertyValue('--columns')).toBe('1')
    expect(list.style.getPropertyValue('--broad-columns')).toBe('2')
    expect(list.style.getPropertyValue('--broad-rows')).toBe('2')
  })

  it('keeps what does not fit into a shrunken row inside that row', () => {
    renderTv(twelveSingleAnswers())

    for (const group of groupsIn(screen.getByRole('list', { name: 'Antwortgruppen' }))) {
      expect(group).toHaveClass('min-h-0', 'overflow-hidden')
    }
  })

  it('shows the points of the question for both teams, Rot 8 and Blau 6', () => {
    renderTv(FRIDGE_REVEALED)

    expect(screen.getByText('Punkte dieser Frage: Rot 8 · Blau 6')).toBeVisible()
  })

  it('offers neither an input nor merging, even while the room admin has selected a group', () => {
    renderTv({ ...FRIDGE_REVEALED, reveal: { ...FRIDGE_REVEALED.reveal!, selectedGroup: 1 } })

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.queryByText('Tippe die Gruppe an, die dazugehört.')).not.toBeInTheDocument()
  })

  it('lets the majority pop up once the reveal arrives, not when the view arrives', () => {
    const { unmount } = renderTv(FRIDGE_REVEALED)
    expect(groupsIn(screen.getByRole('list', { name: 'Antwortgruppen' }))[0]).not.toHaveClass(
      'motion-safe:animate-pop',
    )
    unmount()

    renderTv(FRIDGE_REVEALED, [
      effect({ type: 'revealed', majority: ['Milch'], points: { RED: 8, BLUE: 6 } }),
    ])

    const groups = groupsIn(screen.getByRole('list', { name: 'Antwortgruppen' }))
    expect(groups[0]).toHaveClass('motion-safe:animate-pop')
    expect(groups[1]).not.toHaveClass('motion-safe:animate-pop')
  })

  it('announces for a moment that Wauwau went into Hund once the groups are merged live', () => {
    vi.useFakeTimers()
    try {
      renderTv(FRIDGE_REVEALED, [effect({ type: 'merged', absorbed: 'Wauwau', into: 'Hund' })])

      expect(screen.getByText('„Wauwau“ gehört zu „Hund“')).toBeVisible()

      act(() => vi.advanceTimersByTime(3000))
      expect(screen.queryByText('„Wauwau“ gehört zu „Hund“')).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })

  it('says so when the catalog had no question for the round', () => {
    renderTv({
      ...FRIDGE_QUESTION,
      questionNumber: 0,
      questionCount: 0,
      question: null,
      answered: [],
    })

    expect(screen.getByText('Der Katalog hatte keine Frage für diese Runde.')).toBeVisible()
    expect(screen.queryByText(/Frage 0/)).not.toBeInTheDocument()
  })
})

function twelveSingleAnswers(): MajorityGameView {
  const players = Array.from({ length: 12 }, (_, index) => ({
    nickname: `Spieler ${index + 1}`,
    team: index % 2 === 0 ? ('RED' as const) : ('BLUE' as const),
  }))
  return {
    ...FRIDGE_QUESTION,
    players,
    answered: players.map(({ nickname }) => nickname),
    reveal: {
      groups: players.map((player, index) => ({
        number: index + 1,
        name: `Antwort ${index + 1}`,
        members: [{ ...player, typed: `Antwort ${index + 1}` }],
        majority: false,
      })),
      points: { RED: 0, BLUE: 0 },
      selectedGroup: null,
    },
  }
}

function groupsIn(list: HTMLElement) {
  return Array.from(list.children) as HTMLElement[]
}

function nicknamesIn(group: HTMLElement) {
  return within(group)
    .getAllByRole('listitem')
    .map((member) => member.textContent)
}
