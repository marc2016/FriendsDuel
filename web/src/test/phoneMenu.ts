import { fireEvent, screen, within } from '@testing-library/react'

/** The button that a phone keeps behind the small button in the corner; opens that menu first. */
export function inMenu(name: string, place: HTMLElement = document.body) {
  const button = within(place).queryByRole('button', { name })
  if (button) return button
  fireEvent.click(within(place).getByRole('button', { name: /^(Admin-)?Menü$/ }))
  return screen.getByRole('button', { name })
}
