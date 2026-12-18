import { render, screen } from '@testing-library/react'
import type { UndercoverReveal } from '@/generated/messages'
import { ON_REVEAL } from './fixtures'
import { Reveal, guessText, outcomeText } from './Reveal'

const UNMASKED = ON_REVEAL.reveal as UndercoverReveal

describe('undercover reveal', () => {
  it('names the guess of an unmasked spy and whether it was right', () => {
    expect(guessText(UNMASKED)).toBe('Tipp: Kakao (falsch)')
    expect(guessText({ ...UNMASKED, guess: 'Tee', guessRight: true })).toBe('Tipp: Tee (richtig)')
    expect(guessText({ ...UNMASKED, guess: 'Grüntee', guessAccepted: true })).toBe(
      'Tipp: Grüntee (anerkannt)',
    )
  })

  it('says so when an unmasked spy gave no guess', () => {
    expect(guessText({ ...UNMASKED, guess: null })).toBe('Kein Tipp abgegeben.')
  })

  it('shows no guess when the spy was not unmasked', () => {
    expect(guessText({ ...UNMASKED, unmasked: false, guess: null })).toBeNull()
  })

  it('tells whether the spy was unmasked or the pass ended without points', () => {
    expect(outcomeText(UNMASKED)).toBe('Carla wurde entlarvt.')
    expect(outcomeText({ ...UNMASKED, unmasked: false })).toBe('Carla wurde nicht entlarvt.')
    expect(outcomeText({ ...UNMASKED, withoutPoints: true })).toBe(
      'Der Durchgang endet ohne Punkte.',
    )
  })

  it('shows both words, every vote and the points of both teams', () => {
    render(<Reveal reveal={UNMASKED} />)

    const reveal = screen.getByRole('region', { name: 'Auflösung' })
    expect(reveal).toHaveTextContent('Carla war der Spion')
    expect(reveal).toHaveTextContent('Wort der MehrheitKaffee')
    expect(reveal).toHaveTextContent('Wort des SpionsTee')
    expect(reveal).toHaveTextContent('Tipp: Kakao (falsch)')
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Anna → Carla',
      'Ben → Carla',
      'Dirk → Carla',
      'Carla → Ben',
    ])
    expect(reveal).toHaveTextContent('Punkte dieses Wortpaars: Rot 20 · Blau 20')
  })

  it('leaves out the guess line when the spy got away', () => {
    render(<Reveal reveal={{ ...UNMASKED, unmasked: false, guess: null }} />)

    expect(screen.getByRole('region', { name: 'Auflösung' })).not.toHaveTextContent('Tipp')
    expect(screen.getByText('Carla wurde nicht entlarvt.')).toBeInTheDocument()
  })
})
