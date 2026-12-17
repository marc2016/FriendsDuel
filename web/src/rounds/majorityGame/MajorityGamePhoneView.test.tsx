import { render, screen, within } from '@testing-library/react'
import type { MajorityGameView } from '@/generated/messages'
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
  },
}

describe('MajorityGamePhoneView', () => {
  it('shows Anna the question, its number and who has answered while she has not', () => {
    render(
      <MajorityGamePhoneView content={SECOND_QUESTION} allowedActions={['ANSWER']} act={vi.fn()} />,
    )

    expect(
      screen.getByRole('heading', { name: 'Nenne etwas, das man im Kühlschrank fast immer hat.' }),
    ).toBeVisible()
    expect(screen.getByText('Frage 2 von 5')).toBeVisible()
    expect(answeredIn(screen.getByRole('list', { name: 'Geantwortet' }))).toEqual(['Ben', 'Carla'])
  })

  it('shows Anna her answer once she has sent it', () => {
    const annaAnswered = {
      ...SECOND_QUESTION,
      answered: ['Ben', 'Carla', 'Anna'],
      ownAnswer: 'Milch',
    }

    render(<MajorityGamePhoneView content={annaAnswered} allowedActions={[]} act={vi.fn()} />)

    expect(screen.getByText('Deine Antwort: Milch')).toBeVisible()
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

  it('shows the points both teams have so far in this round', () => {
    render(<MajorityGamePhoneView content={SECOND_QUESTION} allowedActions={[]} act={vi.fn()} />)

    expect(screen.getByText('Punkte dieser Runde: Rot 8 · Blau 6')).toBeVisible()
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
})

function answeredIn(list: HTMLElement) {
  return within(list)
    .getAllByRole('listitem')
    .map((item) => item.textContent)
}

function groupsIn(list: HTMLElement) {
  return Array.from(list.children) as HTMLElement[]
}
