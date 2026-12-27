import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Switch } from '@/components/ui/switch'
import type { ContentCatalogView, ContentEntryView } from '@/generated/messages'
import { CARD } from '@/pages/siteAdmin/card'
import { ContentFields } from '@/pages/siteAdmin/ContentFields'
import { contentOf, draftOf } from '@/pages/siteAdmin/contentDraft'

/** The form for one entry, or for a new one if no entry is given. */
export function ContentEditor({
  catalog,
  entry,
  firstPack,
  connected,
  problems,
  onChanged,
  onSave,
  onSwitch,
}: {
  catalog: ContentCatalogView
  entry?: ContentEntryView
  firstPack?: string
  connected: boolean
  problems: string[]
  onChanged: () => void
  onSave: (pack: string, content: Record<string, unknown>) => void
  onSwitch: (enabled: boolean) => void
}) {
  const [draft, setDraft] = useState(() => draftOf(catalog.fields, entry?.content ?? {}))
  const [pack, setPack] = useState(entry?.pack ?? firstPack ?? catalog.packs[0]?.id ?? '')
  const packId = useId()
  const enabledId = useId()
  const heading = useRef<HTMLHeadingElement>(null)

  // On a phone the form takes the place of the list, so the page starts at its top again.
  useEffect(() => heading.current?.focus(), [])

  function save(event: FormEvent) {
    event.preventDefault()
    onSave(pack, contentOf(catalog.fields, draft))
  }

  return (
    <form
      aria-label={entry ? 'Eintrag bearbeiten' : 'Neuer Eintrag'}
      onSubmit={save}
      className={`flex min-w-0 flex-col gap-4 ${CARD}`}
    >
      <div className="flex flex-col gap-1">
        <h3 ref={heading} tabIndex={-1} className="font-display text-xl break-words outline-none">
          {catalog.name}: {entry ? 'Eintrag bearbeiten' : 'Neuer Eintrag'}
        </h3>
        {entry && <p className="text-sm text-muted-foreground">{entry.entry}</p>}
      </div>
      {entry && entry.problems.length > 0 && (
        <p className="border border-gold p-3 text-sm">
          Das Spiel lässt diesen Eintrag aus: {entry.problems.join(' ')}
        </p>
      )}
      <div className="flex min-w-0 flex-col gap-1.5">
        <Label htmlFor={packId}>Paket</Label>
        <NativeSelect
          id={packId}
          value={pack}
          onChange={(event) => {
            setPack(event.target.value)
            onChanged()
          }}
        >
          {catalog.packs.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </NativeSelect>
      </div>
      <ContentFields
        fields={catalog.fields}
        draft={draft}
        onChange={(changed) => {
          setDraft(changed)
          onChanged()
        }}
      />
      {problems.length > 0 && <Problem>{problems.join(' ')}</Problem>}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Button type="submit" disabled={!connected}>
          {entry ? 'Speichern' : 'Eintrag anlegen'}
        </Button>
        {entry && (
          <div className="flex items-center gap-3">
            <Switch
              id={enabledId}
              checked={entry.enabled}
              disabled={!connected}
              onSwitch={onSwitch}
            />
            <Label htmlFor={enabledId}>Eingeschaltet</Label>
          </div>
        )}
      </div>
    </form>
  )
}
