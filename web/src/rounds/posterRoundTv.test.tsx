import { act, render, screen, within } from '@testing-library/react'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import type { PosterRoundEffectUnion, PosterRoundView } from '@/generated/messages'
import { posterRound } from './posterRound'

const REVEALING: PosterRoundView = {
  phase: 'revealing',
  posterNumber: 3,
  posterCount: 5,
  imageUrl: '/poster-images/stage-4',
  stage: 4,
  revealMode: 'PIXELS',
  fromTmdb: true,
  pointsNow: 34,
  answering: null,
  answeringTeam: null,
  lockedOut: [],
  wrongTitles: [],
  options: null,
  solution: null,
  scores: {},
}

const SOLVED: PosterRoundView = {
  ...REVEALING,
  phase: 'resolved',
  imageUrl: '/poster-images/sharp',
  stage: 10,
  pointsNow: 0,
  solution: {
    title: 'Der Pate',
    originalTitle: 'The Godfather',
    solvedBy: 'Ben',
    team: 'BLUE',
    points: 34,
  },
  scores: { BLUE: 34 },
}

const UNSOLVED: PosterRoundView = {
  ...SOLVED,
  solution: { ...SOLVED.solution!, solvedBy: null, team: null, points: 0 },
  scores: {},
}

const HELP = ['Der Pate', 'Alien', 'Titanic', 'Vertigo']

function effect(content: PosterRoundEffectUnion, id = 1): NumberedShowMoment {
  return { id, moment: { type: 'roundEffect', roundType: 'posterRound', effect: content } }
}

function view(changed: Partial<PosterRoundView>): PosterRoundView {
  return { ...REVEALING, ...changed }
}

function renderTv(content: PosterRoundView, moments: NumberedShowMoment[] = []) {
  return render(
    <ShowMomentsContext value={moments}>
      <posterRound.SpectatorView content={content} />
    </ShowMomentsContext>,
  )
}

describe('the poster round on the TV', () => {
  describe('the phase badge', () => {
    it.each([
      [view({}), 'Buzzer frei!', undefined],
      [
        view({ phase: 'answering', answering: 'Anna', answeringTeam: 'RED' }),
        'Anna antwortet',
        'RED',
      ],
      [
        view({ phase: 'answering', answering: 'Ben', answeringTeam: 'BLUE' }),
        'Ben antwortet',
        'BLUE',
      ],
      [SOLVED, 'Gelöst!', undefined],
      [UNSOLVED, 'Nicht erkannt', undefined],
    ] as const)('names the phase %#', (content, badge, team) => {
      renderTv(content)

      const shown = screen.getByText(badge)
      if (team) {
        expect(shown).toHaveAttribute('data-team', team)
      } else {
        expect(shown).not.toHaveAttribute('data-team')
      }
    })

    it('shows no badge while no poster can be shown', () => {
      renderTv(view({ phase: 'unavailable' }))

      expect(screen.queryByText(/Buzzer frei|antwortet|Gelöst|Nicht erkannt/)).toBeNull()
    })

    it('lets the badge of the answerer pop up once the buzz arrives, not when the view arrives', () => {
      const answering = view({ phase: 'answering', answering: 'Anna', answeringTeam: 'RED' })
      const { unmount } = renderTv(answering)
      expect(screen.getByText('Anna antwortet')).not.toHaveClass('motion-safe:animate-pop')
      unmount()

      renderTv(answering, [effect({ type: 'buzzed', player: 'Anna' })])

      expect(screen.getByText('Anna antwortet')).toHaveClass('motion-safe:animate-pop')
    })
  })

  it('names the poster small in the top row and the points of this round discreetly', () => {
    renderTv(view({ scores: { RED: 12 } }))

    expect(screen.getByText('Plakat 3 von 5')).toBeVisible()
    expect(screen.getByText('Rot 12 · Blau 0')).toBeVisible()
  })

  describe('the points still available', () => {
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'requestAnimationFrame', 'performance'] })
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    it('shows the points of a view that comes without a drop as they are', () => {
      renderTv(REVEALING)

      expect(screen.getByTestId('points-count')).toHaveTextContent(/^34$/)
      expect(screen.getByText('34 Punkte')).toBeInTheDocument()
      expect(screen.getByTestId('points-count')).not.toHaveClass('motion-safe:animate-pot-bump')
    })

    it('ticks down to the lower points with a bump once the poster gets sharper', () => {
      const { rerender } = renderTv(view({ pointsNow: 38, stage: 3 }))

      rerender(
        <ShowMomentsContext value={[effect({ type: 'pointsDropped', points: 34 })]}>
          <posterRound.SpectatorView content={REVEALING} />
        </ShowMomentsContext>,
      )
      act(() => vi.advanceTimersByTime(400))

      const counting = Number(screen.getByTestId('points-count').textContent)
      expect(counting).toBeLessThan(38)
      expect(counting).toBeGreaterThan(34)
      expect(screen.getByTestId('points-count')).toHaveClass('motion-safe:animate-pot-bump')
      act(() => vi.advanceTimersByTime(600))
      expect(screen.getByTestId('points-count')).toHaveTextContent(/^34$/)
    })

    it('drops to the points with help with a bump once the help appears', () => {
      const { rerender } = renderTv(REVEALING)

      rerender(
        <ShowMomentsContext value={[effect({ type: 'helpShown' })]}>
          <posterRound.SpectatorView content={view({ pointsNow: 5, options: HELP })} />
        </ShowMomentsContext>,
      )
      act(() => vi.advanceTimersByTime(1_000))

      expect(screen.getByTestId('points-count')).toHaveTextContent(/^5$/)
      expect(screen.getByTestId('points-count')).toHaveClass('motion-safe:animate-pot-bump')
    })

    it('makes way for the solution once the poster is resolved', () => {
      renderTv(SOLVED)

      expect(screen.queryByTestId('points-count')).toBeNull()
    })
  })

  describe('the help', () => {
    it('shows the titles as large tiles', () => {
      renderTv(view({ options: HELP, pointsNow: 5 }))

      const tiles = within(screen.getByRole('list', { name: 'Hilfe' })).getAllByRole('listitem')
      expect(tiles.map((tile) => tile.textContent)).toEqual([
        'ADer Pate',
        'BAlien',
        'CTitanic',
        'DVertigo',
      ])
      expect(tiles[0]).not.toHaveClass('motion-safe:animate-flip-in')
    })

    it('flips the tiles open one after another once the help appears', () => {
      renderTv(view({ options: HELP, pointsNow: 5 }), [effect({ type: 'helpShown' })])

      const tiles = within(screen.getByRole('list', { name: 'Hilfe' })).getAllByRole('listitem')
      for (const tile of tiles) {
        expect(tile).toHaveClass('motion-safe:animate-flip-in')
      }
      const delays = tiles.map((tile) => parseInt(tile.style.animationDelay))
      expect(delays).toEqual([...delays].sort((a, b) => a - b))
      expect(new Set(delays).size).toBe(4)
    })
  })

  describe('the poster on its stage', () => {
    it('frames the poster on a stage', () => {
      renderTv(REVEALING)

      expect(screen.getByTestId('poster-frame')).toContainElement(
        screen.getByRole('img', { name: 'Plakat 3 von 5' }),
      )
    })

    it('shows no title while the poster is revealed, not even in the help', () => {
      renderTv(view({ phase: 'answering', answering: 'Anna', answeringTeam: 'RED' }))

      expect(screen.queryByRole('heading')).toBeNull()
    })

    it('snaps the poster sharp with a flash and flips the title in once it is solved live', () => {
      renderTv(SOLVED, [
        effect({ type: 'solved', player: 'Ben', team: 'BLUE', points: 34, title: 'Der Pate' }),
      ])

      expect(screen.getByTestId('poster-frame')).toHaveClass('motion-safe:animate-poster-snap')
      expect(screen.getByTestId('poster-flash')).toHaveClass(
        'motion-safe:animate-poster-flash',
        'motion-reduce:hidden',
      )
      expect(screen.getByRole('heading', { name: 'Der Pate' }).parentElement).toHaveClass(
        'motion-safe:animate-flip-in',
      )
      expect(screen.getByText('Ben lag richtig: 34 Punkte für Blau')).toBeVisible()
    })

    it('shows a solved poster without moving once the view arrives without the moment', () => {
      renderTv(SOLVED)

      expect(screen.getByTestId('poster-frame')).not.toHaveClass('motion-safe:animate-poster-snap')
      expect(screen.queryByTestId('poster-flash')).toBeNull()
      expect(screen.getByRole('heading', { name: 'Der Pate' }).parentElement).not.toHaveClass(
        'motion-safe:animate-flip-in',
      )
      expect(screen.getByText('The Godfather')).toBeVisible()
    })

    it('reveals the title of an unsolved poster in a muted, sad style', () => {
      renderTv(UNSOLVED, [effect({ type: 'unsolved', title: 'Der Pate' })])

      const title = screen.getByRole('heading', { name: 'Der Pate' }).parentElement!
      expect(title).toHaveAttribute('data-outcome', 'unsolved')
      expect(title).toHaveClass('motion-safe:animate-sad-in')
      expect(screen.getByTestId('poster-frame')).toHaveAttribute('data-outcome', 'unsolved')
      expect(screen.queryByTestId('poster-flash')).toBeNull()
      expect(screen.getByText('Niemand hat das Plakat erkannt.')).toBeVisible()
    })
  })

  describe('a wrong title', () => {
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['setTimeout'] })
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    const wrong = effect({ type: 'wrongTitle', player: 'Anna', text: 'Titanic' })
    const afterWrong = view({
      lockedOut: ['Anna'],
      wrongTitles: [{ player: 'Anna', text: 'Titanic' }],
    })

    it('flashes a red cross with the guessed title struck through, only with animations on', () => {
      renderTv(afterWrong, [wrong])

      const flash = screen.getByTestId('wrong-title-flash')
      expect(within(flash).getByTestId('cross')).toBeInTheDocument()
      expect(within(flash).getByText('„Titanic“')).toHaveClass('line-through')
      expect(flash).toHaveClass('motion-safe:animate-strike-flash', 'motion-reduce:hidden')
      expect(screen.getByRole('listitem')).toHaveTextContent('Anna: „Titanic“ – falsch')
    })

    it('takes the flash away after a moment', () => {
      renderTv(afterWrong, [wrong])

      act(() => vi.advanceTimersByTime(1_300))

      expect(screen.queryByTestId('wrong-title-flash')).toBeNull()
    })

    it('flashes nothing when the view arrives without the moment', () => {
      renderTv(afterWrong)

      expect(screen.queryByTestId('wrong-title-flash')).toBeNull()
    })
  })
})
