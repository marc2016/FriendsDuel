import { screen, within } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'

export async function openFigureDialog(user: UserEvent, container: HTMLElement = document.body) {
  await user.click(within(container).getByRole('button', { name: 'Figur bearbeiten' }))
  return screen.getByRole('dialog', { name: 'Figur' })
}

export async function buildFigure(user: UserEvent, ...parts: string[]) {
  const dialog = await openFigureDialog(user)
  for (const part of parts) {
    await user.click(within(dialog).getByRole('radio', { name: part }))
  }
  await user.click(within(dialog).getByRole('button', { name: 'Fertig' }))
}
