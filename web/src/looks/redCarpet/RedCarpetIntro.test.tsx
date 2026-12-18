import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { randomAvatar } from '@/avatar/randomAvatar'
import type { PauseView, TeamView } from '@/generated/messages'
import { RedCarpetIntro } from './RedCarpetIntro'

const START = 1_000_000

const teams: TeamView[] = [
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
        avatar: randomAvatar(() => 0),
      },
    ],
  },
  {
    id: 'BLUE',
    name: 'Blau',
    players: [
      {
        bot: null,
        nickname: 'Ben',
        admin: false,
        self: false,
        connected: true,
        avatar: randomAvatar(() => 0.5),
      },
    ],
  },
]

const introPause: PauseView = {
  since: START,
  missingTeams: [],
  forMissingTeam: false,
  intro: true,
  introEndsAt: START + 13_500,
  greetingStartsAt: null,
  greetings: [],
}

function at(millis: number) {
  vi.setSystemTime(START + millis)
}

describe('the red carpet intro', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows nothing outside the intro pause', () => {
    render(
      <RedCarpetIntro
        pause={{ ...introPause, intro: false, introEndsAt: null }}
        teams={teams}
        serverClockOffset={0}
      />,
    )

    expect(screen.queryByTestId('red-carpet-intro')).not.toBeInTheDocument()
  })

  it('opens with the title of the evening', () => {
    at(1_000)
    render(<RedCarpetIntro pause={introPause} teams={teams} serverClockOffset={0} />)

    expect(screen.getByTestId('red-carpet-intro')).toHaveAttribute('data-part', 'opening')
    expect(screen.getByTestId('intro-title')).toHaveTextContent('DER ABEND BEGINNT')
    expect(screen.getByTestId('building-crest')).toBeInTheDocument()
  })

  it('lets the second player arrive by limousine with a name tag while cameras flash', () => {
    at(3_000 + 4_000 + 2_000)
    render(<RedCarpetIntro pause={introPause} teams={teams} serverClockOffset={0} />)

    expect(screen.getByTestId('arriving-star')).toHaveAttribute('data-nickname', 'Ben')
    expect(screen.getByTestId('name-tag')).toHaveTextContent('BEN')
    expect(screen.getByTestId('lower-third')).toHaveTextContent('TEAM BLAU')
    expect(screen.getByTestId('limousine')).toBeInTheDocument()
    expect(screen.getByTestId('camera-flash')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(
      'Ben aus Team Blau kommt über den roten Teppich.',
    )
  })

  it('follows the clock of the server', () => {
    at(0)
    render(<RedCarpetIntro pause={introPause} teams={teams} serverClockOffset={3_500} />)

    expect(screen.getByTestId('red-carpet-intro')).toHaveAttribute('data-part', 'arrival')
  })

  it('closes with the stage free once everyone is inside', () => {
    at(3_000 + 2 * 4_000 + 500)
    render(<RedCarpetIntro pause={introPause} teams={teams} serverClockOffset={0} />)

    expect(screen.getByTestId('intro-title')).toHaveTextContent('BÜHNE FREI!')
  })

  it('lets the room admin skip it', () => {
    at(500)
    const skip = vi.fn()
    render(<RedCarpetIntro pause={introPause} teams={teams} serverClockOffset={0} onSkip={skip} />)

    fireEvent.click(screen.getByRole('button', { name: 'Intro überspringen' }))

    expect(skip).toHaveBeenCalled()
  })

  it('offers no skipping to the others', () => {
    at(500)
    render(<RedCarpetIntro pause={introPause} teams={teams} serverClockOffset={0} />)

    expect(screen.queryByRole('button', { name: 'Intro überspringen' })).not.toBeInTheDocument()
  })
})
