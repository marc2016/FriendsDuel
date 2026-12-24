import { render, screen } from '@testing-library/react'
import { CHOOSING, drawing } from '@/rounds/pictureWhispers/fixtures'
import { PictureWhispersSpectatorView } from '@/rounds/pictureWhispers/PictureWhispersSpectatorView'

describe('picture whispers on the television', () => {
  it('shows that Carla is done and neither a picture nor a sentence', () => {
    render(<PictureWhispersSpectatorView content={{ ...drawing(), task: null, done: ['Carla'] }} />)

    expect(screen.getByRole('heading', { name: 'Zeichnen und beschreiben!' })).toBeInTheDocument()
    expect(screen.getByText('Durchgang 1 von 4')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Anna',
      'Ben',
      'Eva',
      'Carla ✓ ist fertig',
      'Dennis',
      'Finn',
    ])
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('says that everybody chooses a sentence, and at the end that the round is over', () => {
    const { rerender } = render(<PictureWhispersSpectatorView content={CHOOSING} />)
    expect(screen.getByRole('heading', { name: 'Sucht euch einen Satz aus!' })).toBeInTheDocument()
    expect(screen.queryByText(/Durchgang/)).not.toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Spieler' })).toBeInTheDocument()

    rerender(<PictureWhispersSpectatorView content={{ ...CHOOSING, phase: 'OVER' }} />)

    expect(
      screen.getByRole('heading', { name: 'Die Stille Post ist angekommen.' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })
})
