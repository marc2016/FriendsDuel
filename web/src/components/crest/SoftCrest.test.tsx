import { render, screen } from '@testing-library/react'
import { Logo } from '@/components/Logo'
import { LookOfTheScreen } from '@/looks/LookOfTheScreen'

test('in Trickfilm the crest is drawn smooth, with shield, medal, banner and three stars, its letters as round strokes instead of text', () => {
  render(
    <LookOfTheScreen look="animated">
      <Logo />
    </LookOfTheScreen>,
  )

  const crest = screen.getByRole('img', { name: 'FriendsDuel' })
  expect(crest).toHaveAttribute('data-crest', 'soft')
  expect(crest.querySelector('rect[height="1"]')).toBeNull()
  expect(screen.getByTestId('crest-shield')).toBeInTheDocument()
  expect(crest.querySelector('text')).toBeNull()
  expect(screen.getByTestId('crest-medal').querySelectorAll('path')).toHaveLength(4)
  expect(screen.getByTestId('crest-banner').querySelectorAll('path')).toHaveLength(12)
  expect(screen.getAllByTestId('crest-star')).toHaveLength(3)
})

test('the compact crest of Trickfilm has no banner', () => {
  render(
    <LookOfTheScreen look="animated">
      <Logo shape="compact" />
    </LookOfTheScreen>,
  )

  expect(screen.queryByTestId('crest-banner')).toBeNull()
  expect(screen.getAllByTestId('crest-star')).toHaveLength(3)
})

test('in Pixel the crest stays pixel cells', () => {
  render(<Logo />)

  expect(screen.getByRole('img', { name: 'FriendsDuel' })).not.toHaveAttribute('data-crest')
})
