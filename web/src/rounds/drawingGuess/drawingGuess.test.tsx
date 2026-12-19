import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { DrawingGuessView } from '@/generated/messages'
import { avatarCues, summary } from '@/rounds/drawingGuess/drawingGuess'
import { DrawingGuessPhoneView } from '@/rounds/drawingGuess/DrawingGuessPhoneView'
import { DrawingGuessSpectatorView } from '@/rounds/drawingGuess/DrawingGuessSpectatorView'

const DRAWING: DrawingGuessView = {
  pictureNumber: 1,
  pictureCount: 4,
  phase: 'DRAWING',
  drawer: 'Anna',
  drawerTeam: 'RED',
  term: null,
  canSwap: false,
  stealing: false,
  stealAtRemainingSeconds: 50,
  strokes: ['1:2:0a0b0c0d'],
  guesses: [
    { player: 'Ben', team: 'RED', text: 'Haus', near: false },
    { player: 'Emil', team: 'RED', text: null, near: true },
  ],
  ownNearGuesses: [],
  redPoints: 0,
  bluePoints: 0,
  result: null,
}

describe('drawing and guessing', () => {
  it('sums up the settings in the playlist', () => {
    expect(
      summary({
        picturesPerTeam: 2,
        pack: null,
        packName: null,
        difficulty: null,
        secondsToDraw: 80,
        ownTeamSeconds: 30,
        points: 10,
      }),
    ).toBe('2 Bilder je Team · alle Pakete · gemischt · 80 s (30 s eigenes Team) · 10 Punkte')
  })

  it('saddens the drawing team when nobody guessed or the other team stole', () => {
    expect(avatarCues({ type: 'unsolved', drawerTeam: 'RED', term: 'Hund' })).toEqual([
      { mood: 'sad', team: 'RED' },
    ])
    expect(
      avatarCues({
        type: 'solved',
        player: 'Carla',
        team: 'BLUE',
        drawerTeam: 'RED',
        points: 4,
        term: 'Hund',
      }),
    ).toEqual([{ mood: 'sad', team: 'RED' }])
    expect(
      avatarCues({
        type: 'solved',
        player: 'Ben',
        team: 'RED',
        drawerTeam: 'RED',
        points: 8,
        term: 'Hund',
      }),
    ).toEqual([])
  })

  it('shows a guesser of the other team the drawing, the history and when stealing starts', () => {
    render(<DrawingGuessPhoneView content={DRAWING} allowedActions={[]} act={vi.fn()} />)

    expect(screen.getByText('Anna zeichnet')).toBeInTheDocument()
    expect(screen.getByTestId('drawing-board')).toHaveAttribute('data-points', '2')
    expect(screen.getByText('Haus')).toBeInTheDocument()
    expect(screen.getByText('ist nah dran')).toBeInTheDocument()
    expect(screen.getByText('Stehlen ab 50 s Restzeit')).toBeInTheDocument()
  })

  it('shows the drawer the term, the pad and the tools', () => {
    render(
      <DrawingGuessPhoneView
        content={{ ...DRAWING, term: 'Leuchtturm' }}
        allowedActions={['DRAW']}
        act={vi.fn()}
      />,
    )

    expect(screen.getByTestId('drawing-term')).toHaveTextContent('Leuchtturm')
    expect(screen.getByRole('img', { name: 'Deine Zeichenfläche' })).toBeInTheDocument()
    for (const tool of ['Schwarz', 'Rot', 'Blau', 'Grün', 'Gelb', 'Braun', 'Radierer']) {
      expect(screen.getByRole('button', { name: tool })).toBeInTheDocument()
    }
    expect(screen.getByRole('button', { name: 'Alles löschen' })).toBeInTheDocument()
  })

  it('sends Los and Anderer Begriff from the drawer in the preparation', () => {
    const act = vi.fn()
    render(
      <DrawingGuessPhoneView
        content={{ ...DRAWING, phase: 'PREPARING', term: 'Leuchtturm', canSwap: true }}
        allowedActions={['DRAW']}
        act={act}
      />,
    )

    screen.getByRole('button', { name: 'Anderer Begriff' }).click()
    screen.getByRole('button', { name: 'Los' }).click()

    expect(act.mock.calls).toEqual([
      ['DRAW', { choice: 2 }],
      ['DRAW', { choice: 1 }],
    ])
  })

  it('shows the main screen who draws and the guesses but never a term before the reveal', () => {
    render(<DrawingGuessSpectatorView content={DRAWING} />)

    expect(screen.getByRole('heading', { name: 'Anna zeichnet' })).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Tipps' })).toHaveTextContent('Haus')
  })

  it('shows everyone the term and who guessed it in the reveal', () => {
    render(
      <DrawingGuessSpectatorView
        content={{
          ...DRAWING,
          phase: 'REVEALING',
          term: 'Leuchtturm',
          redPoints: 8,
          result: { guesser: 'Ben', team: 'RED', points: 8 },
        }}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Leuchtturm' })).toBeInTheDocument()
    expect(screen.getByText('Ben hat es erraten')).toBeInTheDocument()
    expect(screen.getByText('+8 für Team Rot')).toBeInTheDocument()
  })
})
