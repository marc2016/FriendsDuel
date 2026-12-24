import { useId, useState, type FormEvent } from 'react'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { SiteSettingsView } from '@/generated/messages'
import { Section, SwitchCard } from '@/pages/siteAdmin/parts'

export type SettingsControls = {
  onSaveTmdbApiKey: (apiKey: string) => void
  onRemoveTmdbApiKey: () => void
  onSaveLanguageModel: (url: string, model: string, apiKey: string) => void
  onRemoveLanguageModel: () => void
  onSwitchThinkingBots: (enabled: boolean) => void
}

export function Settings({
  siteSettings,
  connected,
  checkingTmdbApiKey,
  tmdbApiKeyProblem,
  languageModelProblem,
  onSaveTmdbApiKey,
  onRemoveTmdbApiKey,
  onSaveLanguageModel,
  onRemoveLanguageModel,
  onSwitchThinkingBots,
}: SettingsControls & {
  siteSettings?: SiteSettingsView
  connected: boolean
  checkingTmdbApiKey: boolean
  tmdbApiKeyProblem?: string
  languageModelProblem?: string
}) {
  return (
    <Section title="Einstellungen">
      {siteSettings && (
        <div className="grid items-start gap-4 xl:grid-cols-2">
          <TmdbApiKey
            siteSettings={siteSettings}
            connected={connected}
            checking={checkingTmdbApiKey}
            problem={tmdbApiKeyProblem}
            onSave={onSaveTmdbApiKey}
            onRemove={onRemoveTmdbApiKey}
          />
          <LanguageModelForm
            siteSettings={siteSettings}
            connected={connected}
            problem={languageModelProblem}
            onSave={onSaveLanguageModel}
            onRemove={onRemoveLanguageModel}
          />
          <SwitchCard
            title="KI-Bots"
            on={siteSettings.thinkingBotsEnabled}
            disabled={!siteSettings.languageModelUrl && !siteSettings.thinkingBotsEnabled}
            onSwitch={onSwitchThinkingBots}
          >
            {siteSettings.languageModelUrl
              ? 'Eingeschaltet können Raum-Admins Bots mit Sprachmodell dazuholen: Quiz-Ass, Spaßvogel und Bluffer.'
              : 'Richte zuerst ein Sprachmodell ein.'}
          </SwitchCard>
        </div>
      )}
    </Section>
  )
}

function TmdbApiKey({
  siteSettings,
  connected,
  checking,
  problem,
  onSave,
  onRemove,
}: {
  siteSettings: SiteSettingsView
  connected: boolean
  checking: boolean
  problem?: string
  onSave: (apiKey: string) => void
  onRemove: () => void
}) {
  const [apiKey, setApiKey] = useState('')
  const keyId = useId()

  function save(event: FormEvent) {
    event.preventDefault()
    onSave(apiKey)
    setApiKey('')
  }

  return (
    <form
      aria-label="TMDB-Schlüssel"
      onSubmit={save}
      className="flex flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground"
    >
      <Label htmlFor={keyId} className="font-semibold">
        TMDB-API-Schlüssel
      </Label>
      <p className="text-sm text-muted-foreground">
        {siteSettings.tmdbApiKeySet
          ? 'TMDB-Schlüssel eingerichtet'
          : 'Kein TMDB-Schlüssel eingerichtet'}
      </p>
      <Input
        id={keyId}
        type="password"
        value={apiKey}
        onChange={(event) => setApiKey(event.target.value)}
        autoComplete="off"
      />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={checking || !connected}>
          Speichern
        </Button>
        {siteSettings.tmdbApiKeySet && (
          <Button type="button" variant="danger" disabled={!connected} onClick={onRemove}>
            Entfernen
          </Button>
        )}
      </div>
      {checking && (
        <p role="status" className="text-sm text-muted-foreground">
          TMDB prüft den Schlüssel …
        </p>
      )}
      {problem && <Problem>{problem}</Problem>}
    </form>
  )
}

// Any endpoint that speaks the OpenAI chat completions API: a hosted service or one on the
// server's own network. The key is never sent back; an empty field keeps the saved one.
function LanguageModelForm({
  siteSettings,
  connected,
  problem,
  onSave,
  onRemove,
}: {
  siteSettings: SiteSettingsView
  connected: boolean
  problem?: string
  onSave: (url: string, model: string, apiKey: string) => void
  onRemove: () => void
}) {
  const [url, setUrl] = useState(siteSettings.languageModelUrl ?? '')
  const [model, setModel] = useState(siteSettings.languageModelName ?? '')
  const [apiKey, setApiKey] = useState('')
  const urlId = useId()
  const modelId = useId()
  const keyId = useId()

  function save(event: FormEvent) {
    event.preventDefault()
    onSave(url.trim(), model.trim(), apiKey)
    setApiKey('')
  }

  return (
    <form
      aria-label="Sprachmodell"
      onSubmit={save}
      className="flex flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground"
    >
      <p className="font-semibold">Sprachmodell für KI-Bots</p>
      <p className="text-sm text-muted-foreground">
        {siteSettings.languageModelUrl
          ? `Eingerichtet: ${siteSettings.languageModelName} bei ${siteSettings.languageModelUrl}`
          : 'Kein Sprachmodell eingerichtet. Jeder Dienst mit OpenAI-kompatibler Schnittstelle passt, auch ein eigener wie Ollama.'}
      </p>
      <Label htmlFor={urlId}>Adresse</Label>
      <Input
        id={urlId}
        type="url"
        placeholder="https://api.openai.com/v1"
        value={url}
        onChange={(event) => setUrl(event.target.value)}
        autoComplete="off"
      />
      <Label htmlFor={modelId}>Modell</Label>
      <Input
        id={modelId}
        placeholder="gpt-4o-mini"
        value={model}
        onChange={(event) => setModel(event.target.value)}
        autoComplete="off"
      />
      <Label htmlFor={keyId}>API-Schlüssel</Label>
      <Input
        id={keyId}
        type="password"
        placeholder={siteSettings.languageModelKeySet ? 'bleibt, wenn leer' : 'optional'}
        value={apiKey}
        onChange={(event) => setApiKey(event.target.value)}
        autoComplete="off"
      />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" aria-label="Sprachmodell speichern" disabled={!connected}>
          Speichern
        </Button>
        {siteSettings.languageModelUrl && (
          <Button
            type="button"
            variant="danger"
            aria-label="Sprachmodell entfernen"
            disabled={!connected}
            onClick={onRemove}
          >
            Entfernen
          </Button>
        )}
      </div>
      {problem && <Problem>{problem}</Problem>}
    </form>
  )
}
