import { useEffect, useId, useState } from 'react'
import { Problem } from '@/components/Problem'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { addressKey, type ContentAddress, type ContentDesk } from '@/connection/useContentDesk'
import type { ContentCatalogView, ContentState, ContentSummaryView } from '@/generated/messages'
import { cn } from '@/lib/utils'
import { ContentEditor } from '@/pages/siteAdmin/ContentEditor'
import { Confirmation, Notice, Section } from '@/pages/siteAdmin/parts'

const PAGE = 50
const TYPING_PAUSE_MILLIS = 300

const STATES: Record<ContentState, string> = {
  ALL: 'Alle',
  ON: 'Eingeschaltet',
  OFF: 'Ausgeschaltet',
  NOT_PLAYABLE: 'Nicht spielbar',
  OWN: 'Selbst angelegt',
}

/** What the form shows: an entry, or a new one for the game. */
type Edited = { game: string; entry?: string }

export function Contents({
  desk,
  connected,
  problem,
  opened,
  onDismissProblem,
}: {
  desk: ContentDesk
  connected: boolean
  problem?: string
  /** The entry to start with, such as one that a player reported. */
  opened?: ContentAddress
  onDismissProblem: () => void
}) {
  const { catalogs, results, saved, onShowCatalogs, onSearch, onOpen } = desk
  const [text, setText] = useState('')
  const [game, setGame] = useState<string>()
  const [pack, setPack] = useState<string>()
  const [state, setState] = useState<ContentState>('ALL')
  const [limit, setLimit] = useState(PAGE)
  const [edited, setEdited] = useState<Edited | undefined>(opened)
  const [changedForm, setChangedForm] = useState<string>()
  const [leavingFor, setLeavingFor] = useState<{ edited?: Edited }>()
  const [savedBefore, setSavedBefore] = useState(saved)
  const [showSaved, setShowSaved] = useState(false)
  // Counts what was opened, so that a new entry after a new one starts empty.
  const [visit, setVisit] = useState(0)
  const [firstOpened] = useState(opened)
  const ids = { text: useId(), game: useId(), pack: useId(), state: useId(), newGame: useId() }

  const entry =
    edited?.entry === undefined
      ? undefined
      : desk.entries[addressKey({ game: edited.game, entry: edited.entry })]
  // A new version of the entry starts the form anew.
  const form = edited && `${edited.game}/${edited.entry ?? ''}/${entry?.version ?? ''}`
  const changed = form !== undefined && form === changedForm
  const catalog = catalogs?.find((known) => known.game === edited?.game)

  if (saved !== savedBefore) {
    setSavedBefore(saved)
    if (saved && edited?.game === saved.game && (edited.entry ?? saved.entry) === saved.entry) {
      setShowSaved(true)
      setEdited(saved)
    }
  }

  useEffect(() => {
    if (connected) onShowCatalogs()
  }, [connected, onShowCatalogs])
  useEffect(() => {
    if (connected && firstOpened) onOpen(firstOpened)
  }, [connected, firstOpened, onOpen])
  useEffect(() => {
    if (!connected) return
    const search = setTimeout(
      () => onSearch({ text, game, pack, state, limit }),
      TYPING_PAUSE_MILLIS,
    )
    return () => clearTimeout(search)
  }, [connected, onSearch, text, game, pack, state, limit, saved])

  function edit(next?: Edited) {
    setLeavingFor(undefined)
    setChangedForm(undefined)
    setShowSaved(false)
    setEdited(next)
    setVisit(visit + 1)
    desk.onDismissProblems()
    onDismissProblem()
    if (next?.entry !== undefined) onOpen({ game: next.game, entry: next.entry })
  }
  function leaveFor(next?: Edited) {
    if (changed) setLeavingFor({ edited: next })
    else edit(next)
  }

  const extendable = catalogs?.filter((known) => known.extendable) ?? []
  const gameOfNew = extendable.find((known) => known.game === game) ?? extendable[0]
  const problems = [...(desk.problems ?? []), ...(problem ? [problem] : [])]

  return (
    <Section title="Inhalte">
      <div className="grid min-w-0 items-start gap-6 xl:grid-cols-2">
        <div className={cn('flex min-w-0 flex-col gap-4', edited && 'max-xl:hidden')}>
          <p className="text-muted-foreground">
            Fragen, Begriffe und Karten der Spiele. Änderungen gelten ab der nächsten Runde. Alles
            soll zu einem entspannten Abend passen: nichts über Krieg, Verbrechen und Katastrophen.
          </p>
          <div role="search" className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <Label htmlFor={ids.text}>Suche</Label>
              <Input
                id={ids.text}
                type="search"
                value={text}
                autoComplete="off"
                placeholder="Wort, Zahl oder Kennung"
                onChange={(event) => {
                  setText(event.target.value)
                  setLimit(PAGE)
                }}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={ids.game}>Spiel</Label>
              <NativeSelect
                id={ids.game}
                value={game ?? ''}
                onChange={(event) => {
                  setGame(event.target.value || undefined)
                  setPack(undefined)
                  setLimit(PAGE)
                }}
              >
                <option value="">Alle Spiele</option>
                {catalogs?.map((known) => (
                  <option key={known.game} value={known.game}>
                    {known.name}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={ids.state}>Stand</Label>
              <NativeSelect
                id={ids.state}
                value={state}
                onChange={(event) => {
                  setState(event.target.value as ContentState)
                  setLimit(PAGE)
                }}
              >
                {Object.entries(STATES).map(([value, name]) => (
                  <option key={value} value={value}>
                    {name}
                  </option>
                ))}
              </NativeSelect>
            </div>
            {game && (
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <Label htmlFor={ids.pack}>Paket</Label>
                <NativeSelect
                  id={ids.pack}
                  value={pack ?? ''}
                  onChange={(event) => {
                    setPack(event.target.value || undefined)
                    setLimit(PAGE)
                  }}
                >
                  <option value="">Alle Pakete</option>
                  {catalogs
                    ?.find((known) => known.game === game)
                    ?.packs.map(({ id, name }) => (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    ))}
                </NativeSelect>
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p role="status" className="tabular-nums">
              {results &&
                (results.found === 1
                  ? '1 Eintrag gefunden'
                  : `${results.found.toLocaleString('de-DE')} Einträge gefunden`)}
            </p>
            {gameOfNew && (
              <Button onClick={() => leaveFor({ game: gameOfNew.game })}>Neuer Eintrag</Button>
            )}
          </div>
          {!edited && problems.length > 0 && <Problem>{problems.join(' ')}</Problem>}
          {results && (
            <ul aria-label="Einträge" className="flex flex-col gap-2">
              {results.entries.map((found) => (
                <Found
                  key={addressKey(found)}
                  found={found}
                  catalog={catalogs?.find((known) => known.game === found.game)}
                  current={edited?.game === found.game && edited.entry === found.entry}
                  connected={connected}
                  onOpen={() => leaveFor({ game: found.game, entry: found.entry })}
                  onSwitch={(enabled) => desk.onSwitch(found, enabled)}
                />
              ))}
            </ul>
          )}
          {results && results.entries.length < results.found && (
            <Button
              variant="secondary"
              className="self-start"
              onClick={() => setLimit(limit + PAGE)}
            >
              Mehr anzeigen
            </Button>
          )}
        </div>
        {edited && (
          <div className="flex min-w-0 flex-col gap-4 xl:sticky xl:top-8 xl:max-h-[calc(100dvh-4rem)] xl:overflow-y-auto">
            {leavingFor ? (
              <Confirmation
                question="Die Änderungen sind noch nicht gespeichert. Trotzdem verlassen?"
                confirm="Ja, verwerfen"
                onConfirm={() => edit(leavingFor.edited)}
                onCancel={() => setLeavingFor(undefined)}
              />
            ) : (
              <Button variant="secondary" className="self-start" onClick={() => leaveFor()}>
                Zurück zur Liste
              </Button>
            )}
            {showSaved && !changed && problems.length === 0 && (
              <Notice>Gespeichert. Das gilt ab der nächsten Runde.</Notice>
            )}
            {edited.entry === undefined && (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor={ids.newGame}>Neuer Eintrag für</Label>
                <NativeSelect
                  id={ids.newGame}
                  value={edited.game}
                  onChange={(event) => leaveFor({ game: event.target.value })}
                >
                  {extendable.map((known) => (
                    <option key={known.game} value={known.game}>
                      {known.name}
                    </option>
                  ))}
                </NativeSelect>
              </div>
            )}
            {catalog && (entry || edited.entry === undefined) ? (
              <ContentEditor
                key={`${form} ${visit}`}
                catalog={catalog}
                entry={entry}
                firstPack={edited.game === game ? pack : undefined}
                connected={connected}
                problems={problems}
                onChanged={() => setChangedForm(form)}
                onSave={(packOfEntry, content) =>
                  desk.onSave({
                    game: edited.game,
                    entry: edited.entry,
                    version: entry?.version,
                    pack: packOfEntry,
                    content,
                  })
                }
                onSwitch={(enabled) => entry && desk.onSwitch(entry, enabled)}
              />
            ) : (
              problems.length > 0 && <Problem>{problems.join(' ')}</Problem>
            )}
          </div>
        )}
      </div>
    </Section>
  )
}

function Found({
  found,
  catalog,
  current,
  connected,
  onOpen,
  onSwitch,
}: {
  found: ContentSummaryView
  catalog?: ContentCatalogView
  current: boolean
  connected: boolean
  onOpen: () => void
  onSwitch: (enabled: boolean) => void
}) {
  const titleId = useId()
  const pack = catalog?.packs.find(({ id }) => id === found.pack)?.name
  return (
    <li
      className={cn(
        'flex min-w-0 items-center gap-3 border bg-card p-3 text-card-foreground',
        current && 'border-primary',
      )}
    >
      <button
        type="button"
        aria-current={current || undefined}
        onClick={onOpen}
        className="flex min-w-0 flex-1 flex-col gap-1 text-left outline-none hover:brightness-110 focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span id={titleId} className="font-semibold break-words">
          {found.title}
        </span>
        <span className="text-sm break-words text-muted-foreground">
          {[catalog?.name, pack, found.problems.length > 0 && 'nicht spielbar']
            .filter(Boolean)
            .join(' · ')}
        </span>
      </button>
      <Button
        role="switch"
        aria-checked={found.enabled}
        aria-labelledby={titleId}
        variant="secondary"
        disabled={!connected}
        onClick={() => onSwitch(!found.enabled)}
      >
        {found.enabled ? 'An' : 'Aus'}
      </Button>
    </li>
  )
}
