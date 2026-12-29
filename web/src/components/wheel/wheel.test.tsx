import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NextUp } from '@/components/NextUp'
import type { LeadView, MatchView, RoomView, WheelFieldView } from '@/generated/messages'
import { ADMIN_CHOOSES, NOT_RATED, ANY_AVATAR } from '@/test/rooms'
import { EveningLead } from './EveningLead'
import { Wheel } from './Wheel'
import { middleOfField, restingRotation, rotationAt } from './wheelMotion'

const testRound = {
  id: 'testRound',
  name: 'Testrunde',
  defaultSettings: { points: 10 },
  settingsChoices: null,
  offered: true,
  notOfferedReason: null,
  botsCanPlay: false,
  thinkingBotsCanPlay: false,
  description: 'Eine kurze Runde zum Ausprobieren: Wer zuerst buzzert, holt die Punkte.',
  steps: ['Erst dies.', 'Dann das.', 'Am Ende Punkte.'],
  lineup: 'EVERYONE' as const,
  level: 'BEGINNER' as const,
  minutes: 1,
}

const fields: WheelFieldView[] = [
  { position: 1, multiplier: 1, roundType: 'testRound' },
  { position: 2, multiplier: 3, roundType: 'testRound' },
  { position: 3, multiplier: 1, roundType: null },
]

const lead: LeadView = {
  spinsFrom: 10_000,
  landsAt: 15_000,
  startsAt: 18_000,
  spins: true,
  landedPosition: 2,
  multiplier: 3,
  roundType: 'testRound',
}

const match: MatchView = {
  scores: [
    { team: 'RED', name: 'Rot', points: 0 },
    { team: 'BLUE', name: 'Blau', points: 0 },
  ],
  round: {
    number: 1,
    count: 4,
    multiplier: 1,
    roundType: 'testRound',
    timeLimitStart: null,
    deadline: null,
    signalAt: null,
    atTurn: [],
    everyoneAtTurn: false,
    allowedActions: [],
    content: {},
  },
  winner: null,
  upcoming: null,
  accepted: [],
  pause: null,
  roundSkipped: false,
  rounds: [],
  corrections: [],
  wheel: fields,
  lead: null,
}

const room: RoomView = {
  type: 'roomView',
  code: 'K7PQM',
  phase: 'ROUND_BREAK',
  serverTime: 0,
  maxPlayers: 12,
  watched: false,
  directors: [],
  look: 'pixel',
  order: 'WHEEL',
  preview: 'SHOWN',
  advance: 'AUTOMATIC',
  choice: ADMIN_CHOOSES,
  ratings: NOT_RATED,
  rating: null,
  vote: null,
  playlist: [],
  roundTypes: [testRound],
  teams: [
    {
      id: 'RED',
      name: 'Rot',
      players: [
        {
          bot: null,
          nickname: 'Anna',
          admin: true,
          self: true,
          connected: true,
          avatar: ANY_AVATAR,
        },
      ],
    },
    { id: 'BLUE', name: 'Blau', players: [] },
  ],
  match,
}

function inLead(changes: Partial<LeadView> = {}): RoomView {
  return { ...room, phase: 'ROUND', match: { ...match, lead: { ...lead, ...changes } } }
}

describe('wheel motion', () => {
  it('comes to rest with the middle of the landed field under the pointer, after whole turns', () => {
    for (let landed = 0; landed < 5; landed++) {
      const rest = restingRotation(landed, 5)
      expect((rest + middleOfField(landed, 5)) % 360).toBe(0)
      expect(rest).toBeGreaterThan(4 * 360)
    }
  })

  it('starts unturned, slows down and stands still from the landing on', () => {
    const rest = restingRotation(1, 3)
    expect(rotationAt(1, 3, 10_000, 15_000, 10_000)).toBe(0)
    const early = rotationAt(1, 3, 10_000, 15_000, 12_000)
    const late = rotationAt(1, 3, 10_000, 15_000, 14_000)
    expect(early).toBeGreaterThan(rest / 2)
    expect(late - early).toBeLessThan(early)
    expect(rotationAt(1, 3, 10_000, 15_000, 15_000)).toBe(rest)
    expect(rotationAt(1, 3, 10_000, 15_000, 60_000)).toBe(rest)
  })

  it('gives a device that joins in the middle of the spin the same rotation as all others', () => {
    expect(rotationAt(2, 3, 10_000, 15_000, 12_500)).toBe(rotationAt(2, 3, 10_000, 15_000, 12_500))
    expect(rotationAt(2, 3, 10_000, 15_000, 12_500)).toBeGreaterThan(0)
  })

  it('jumps straight to the landed field with reduced motion', () => {
    expect(rotationAt(1, 3, 10_000, 15_000, 12_000, true)).toBe(0)
    expect(rotationAt(1, 3, 10_000, 15_000, 15_000, true)).toBe(restingRotation(1, 3))
  })
})

describe('Wheel', () => {
  it('has one field per game left, open or face down, with its multiplier', () => {
    const { container } = render(<Wheel fields={fields} roundTypes={[testRound]} rotation={0} />)

    expect(screen.getByRole('img', { name: 'Glücksrad mit 3 Feldern' })).toBeInTheDocument()
    const drawn = [...container.querySelectorAll('[data-field]')]
    expect(drawn.map((field) => field.textContent)).toEqual(['Testrunde', 'Testrunde×3', '?'])
  })

  it('marks the field it rests on', () => {
    const { container } = render(
      <Wheel fields={fields} roundTypes={[testRound]} rotation={0} landedPosition={3} />,
    )

    expect(container.querySelector('[data-landed]')).toHaveAttribute('data-field', '3')
  })
})

describe('EveningLead', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: false })
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows nothing while no round is being led in', () => {
    const { container } = render(<EveningLead room={room} serverClockOffset={0} />)

    expect(container).toBeEmptyDOMElement()
  })

  it('spins the wheel on every device from the server time, then reveals the next game', () => {
    vi.setSystemTime(12_000)
    render(<EveningLead room={inLead()} serverClockOffset={0} />)

    const lead = screen.getByTestId('evening-lead')
    expect(lead).toHaveAttribute('data-part', 'spin')
    expect(within(lead).getByRole('status')).toHaveTextContent('Das Rad dreht sich')
    const rotation = Number(
      screen.getByTestId('wheel').querySelector('[data-rotation]')!.getAttribute('data-rotation'),
    )
    expect(rotation).toBe(rotationAt(1, 3, 10_000, 15_000, 12_000))

    act(() => {
      vi.advanceTimersByTime(3_100)
    })

    expect(lead).toHaveAttribute('data-part', 'reveal')
    const reveal = screen.getByRole('region', { name: 'Nächstes Spiel' })
    expect(reveal).toHaveTextContent('Eine kurze Runde zum Ausprobieren')
    expect(reveal).toHaveTextContent('Alle gleichzeitig · ca. 1 Min.')
    expect(reveal).toHaveTextContent('Zählt ×3')
    expect(
      reveal.querySelector('[data-cover="portrait"][data-round-type="testRound"]'),
    ).not.toBeNull()
  })

  it('takes the offset to the server clock into account', () => {
    vi.setSystemTime(2_000)
    render(<EveningLead room={inLead()} serverClockOffset={14_000} />)

    expect(screen.getByTestId('evening-lead')).toHaveAttribute('data-part', 'reveal')
  })

  it('shows the wide cover on the main screen', () => {
    vi.setSystemTime(16_000)
    render(<EveningLead room={inLead()} serverClockOffset={0} large />)

    expect(document.querySelector('[data-cover="wide"]')).not.toBeNull()
  })

  it('reveals only a face-down card while the game stays a surprise', () => {
    vi.setSystemTime(16_000)
    render(<EveningLead room={inLead({ roundType: null })} serverClockOffset={0} />)

    const reveal = screen.getByRole('region', { name: 'Nächstes Spiel' })
    expect(reveal).not.toHaveTextContent('Testrunde')
    expect(reveal.querySelector('[data-cover]')).toBeNull()
  })

  it('goes straight to the reveal when the wheel does not spin', () => {
    vi.setSystemTime(10_500)
    render(<EveningLead room={inLead({ spins: false })} serverClockOffset={0} />)

    expect(screen.getByTestId('evening-lead')).toHaveAttribute('data-part', 'reveal')
  })

  it('lets the room admin skip it', async () => {
    vi.useRealTimers()
    const user = userEvent.setup()
    const onSkip = vi.fn()
    render(<EveningLead room={inLead()} serverClockOffset={0} onSkip={onSkip} />)

    await user.click(screen.getByRole('button', { name: 'Überspringen' }))

    expect(onSkip).toHaveBeenCalledOnce()
  })
})

describe('NextUp', () => {
  it('shows the wheel with every game left when the wheel picks the next one', () => {
    render(<NextUp room={room} />)

    expect(screen.getByText('Das Glücksrad entscheidet')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Glücksrad mit 3 Feldern' })).toBeInTheDocument()
  })

  it('shows a face-down card for a surprise', () => {
    render(
      <NextUp
        room={{
          ...room,
          match: {
            ...match,
            upcoming: {
              number: 2,
              count: 4,
              roundType: null,
              settings: null,
              multiplier: 2,
              hidden: true,
            },
          },
        }}
      />,
    )

    expect(screen.getByText('Überraschung')).toBeInTheDocument()
    expect(screen.getByText('Zählt ×2')).toBeInTheDocument()
    expect(screen.queryByText('Testrunde')).toBeNull()
  })
})
