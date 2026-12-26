import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { MajorityGameView } from '@/generated/messages'
import { majorityGame } from './majorityGame'
import { MajorityGamePhoneView } from './MajorityGamePhoneView'

const SECOND_QUESTION: MajorityGameView = {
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
  ...SECOND_QUESTION,
  answered: ['Anna', 'Ben', 'Emil', 'Carla', 'Dirk'],
  ownAnswer: 'Milch',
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

const MILCH_SELECTED: MajorityGameView = {
  ...FRIDGE_REVEALED,
  reveal: { ...FRIDGE_REVEALED.reveal!, selectedGroup: 1 },
}

describe('MajorityGamePhoneView', () => {
  it('shows Anna the question; the platform tells its number and, with the lamps, who has answered', () => {
    render(
      <MajorityGamePhoneView content={SECOND_QUESTION} allowedActions={['ANSWER']} act={vi.fn()} />,
    )

    expect(
      screen.getByRole('heading', { name: 'Nenne etwas, das man im Kühlschrank fast immer hat.' }),
    ).toBeVisible()
    expect(majorityGame.taskPanel!.progress!(SECOND_QUESTION)).toBe('Frage 2 von 5')
    expect(majorityGame.taskPanel!.finished!(SECOND_QUESTION)).toEqual({
      Anna: false,
      Ben: true,
      Emil: false,
      Carla: true,
      Dirk: false,
    })
  })

  it('takes the room of the desks for the groups of the reveal', () => {
    expect(majorityGame.taskPanel!.finished!(FRIDGE_REVEALED)).toBeNull()
  })

  it('shows Anna her answer once she has sent it', () => {
    const annaAnswered = {
      ...SECOND_QUESTION,
      answered: ['Ben', 'Carla', 'Anna'],
      ownAnswer: 'Milch',
    }

    render(<MajorityGamePhoneView content={annaAnswered} allowedActions={[]} act={vi.fn()} />)

    expect(screen.getByText('Milch')).toBeVisible()
  })

  it('shows the groups of the reveal by size with the majority, Annas own group and the points of the question', () => {
    render(<MajorityGamePhoneView content={FRIDGE_REVEALED} allowedActions={[]} act={vi.fn()} />)

    const groups = groupsIn(screen.getByRole('list', { name: 'Antwortgruppen' }))
    expect(groups.map((group) => within(group).getByRole('heading').textContent)).toEqual([
      'Milch',
      'Butter',
      'Ketchup',
    ])
    expect(groups[0]).toHaveTextContent('Mehrheit')
    expect(groups[0]).toHaveTextContent('Deine Gruppe')
    expect(groups[0]).toHaveTextContent('3 Spieler')
    expect(groups[0]).toHaveTextContent('Anna (Rot): Milch')
    expect(groups[0]).toHaveTextContent('Carla (Blau): MILCH!')
    expect(groups[1]).not.toHaveTextContent('Mehrheit')
    expect(groups[1]).not.toHaveTextContent('Deine Gruppe')
    expect(screen.getByText('Punkte dieser Frage: Rot 8 · Blau 6')).toBeVisible()
  })

  it('leaves the points of the round out until the reveal', () => {
    render(<MajorityGamePhoneView content={SECOND_QUESTION} allowedActions={[]} act={vi.fn()} />)

    expect(screen.queryByText(/^Punkte dieser Runde/)).toBeNull()
  })

  it('says so when the catalog had no question for the round', () => {
    const withoutQuestions = {
      ...SECOND_QUESTION,
      questionNumber: 0,
      questionCount: 0,
      question: null,
      answered: [],
    }

    render(<MajorityGamePhoneView content={withoutQuestions} allowedActions={[]} act={vi.fn()} />)

    expect(screen.getByText('Der Katalog hatte keine Frage für diese Runde.')).toBeVisible()
    expect(screen.queryByText(/Frage 0/)).not.toBeInTheDocument()
  })

  it('lets the room admin tap a group to merge', async () => {
    const act = vi.fn()
    render(
      <MajorityGamePhoneView
        content={FRIDGE_REVEALED}
        allowedActions={['ACCEPT_ANSWER']}
        act={act}
      />,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Butter' }))

    expect(act).toHaveBeenCalledWith('ACCEPT_ANSWER', { choice: 2 })
  })

  it('offers no merging to players without ACCEPT_ANSWER', () => {
    render(<MajorityGamePhoneView content={FRIDGE_REVEALED} allowedActions={[]} act={vi.fn()} />)

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('marks the group the room admin has selected', () => {
    render(
      <MajorityGamePhoneView
        content={MILCH_SELECTED}
        allowedActions={['ACCEPT_ANSWER']}
        act={vi.fn()}
      />,
    )

    expect(screen.getByRole('button', { name: 'Milch' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Butter' })).toHaveAttribute('aria-pressed', 'false')
    const groups = groupsIn(screen.getByRole('list', { name: 'Antwortgruppen' }))
    expect(groups[0]).toHaveTextContent('Ausgewählt')
    expect(groups[1]).not.toHaveTextContent('Ausgewählt')
  })

  it('tells the room admin to tap the group that belongs to the selected one', () => {
    render(
      <MajorityGamePhoneView
        content={MILCH_SELECTED}
        allowedActions={['ACCEPT_ANSWER']}
        act={vi.fn()}
      />,
    )

    expect(screen.getByText('Tippe die Gruppe an, die dazugehört.')).toBeVisible()
  })

  it('gives no hint while no group is selected', () => {
    render(
      <MajorityGamePhoneView
        content={FRIDGE_REVEALED}
        allowedActions={['ACCEPT_ANSWER']}
        act={vi.fn()}
      />,
    )

    expect(screen.queryByText('Tippe die Gruppe an, die dazugehört.')).not.toBeInTheDocument()
  })

  it('shows the room admin why his tap was rejected', () => {
    render(
      <MajorityGamePhoneView
        content={MILCH_SELECTED}
        allowedActions={['ACCEPT_ANSWER']}
        act={vi.fn()}
        problem="Diese Gruppe gibt es nicht."
      />,
    )

    expect(screen.getByText('Diese Gruppe gibt es nicht.')).toBeVisible()
  })
})

function groupsIn(list: HTMLElement) {
  return Array.from(list.children) as HTMLElement[]
}
