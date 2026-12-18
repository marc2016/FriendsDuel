import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import type { Avatar, Team } from '@/generated/messages'
import { ANY_AVATAR } from '@/test/rooms'
import { FigureField } from './FigureField'
import { coloursOf } from '@/test/figureColours'

function FieldWithItsFigure({
  team,
  onChange,
}: {
  team?: Team
  onChange?: (avatar: Avatar) => void
}) {
  const [avatar, setAvatar] = useState(ANY_AVATAR)
  return (
    <>
      <FigureField
        avatar={avatar}
        team={team}
        onChange={(changed) => {
          setAvatar(changed)
          onChange?.(changed)
        }}
      />
      <output aria-label="Gewählte Frisur">{avatar.hair}</output>
    </>
  )
}

function chosenHair() {
  return screen.getByRole('status', { name: 'Gewählte Frisur' }).textContent
}

async function openDialog(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Figur bearbeiten' }))
  return screen.getByRole('dialog', { name: 'Figur' })
}

describe('FigureField', () => {
  it('shows only the figure and a button to edit it until the dialog is opened', () => {
    render(<FieldWithItsFigure team="RED" />)

    const figure = screen.getByRole('img', { name: 'Deine Figur' })
    expect(coloursOf(within(figure).getAllByTestId('avatar-scarf')[0])).toContain('var(--team-red)')
    expect(screen.getByRole('button', { name: 'Figur bearbeiten' })).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Stufe' })).not.toBeInTheDocument()
  })

  it('opens a dialog named Figur with the whole kit, its preview and Zufall', async () => {
    const user = userEvent.setup()
    render(<FieldWithItsFigure />)

    const dialog = await openDialog(user)

    expect(within(dialog).getByRole('img', { name: 'Vorschau' })).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Zufall' })).toBeInTheDocument()
    expect(within(dialog).getByRole('radio', { name: 'Kurz' })).toBeChecked()
    for (const group of ['Stufe', 'Hautfarbe', 'Frisur oder Kopfbedeckung', 'Oberteil', 'Extras']) {
      expect(within(dialog).getByRole('group', { name: group })).toBeInTheDocument()
    }
  })

  it('keeps the choices made in the dialog when it closes with Fertig', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<FieldWithItsFigure onChange={onChange} />)
    const dialog = await openDialog(user)

    await user.click(within(dialog).getByRole('radio', { name: 'Krone' }))
    await user.click(within(dialog).getByRole('button', { name: 'Fertig' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ ...ANY_AVATAR, hair: 'CROWN' })
    expect(chosenHair()).toBe('CROWN')
  })

  it('restores the figure the dialog was opened with when it closes with Abbrechen', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<FieldWithItsFigure onChange={onChange} />)
    const dialog = await openDialog(user)

    await user.click(within(dialog).getByRole('radio', { name: 'Krone' }))
    await user.click(within(dialog).getByRole('button', { name: 'Abbrechen' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onChange).not.toHaveBeenCalled()
    expect(chosenHair()).toBe('SHORT')
    expect(within(await openDialog(user)).getByRole('radio', { name: 'Kurz' })).toBeChecked()
  })

  it('restores the figure the dialog was opened with when it closes with Escape', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<FieldWithItsFigure onChange={onChange} />)
    const dialog = await openDialog(user)

    await user.click(within(dialog).getByRole('radio', { name: 'Krone' }))
    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onChange).not.toHaveBeenCalled()
    expect(within(await openDialog(user)).getByRole('radio', { name: 'Kurz' })).toBeChecked()
  })

  it('dresses the preview in the dialog in the scarf of the team', async () => {
    const user = userEvent.setup()
    render(<FieldWithItsFigure team="BLUE" />)

    const dialog = await openDialog(user)

    const preview = within(dialog).getByRole('img', { name: 'Vorschau' })
    expect(coloursOf(within(preview).getAllByTestId('avatar-scarf')[0])).toContain(
      'var(--team-blue)',
    )
  })
})
