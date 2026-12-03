import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { AnswerField } from './AnswerField'

const VIEW = { step: 1 }
const NEXT_VIEW = { step: 2 }

describe('AnswerField', () => {
  it('sends the typed answer', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<AnswerField {...props({ onSubmit })} />)

    await user.type(screen.getByRole('textbox', { name: 'Antwort' }), 'Kölner Dom')
    await user.click(screen.getByRole('button', { name: 'Abschicken' }))

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith('Kölner Dom')
  })

  it('shows why the server rejected the answer below the field and keeps the typed text', async () => {
    const user = userEvent.setup()
    const field = render(<AnswerField {...props()} />)
    await user.type(screen.getByRole('textbox', { name: 'Antwort' }), 'Kölner Dom')
    await user.click(screen.getByRole('button', { name: 'Abschicken' }))

    field.rerender(<AnswerField {...props({ problem: 'Die Antwort ist zu lang.' })} />)

    expect(screen.getByRole('alert')).toHaveTextContent('Die Antwort ist zu lang.')
    expect(screen.getByRole('textbox', { name: 'Antwort' })).toHaveValue('Kölner Dom')
  })

  it('empties itself with the next view of the round after sending', async () => {
    const user = userEvent.setup()
    const field = render(<AnswerField {...props()} />)
    await user.type(screen.getByRole('textbox', { name: 'Antwort' }), 'Kölner Dom')
    await user.click(screen.getByRole('button', { name: 'Abschicken' }))

    field.rerender(<AnswerField {...props({ view: NEXT_VIEW })} />)

    expect(screen.getByRole('textbox', { name: 'Antwort' })).toHaveValue('')
  })

  it('keeps the rejected text when the round changes by an action of somebody else', async () => {
    const user = userEvent.setup()
    const field = render(<AnswerField {...props()} />)
    await user.type(screen.getByRole('textbox', { name: 'Antwort' }), 'Kölner Dom')
    await user.click(screen.getByRole('button', { name: 'Abschicken' }))
    field.rerender(<AnswerField {...props({ problem: 'Die Antwort ist zu lang.' })} />)

    field.rerender(
      <AnswerField {...props({ view: NEXT_VIEW, problem: 'Die Antwort ist zu lang.' })} />,
    )

    expect(screen.getByRole('textbox', { name: 'Antwort' })).toHaveValue('Kölner Dom')
  })

  it('brings the sent text back when its rejection arrives after a view caused by somebody else', async () => {
    const user = userEvent.setup()
    const field = render(<AnswerField {...props()} />)
    await user.type(screen.getByRole('textbox', { name: 'Antwort' }), 'Kölner Dom')
    await user.click(screen.getByRole('button', { name: 'Abschicken' }))
    field.rerender(<AnswerField {...props({ view: NEXT_VIEW })} />)

    field.rerender(
      <AnswerField {...props({ view: NEXT_VIEW, problem: 'Die Antwort ist zu lang.' })} />,
    )

    expect(screen.getByRole('textbox', { name: 'Antwort' })).toHaveValue('Kölner Dom')
  })

  it('keeps a new text typed after the view of somebody else when the rejection arrives', async () => {
    const user = userEvent.setup()
    const field = render(<AnswerField {...props()} />)
    await user.type(screen.getByRole('textbox', { name: 'Antwort' }), 'Kölner Dom')
    await user.click(screen.getByRole('button', { name: 'Abschicken' }))
    field.rerender(<AnswerField {...props({ view: NEXT_VIEW })} />)
    await user.type(screen.getByRole('textbox', { name: 'Antwort' }), 'Aachener Dom')

    field.rerender(
      <AnswerField {...props({ view: NEXT_VIEW, problem: 'Die Antwort ist zu lang.' })} />,
    )

    expect(screen.getByRole('textbox', { name: 'Antwort' })).toHaveValue('Aachener Dom')
  })

  it('keeps a new text typed after the answer was taken when the round changes again', async () => {
    const user = userEvent.setup()
    const field = render(<AnswerField {...props()} />)
    await user.type(screen.getByRole('textbox', { name: 'Antwort' }), 'Kölner Dom')
    await user.click(screen.getByRole('button', { name: 'Abschicken' }))
    field.rerender(<AnswerField {...props({ view: NEXT_VIEW })} />)
    await user.type(screen.getByRole('textbox', { name: 'Antwort' }), 'Aachener Dom')

    field.rerender(<AnswerField {...props({ view: { step: 3 } })} />)

    expect(screen.getByRole('textbox', { name: 'Antwort' })).toHaveValue('Aachener Dom')
  })

  it('can be reused for another input of the round with its own labels', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<AnswerField {...props({ onSubmit, label: 'Vorschlag', submitLabel: 'Vorschlagen' })} />)

    await user.type(screen.getByRole('textbox', { name: 'Vorschlag' }), 'Feld drei')
    await user.click(screen.getByRole('button', { name: 'Vorschlagen' }))

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith('Feld drei')
  })
})

function props(
  changes: Partial<ComponentProps<typeof AnswerField>> = {},
): ComponentProps<typeof AnswerField> {
  return {
    placeholder: 'Antwort eingeben',
    maxLength: 200,
    view: VIEW,
    onSubmit: vi.fn(),
    ...changes,
  }
}
