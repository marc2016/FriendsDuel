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

describe('AnswerField as a number field', () => {
  const numberProps = (changes: Partial<ComponentProps<typeof AnswerField>> = {}) =>
    props({ kind: 'number', placeholder: 'Deine Schätzung', maxLength: 13, ...changes })
  const field = () => screen.getByRole('textbox', { name: 'Antwort' })

  it('offers a digit keyboard and shows the placeholder', () => {
    render(<AnswerField {...numberProps()} />)

    expect(field()).toHaveAttribute('inputmode', 'numeric')
    expect(field()).toHaveAttribute('type', 'text')
    expect(field()).toHaveAttribute('placeholder', 'Deine Schätzung')
    expect(field()).toHaveValue('')
  })

  it('groups thousands with points while typing', async () => {
    const user = userEvent.setup()
    render(<AnswerField {...numberProps()} />)

    await user.type(field(), '2400')
    expect(field()).toHaveValue('2.400')
    await user.type(field(), '000')
    expect(field()).toHaveValue('2.400.000')
  })

  it('sends the digits without points', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<AnswerField {...numberProps({ onSubmit })} />)

    await user.type(field(), '2400000')
    await user.click(screen.getByRole('button', { name: 'Abschicken' }))

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith('2400000')
  })

  it('sends a lone zero', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<AnswerField {...numberProps({ onSubmit })} />)

    await user.type(field(), '0')
    await user.click(screen.getByRole('button', { name: 'Abschicken' }))

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith('0')
  })

  it('drops leading zeros', async () => {
    const user = userEvent.setup()
    render(<AnswerField {...numberProps()} />)

    await user.type(field(), '07')

    expect(field()).toHaveValue('7')
  })

  it.each(['a', ',', '-'])('ignores %j', async (typed) => {
    const user = userEvent.setup()
    render(<AnswerField {...numberProps()} />)
    await user.type(field(), '2400')

    await user.type(field(), typed)

    expect(field()).toHaveValue('2.400')
  })

  it.each(['2 400', '2.400'])('takes the pasted %j as a number', async (pasted) => {
    const user = userEvent.setup()
    render(<AnswerField {...numberProps()} />)

    await user.click(field())
    await user.paste(pasted)

    expect(field()).toHaveValue('2.400')
  })

  it.each(['2,5', '-3', 'etwa 2000'])('ignores the pasted %j', async (pasted) => {
    const user = userEvent.setup()
    render(<AnswerField {...numberProps()} />)
    await user.type(field(), '12')

    await user.paste(pasted)

    expect(field()).toHaveValue('12')
  })

  it('counts digits for the greatest length', async () => {
    const user = userEvent.setup()
    render(<AnswerField {...numberProps({ maxLength: 4 })} />)
    await user.type(field(), '2400')

    await user.type(field(), '5')

    expect(field()).toHaveValue('2.400')
  })

  it('deletes a digit in the middle and types the next one in its place', async () => {
    const user = userEvent.setup()
    render(<AnswerField {...numberProps()} />)
    await user.type(field(), '2400000')

    // Caret right behind the 4 of "2.400.000".
    await user.type(field(), '{Backspace}', { initialSelectionStart: 3, initialSelectionEnd: 3 })
    expect(field()).toHaveValue('200.000')
    await user.keyboard('9')

    expect(field()).toHaveValue('2.900.000')
  })

  it('deletes the digit in front of a point with backspace right behind it', async () => {
    const user = userEvent.setup()
    render(<AnswerField {...numberProps()} />)
    await user.type(field(), '2400')

    await user.type(field(), '{Backspace}', { initialSelectionStart: 2, initialSelectionEnd: 2 })

    expect(field()).toHaveValue('400')
  })

  it('deletes the digit behind a point with delete right in front of it', async () => {
    const user = userEvent.setup()
    render(<AnswerField {...numberProps()} />)
    await user.type(field(), '2400')

    await user.type(field(), '{Delete}', { initialSelectionStart: 1, initialSelectionEnd: 1 })

    expect(field()).toHaveValue('200')
  })

  it('empties itself with the next view after sending', async () => {
    const user = userEvent.setup()
    const rendered = render(<AnswerField {...numberProps()} />)
    await user.type(field(), '2400')
    await user.click(screen.getByRole('button', { name: 'Abschicken' }))

    rendered.rerender(<AnswerField {...numberProps({ view: NEXT_VIEW })} />)

    expect(field()).toHaveValue('')
  })

  it('brings a rejected number back with points', async () => {
    const user = userEvent.setup()
    const rendered = render(<AnswerField {...numberProps()} />)
    await user.type(field(), '1000000000000')
    await user.click(screen.getByRole('button', { name: 'Abschicken' }))
    rendered.rerender(<AnswerField {...numberProps({ view: NEXT_VIEW })} />)

    rendered.rerender(
      <AnswerField {...numberProps({ view: NEXT_VIEW, problem: 'Die Zahl ist zu groß.' })} />,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Die Zahl ist zu groß.')
    expect(field()).toHaveValue('1.000.000.000.000')
  })

  it('sends an empty field as empty text for the platform to reject', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<AnswerField {...numberProps({ onSubmit })} />)

    await user.click(screen.getByRole('button', { name: 'Abschicken' }))

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith('')
  })
})
