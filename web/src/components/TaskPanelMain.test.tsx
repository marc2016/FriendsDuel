import { act, fireEvent, render, screen, within } from '@testing-library/react'
import type { ComponentProps } from 'react'
import type {
  ColourSequenceView,
  EstimationDuelView,
  PlayerView,
  RoomView,
} from '@/generated/messages'
import { MatchPage } from '@/pages/MatchPage'
import { HAMBURG, HAMBURG_REVEALED } from '@/rounds/estimationDuel/fixtures'
import { snakesView } from '@/rounds/pixelSnakes/fixtures'
import {
  ADMIN_CHOOSES,
  NOT_RATED,
  ANY_AVATAR,
  ignoredInterventions,
  ignoredSettingsControls,
} from '@/test/rooms'
import { showHereToo } from '@/lib/television'
import { onLargeScreen } from '@/test/largeScreen'

const player = (nickname: string): PlayerView => ({
  nickname,
  admin: nickname === 'Dirk',
  self: nickname === 'Anna',
  bot: null,
  connected: true,
  avatar: ANY_AVATAR,
})

function roomWith(content: EstimationDuelView): RoomView {
  return {
    type: 'roomView',
    code: 'K7PQM',
    phase: 'ROUND',
    serverTime: 1_000_000,
    maxPlayers: 12,
    watched: false,
    directors: [],
    look: 'pixel',
    order: 'FIXED',
    preview: 'SHOWN',
    advance: 'AUTOMATIC',
    choice: ADMIN_CHOOSES,
    ratings: NOT_RATED,
    rating: null,
    vote: null,
    playlist: [],
    roundTypes: [],
    teams: [
      { id: 'RED', name: 'Rot', players: ['Anna', 'Ben'].map(player) },
      { id: 'BLUE', name: 'Blau', players: ['Carla', 'Dirk'].map(player) },
    ],
    match: {
      scores: [
        { team: 'RED', name: 'Rot', points: 10 },
        { team: 'BLUE', name: 'Blau', points: 0 },
      ],
      round: {
        number: 1,
        count: 3,
        multiplier: 2,
        roundType: 'estimationDuel',
        timeLimitStart: 995_000,
        deadline: 1_015_000,
        signalAt: null,
        atTurn: ['Anna', 'Ben', 'Dirk'],
        everyoneAtTurn: false,
        allowedActions: content.reveal ? [] : ['ANSWER'],
        content,
      },
      winner: null,
      upcoming: null,
      accepted: [],
      pause: null,
      roundSkipped: false,
      rounds: [],
      corrections: [],
      wheel: [],
      lead: null,
    },
  }
}

function renderMatch(
  content: EstimationDuelView,
  props: Partial<ComponentProps<typeof MatchPage>> = {},
) {
  return render(
    <MatchPage
      room={roomWith(content)}
      serverClockOffset={0}
      onBuzz={vi.fn()}
      onAct={vi.fn()}
      interventions={ignoredInterventions()}
      settingsControls={ignoredSettingsControls()}
      accountField={<button type="button">Konto</button>}
      {...props}
    />,
  )
}

describe('the game page of a round with a task panel', () => {
  it('puts the question on the wall, the time below it and a field with its unit on the page', () => {
    renderMatch(HAMBURG)

    const panel = within(screen.getByRole('region', { name: 'Runde' }))
    expect(panel.getByRole('heading', { name: 'Wie viele Brücken hat Hamburg?' })).toBeVisible()
    expect(screen.getByRole('timer', { name: 'Restzeit' })).toBeVisible()
    const input = within(screen.getByRole('region', { name: 'Eingabe' }))
    expect(input.getByPlaceholderText('Deine Schätzung')).toBeVisible()
    expect(input.getByText('Brücken')).toBeVisible()
  })

  it('names round and question on top and leaves out the turn, with the account in the menu', () => {
    renderMatch(HAMBURG)

    expect(screen.getByText(/^Runde 1 von 3/)).toBeInTheDocument()
    expect(screen.getByText('Frage 2 von 5')).toBeVisible()
    expect(screen.getByText('Zählt ×2')).toBeVisible()
    expect(screen.queryByText(/^Am Zug/)).toBeNull()
    expect(screen.queryByRole('button', { name: 'Konto' })).toBeNull()
  })

  it('offers the account on a phone in the menu, to players and to the room admin', () => {
    const { unmount } = renderMatch(HAMBURG)
    fireEvent.click(screen.getByRole('button', { name: 'Menü' }))
    expect(screen.getByRole('button', { name: 'Konto' })).toBeVisible()
    unmount()

    const room = roomWith(HAMBURG)
    renderMatch(HAMBURG, {
      room: {
        ...room,
        teams: room.teams.map((team) => ({
          ...team,
          players: team.players.map((one) => ({ ...one, admin: one.self })),
        })),
      },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Admin-Menü' }))
    expect(screen.getByRole('button', { name: 'Konto' })).toBeVisible()
  })

  it('shows on a phone the own team and how far the other one is', () => {
    renderMatch(HAMBURG)

    const own = within(screen.getByRole('region', { name: 'Team Rot' }))
    expect(own.getAllByTestId('done-lamp').map((lamp) => lamp.dataset.done)).toEqual([
      'true',
      'false',
    ])
    expect(screen.getByRole('group', { name: 'Rot 10' })).toBeVisible()
    expect(screen.queryByRole('region', { name: 'Team Blau' })).toBeNull()
    expect(screen.getByText('1 von 2 fertig')).toBeVisible()
  })

  it('offers the account on a large screen on the wall', () => {
    onLargeScreen()
    renderMatch(HAMBURG, { smallAccountField: <button type="button">Kleines Konto</button> })

    expect(
      within(screen.getByTestId('studio-wall')).getByRole('button', { name: 'Kleines Konto' }),
    ).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Konto' })).toBeNull()
    vi.unstubAllGlobals()
  })

  it('shows both teams on a large screen, and the field in the bar at the bottom', () => {
    onLargeScreen()
    renderMatch(HAMBURG)
    vi.unstubAllGlobals()

    expect(screen.getByRole('region', { name: 'Team Rot' })).toBeVisible()
    expect(screen.getByRole('region', { name: 'Team Blau' })).toBeVisible()
    const bar = within(screen.getByTestId('footer-bar'))
    expect(bar.getByRole('region', { name: 'Eingabe' })).toBeVisible()
    expect(screen.queryByText('1 von 2 fertig')).toBeNull()
  })

  it('leaves the figures to the number line in the reveal', () => {
    renderMatch(HAMBURG_REVEALED)

    expect(screen.queryByRole('region', { name: 'Team Rot' })).toBeNull()
    const line = within(screen.getByRole('figure', { name: 'Zahlenstrahl' }))
    expect(line.getAllByRole('img')).toHaveLength(4)
  })

  it('shows a rejected estimate at the field', () => {
    renderMatch(HAMBURG, { problem: 'Die Zahl ist zu groß.' })

    const input = within(screen.getByRole('region', { name: 'Eingabe' }))
    expect(input.getByText('Die Zahl ist zu groß.')).toBeVisible()
  })

  describe('around a playing field', () => {
    function snakesRoom() {
      const room = roomWith(HAMBURG)
      const round = room.match!.round!
      return {
        ...room,
        match: {
          ...room.match!,
          round: {
            ...round,
            roundType: 'pixelSnakes',
            everyoneAtTurn: true,
            allowedActions: ['SUGGEST' as const],
            content: snakesView({ me: 'Anna' }),
          },
        },
      }
    }

    it('shows both teams with their points on a large screen and the controls in the bar', () => {
      onLargeScreen()
      renderMatch(HAMBURG, { room: snakesRoom() })
      vi.unstubAllGlobals()

      expect(screen.getByRole('region', { name: 'Team Rot' })).toBeVisible()
      expect(screen.getByRole('region', { name: 'Team Blau' })).toBeVisible()
      expect(screen.getByRole('group', { name: 'Rot 10' })).toBeVisible()
      const wall = within(screen.getByRole('region', { name: 'Runde' }))
      expect(wall.getByTestId('snake-arena')).toBeVisible()
      expect(wall.queryByTestId('stick')).toBeNull()
      const bar = within(screen.getByTestId('footer-bar'))
      expect(bar.getByTestId('stick')).toBeVisible()
    })

    it('shows on a phone the points and the controls below the wall, without figures', () => {
      renderMatch(HAMBURG, { room: snakesRoom() })

      expect(screen.getByRole('group', { name: 'Blau 0' })).toBeVisible()
      expect(screen.queryByRole('region', { name: 'Team Rot' })).toBeNull()
      const controls = within(screen.getByRole('region', { name: 'Steuerung' }))
      expect(controls.getByTestId('stick')).toBeVisible()
    })
  })

  describe('with notes above the heads', () => {
    const coloursRoom = (): RoomView => {
      const room = roomWith(HAMBURG)
      const players = [
        { nickname: 'Anna', team: 'RED' as const, taps: 2, done: false, outAt: null },
        { nickname: 'Ben', team: 'RED' as const, taps: 1, done: false, outAt: 3 },
      ].map((each) => ({ ...each, removed: false }))
      const content: ColourSequenceView = {
        phase: 'repeating',
        length: 4,
        step: 4,
        lit: null,
        showOnPhones: true,
        players,
        myTaps: [],
        me: 'Anna',
        winners: [],
      }
      const round = {
        ...room.match!.round!,
        roundType: 'colourSequence',
        atTurn: ['Anna'],
        content,
      }
      return { ...room, match: { ...room.match!, round } }
    }

    it('shows them on a large screen, greys out who is out and keeps the turn for screen readers', () => {
      onLargeScreen()
      renderMatch(HAMBURG, { room: coloursRoom() })
      vi.unstubAllGlobals()

      expect(screen.getAllByTestId('figure-note').map((note) => note.textContent)).toEqual([
        '2',
        'Raus bei 3',
      ])
      const red = within(screen.getByRole('region', { name: 'Team Rot' }))
      expect(red.getByRole('img', { name: 'Ben' }).closest('.podium-figure')).toHaveClass(
        'grayscale',
      )
      expect(red.getByText('Anna')).toHaveAttribute('data-spotlit', 'true')
      expect(screen.getByText('Am Zug: Anna')).toHaveClass('sr-only')
    })

    it('names on a phone who is at turn, but not that everybody is', () => {
      const room = coloursRoom()
      const { rerender } = renderMatch(HAMBURG, { room })
      expect(screen.getByText('Am Zug: Anna')).not.toHaveClass('sr-only')
      rerender(<div />)

      const round = { ...room.match!.round!, everyoneAtTurn: true }
      renderMatch(HAMBURG, { room: { ...room, match: { ...room.match!, round } } })
      expect(screen.queryByText(/^Am Zug/)).toBeNull()
    })
  })
})

describe('The game page of a player while a television shows the room', () => {
  afterEach(() => {
    act(() => showHereToo(false))
    vi.unstubAllGlobals()
  })

  const watchedRoom = (content: EstimationDuelView) => ({ ...roomWith(content), watched: true })

  it('leaves the question to the television and keeps the field and the own answer on a phone', () => {
    renderMatch(HAMBURG, { room: watchedRoom({ ...HAMBURG, ownEstimate: 42 }) })

    expect(screen.queryByText(HAMBURG.question!)).toBeNull()
    expect(screen.getByText('Schau auf den Fernseher!')).toBeVisible()
    expect(screen.getByText(/^42/)).toBeVisible()
    expect(screen.getByRole('textbox')).toBeVisible()
  })

  it('shows the question on the phone as well once the player asks for it', () => {
    renderMatch(HAMBURG, { room: watchedRoom(HAMBURG) })

    fireEvent.click(screen.getByRole('button', { name: 'Auch hier zeigen' }))

    expect(screen.getByText(HAMBURG.question!)).toBeVisible()
    expect(screen.getByRole('button', { name: 'Nur am Fernseher zeigen' })).toBeVisible()
  })

  it('shows the answer on the phone', () => {
    renderMatch(HAMBURG_REVEALED, { room: watchedRoom(HAMBURG_REVEALED) })

    expect(screen.getByText(HAMBURG_REVEALED.question!)).toBeVisible()
    expect(screen.queryByText('Schau auf den Fernseher!')).toBeNull()
  })

  it('always shows the question on a large screen', () => {
    onLargeScreen()
    renderMatch(HAMBURG, { room: watchedRoom(HAMBURG) })

    expect(screen.getByText(HAMBURG.question!)).toBeVisible()
    expect(screen.queryByText('Schau auf den Fernseher!')).toBeNull()
  })
})
