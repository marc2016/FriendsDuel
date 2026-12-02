import { render, screen, within } from '@testing-library/react'
import { Logo } from './Logo'

describe('Logo', () => {
  it('shows the full crest with the VS medal, three stars and the FRIENDSDUEL banner', () => {
    render(<Logo />)

    const crest = screen.getByRole('img', { name: 'FriendsDuel' })
    expect(within(crest).getByTestId('crest-medal')).toBeInTheDocument()
    expect(within(crest).getAllByTestId('crest-star')).toHaveLength(3)
    expect(within(crest).getByTestId('crest-banner')).toBeInTheDocument()
  })

  it('shows the compact crest without the banner', () => {
    render(<Logo shape="compact" />)

    const crest = screen.getByRole('img', { name: 'FriendsDuel' })
    expect(within(crest).getByTestId('crest-medal')).toBeInTheDocument()
    expect(within(crest).getAllByTestId('crest-star')).toHaveLength(3)
    expect(within(crest).queryByTestId('crest-banner')).not.toBeInTheDocument()
  })
})
