import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { AiProvidersView } from '@/generated/messages'
import { AiKeysSection, type AiKeyControls } from './AiKeysSection'

const NO_KEYS: AiProvidersView = {
  type: 'aiProvidersView',
  siteModelAvailable: false,
  providers: [
    { provider: 'OPENAI', name: 'OpenAI', model: 'model-a', keySet: false, inUse: false },
    { provider: 'MISTRAL', name: 'Mistral', model: 'model-b', keySet: false, inUse: false },
  ],
}

const BOTH_KEYS: AiProvidersView = {
  ...NO_KEYS,
  providers: NO_KEYS.providers.map((each) => ({
    ...each,
    keySet: true,
    inUse: each.provider === 'MISTRAL',
  })),
}

function controlsWith(changed: Partial<AiKeyControls>): AiKeyControls {
  return {
    view: NO_KEYS,
    checking: false,
    onShow: vi.fn(),
    onSave: vi.fn(),
    onUse: vi.fn(),
    onRemove: vi.fn(),
    ...changed,
  }
}

const row = (name: string) => within(screen.getByRole('listitem', { name }))

describe('AiKeysSection', () => {
  it('asks for the providers once it is shown', () => {
    const onShow = vi.fn()
    render(<AiKeysSection controls={controlsWith({ view: undefined, onShow })} />)

    expect(onShow).toHaveBeenCalledOnce()
    expect(screen.queryByRole('listitem')).toBeNull()
  })

  it('saves a key with the suggested model and closes the form once the server answers', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    const { rerender } = render(<AiKeysSection controls={controlsWith({ onSave })} />)
    expect(screen.getByText(/Noch kein Schlüssel/)).toBeInTheDocument()

    await user.click(row('Mistral').getByRole('button', { name: 'Mistral: Schlüssel eintragen' }))
    const key = row('Mistral').getByLabelText('API-Schlüssel')
    expect(key).toHaveAttribute('type', 'password')
    await user.type(key, ' fake-key ')
    await user.click(row('Mistral').getByRole('button', { name: 'Prüfen und speichern' }))
    expect(onSave).toHaveBeenCalledExactlyOnceWith('MISTRAL', 'model-b', 'fake-key')

    rerender(<AiKeysSection controls={controlsWith({ checking: true })} />)
    expect(screen.getByRole('status')).toHaveTextContent('Mistral prüft den Schlüssel')
    expect(row('Mistral').getByRole('button', { name: 'Prüfen und speichern' })).toBeDisabled()

    rerender(<AiKeysSection controls={controlsWith({})} />)
    expect(row('Mistral').getByLabelText('API-Schlüssel')).toHaveValue(' fake-key ')

    rerender(<AiKeysSection controls={controlsWith({ view: BOTH_KEYS })} />)
    expect(screen.queryByLabelText('API-Schlüssel')).toBeNull()
    expect(screen.getByText('KI-Bots denken mit Mistral.')).toBeInTheDocument()
  })

  it('changes only the model of a saved key, switches to another provider and removes a key', async () => {
    const user = userEvent.setup()
    const controls = controlsWith({ view: BOTH_KEYS })
    render(<AiKeysSection controls={controls} />)

    expect(row('Mistral').queryByRole('button', { name: 'Mistral benutzen' })).toBeNull()
    await user.click(screen.getByRole('button', { name: 'OpenAI benutzen' }))
    expect(controls.onUse).toHaveBeenCalledExactlyOnceWith('OPENAI')

    await user.click(screen.getByRole('button', { name: 'OpenAI: Schlüssel ändern' }))
    await user.clear(screen.getByLabelText('Modell'))
    await user.type(screen.getByLabelText('Modell'), 'model-c')
    await user.click(screen.getByRole('button', { name: 'Prüfen und speichern' }))
    expect(controls.onSave).toHaveBeenCalledExactlyOnceWith('OPENAI', 'model-c', '')
    await user.click(screen.getByRole('button', { name: 'Abbrechen' }))
    expect(screen.queryByLabelText('Modell')).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Mistral: Schlüssel entfernen' }))
    expect(controls.onRemove).toHaveBeenCalledExactlyOnceWith('MISTRAL')
  })

  it('tells that the bots think with the model of the server', () => {
    render(
      <AiKeysSection controls={controlsWith({ view: { ...NO_KEYS, siteModelAvailable: true } })} />,
    )

    expect(screen.getByText(/mit dem Sprachmodell dieses Servers/)).toBeInTheDocument()
  })
})
