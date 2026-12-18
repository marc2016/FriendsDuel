import { render, screen, within } from '@testing-library/react'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import type { UndercoverView } from '@/generated/messages'
import { ON_CLUES, ON_REVEAL, ON_VOTING } from './fixtures'
import { UndercoverSpectatorView } from './UndercoverSpectatorView'

function renderTv(content: UndercoverView, moments: NumberedShowMoment[] = []) {
  return render(
    <ShowMomentsContext value={moments}>
      <UndercoverSpectatorView content={content} />
    </ShowMomentsContext>,
  )
}

const SPECTATOR = { ...ON_CLUES, ownNumber: null, ownWord: null }

describe('UndercoverSpectatorView', () => {
  it('shows who gives a clue and every clue so far but no word', () => {
    renderTv(SPECTATOR)

    expect(screen.getByRole('heading', { name: 'Ben gibt einen Hinweis' })).toBeVisible()
    const grid = screen.getByRole('list', { name: 'Spieler und Hinweise' })
    expect(within(grid).getByText('heiß')).toBeVisible()
    expect(within(grid).getByText('kein Hinweis')).toBeVisible()
    expect(screen.queryByText('Kaffee')).not.toBeInTheDocument()
  })

  it('marks who has voted', () => {
    renderTv({ ...ON_VOTING, ownNumber: null, ownWord: null })

    expect(screen.getByRole('heading', { name: 'Wer ist der Spion? Stimmt ab!' })).toBeVisible()
    expect(screen.getAllByText('hat abgestimmt')).toHaveLength(1)
  })

  it('pops the clue that was just given', () => {
    renderTv(SPECTATOR, [
      {
        id: 3,
        moment: {
          type: 'roundEffect',
          roundType: 'undercover',
          effect: { type: 'clueGiven', player: 'Anna', text: 'heiß' },
        },
      },
    ])

    expect(screen.getByText('heiß')).toHaveClass('motion-safe:animate-pop')
  })

  it('names the unmasked spy while guessing without a word', () => {
    renderTv({ ...ON_VOTING, phase: 'guessing', ownNumber: null, ownWord: null, unmasked: 'Carla' })

    expect(
      screen.getByRole('heading', {
        name: 'Carla ist entlarvt! Errät der Spion das Wort der Mehrheit?',
      }),
    ).toBeVisible()
    expect(screen.queryByText('Tee')).not.toBeInTheDocument()
  })

  it('reveals both words, the spy, the votes, the guess and the points', () => {
    renderTv({ ...ON_REVEAL, ownNumber: null, ownWord: null })

    const reveal = screen.getByRole('region', { name: 'Auflösung' })
    expect(within(reveal).getByText('Kaffee')).toBeVisible()
    expect(within(reveal).getByText('Tee')).toBeVisible()
    expect(within(reveal).getByText('Carla: 3 Stimmen')).toBeVisible()
    expect(within(reveal).getByText('Ben: 1 Stimme')).toBeVisible()
    expect(within(reveal).getByText(/Tipp: Kakao \(falsch\)/)).toBeVisible()
    expect(within(reveal).getByText('Rot +20')).toBeVisible()
  })
})
