import { useEffect, useId, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { AiProvider, AiProvidersView, AiProviderView } from '@/generated/messages'

// Where the room admin gets a key of each provider.
const KEY_PAGES: Record<AiProvider, string> = {
  OPENAI: 'https://platform.openai.com/api-keys',
  ANTHROPIC: 'https://platform.claude.com/keys/api-keys',
  GOOGLE: 'https://aistudio.google.com/apikey',
  MISTRAL: 'https://console.mistral.ai/api-keys',
}

export type AiKeyControls = {
  view?: AiProvidersView
  /** A key is being tried out at its provider. */
  checking: boolean
  onShow: () => void
  onSave: (provider: AiProvider, model: string, apiKey: string) => void
  onUse: (provider: AiProvider) => void
  onRemove: (provider: AiProvider) => void
}

/**
 * The room admin saves keys of AI providers for the thinking bots of the room and chooses which one
 * they use. The server never sends a key back, it only tells that there is one.
 */
export function AiKeysSection({ controls }: { controls: AiKeyControls }) {
  const { view, checking, onShow, onSave, onUse, onRemove } = controls
  const [edited, setEdited] = useState<AiProvider>()
  const [answeredView, setAnsweredView] = useState(view)
  useEffect(() => onShow(), [onShow])
  // A new view answers the last change; after a rejection the form stays open to correct it.
  if (view !== answeredView) {
    setAnsweredView(view)
    setEdited(undefined)
  }
  const inUse = view?.providers.find((provider) => provider.inUse)

  return (
    <section
      aria-label="KI-Schlüssel"
      className="flex flex-col gap-3 rounded-md border-2 border-bot p-3"
    >
      <h3 className="font-display text-xl tracking-wide text-bot uppercase">KI-Schlüssel</h3>
      <p className="text-sm text-muted-foreground">
        Mit deinem Schlüssel denken die KI-Bots in diesem Raum. Die Kosten rechnet der Anbieter mit
        dir ab. Niemand im Raum sieht den Schlüssel, und er wird mit dem Raum gelöscht.
      </p>
      {view && (
        <p className="text-sm font-semibold">
          {inUse
            ? `KI-Bots denken mit ${inUse.name}.`
            : view.siteModelAvailable
              ? 'KI-Bots denken mit dem Sprachmodell dieses Servers.'
              : 'Noch kein Schlüssel: KI-Bots gibt es erst mit einem.'}
        </p>
      )}
      <ul aria-label="Anbieter" className="flex flex-col gap-3">
        {view?.providers.map((provider) => (
          <li
            key={provider.provider}
            aria-label={provider.name}
            className="flex flex-col gap-2 border-t border-border pt-3"
          >
            <div className="flex flex-wrap items-center gap-2">
              <div className="min-w-40 flex-1">
                <p className="font-medium">{provider.name}</p>
                <p className="text-sm wrap-anywhere text-muted-foreground">
                  {provider.keySet
                    ? `${provider.model}${provider.inUse ? ' · wird benutzt' : ''}`
                    : 'Kein Schlüssel'}
                </p>
              </div>
              {provider.keySet && !provider.inUse && (
                <Button
                  size="sm"
                  aria-label={`${provider.name} benutzen`}
                  disabled={checking}
                  onClick={() => onUse(provider.provider)}
                >
                  Benutzen
                </Button>
              )}
              {edited !== provider.provider && (
                <Button
                  size="sm"
                  variant="secondary"
                  aria-label={`${provider.name}: Schlüssel ${provider.keySet ? 'ändern' : 'eintragen'}`}
                  disabled={checking}
                  onClick={() => setEdited(provider.provider)}
                >
                  {provider.keySet ? 'Ändern' : 'Eintragen'}
                </Button>
              )}
              {provider.keySet && (
                <Button
                  size="sm"
                  variant="danger"
                  aria-label={`${provider.name}: Schlüssel entfernen`}
                  disabled={checking}
                  onClick={() => onRemove(provider.provider)}
                >
                  Entfernen
                </Button>
              )}
            </div>
            {edited === provider.provider && (
              <KeyForm
                provider={provider}
                checking={checking}
                onSave={onSave}
                onCancel={() => setEdited(undefined)}
              />
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

function KeyForm({
  provider,
  checking,
  onSave,
  onCancel,
}: {
  provider: AiProviderView
  checking: boolean
  onSave: AiKeyControls['onSave']
  onCancel: () => void
}) {
  const [apiKey, setApiKey] = useState('')
  const [model, setModel] = useState(provider.model)
  const keyId = useId()
  const modelId = useId()

  function save(event: FormEvent) {
    event.preventDefault()
    onSave(provider.provider, model.trim(), apiKey.trim())
  }

  return (
    <form
      aria-label={`Schlüssel für ${provider.name}`}
      onSubmit={save}
      className="flex flex-col gap-2"
    >
      <Label htmlFor={keyId}>API-Schlüssel</Label>
      <Input
        id={keyId}
        type="password"
        value={apiKey}
        placeholder={provider.keySet ? 'bleibt, wenn leer' : undefined}
        required={!provider.keySet}
        maxLength={400}
        autoComplete="off"
        onChange={(event) => setApiKey(event.target.value)}
      />
      <a
        href={KEY_PAGES[provider.provider]}
        target="_blank"
        rel="noreferrer"
        className="self-start text-sm underline"
      >
        Schlüssel bei {provider.name} erstellen
      </a>
      <Label htmlFor={modelId}>Modell</Label>
      <Input
        id={modelId}
        value={model}
        required
        maxLength={100}
        autoComplete="off"
        onChange={(event) => setModel(event.target.value)}
      />
      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="sm" disabled={checking}>
          Prüfen und speichern
        </Button>
        <Button type="button" size="sm" variant="secondary" disabled={checking} onClick={onCancel}>
          Abbrechen
        </Button>
      </div>
      {checking && (
        <p role="status" className="text-sm text-muted-foreground">
          {provider.name} prüft den Schlüssel …
        </p>
      )}
    </form>
  )
}
