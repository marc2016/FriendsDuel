import { useCallback, useMemo, useState } from 'react'
import type {
  ClientMessageUnion,
  ContentCatalogView,
  ContentEntryView,
  ContentResults,
  ContentState,
  ServerMessageUnion,
} from '@/generated/messages'

/** Where an entry is found: its round type and its own id. Both never change. */
export type ContentAddress = { game: string; entry: string }

export type ContentSearch = {
  text: string
  game?: string
  pack?: string
  state: ContentState
  limit: number
}

export type ContentToSave = {
  game: string
  /** Missing for a new entry. */
  entry?: string
  version?: string
  pack: string
  content: Record<string, unknown>
}

type Held = {
  catalogs?: ContentCatalogView[]
  results?: ContentResults
  /** Every entry shown so far by its address, as it was last seen. */
  entries: Record<string, ContentEntryView>
  /** The answer to the latest change, a new object each time. */
  saved?: ContentAddress
  /** Why the latest change was not saved. */
  problems?: string[]
}

export type ContentControls = {
  onShowCatalogs: () => void
  onSearch: (search: ContentSearch) => void
  onOpen: (address: ContentAddress) => void
  onSwitch: (address: ContentAddress, enabled: boolean) => void
  onSave: (entry: ContentToSave) => void
  onDismissProblems: () => void
}

export type ContentDesk = Held & ContentControls

const NOTHING: Held = { entries: {} }

// The server closes the connection on a longer message.
const LONGEST_MESSAGE = 8000

export function addressKey({ game, entry }: ContentAddress) {
  return `${game}/${entry}`
}

/** What the site admin was shown of the content of the games. */
export function useHeldContent() {
  const [held, setHeld] = useState(NOTHING)

  const receive = useCallback((message: ServerMessageUnion) => {
    if (message.type === 'contentCatalogs') {
      setHeld((before) => ({ ...before, catalogs: message.catalogs }))
    } else if (message.type === 'contentResults') {
      setHeld((before) => ({ ...before, results: message }))
    } else if (message.type === 'contentEntryShown' || message.type === 'contentSaved') {
      const { game, entry } = message.entry
      setHeld((before) => ({
        ...before,
        entries: { ...before.entries, [addressKey({ game, entry })]: message.entry },
        saved: message.type === 'contentSaved' ? { game, entry } : before.saved,
        problems: undefined,
      }))
    } else if (message.type === 'contentNotSaved') {
      setHeld((before) => ({ ...before, problems: message.problems }))
    }
  }, [])
  const forget = useCallback(() => setHeld(NOTHING), [])
  const showProblems = useCallback(
    (problems?: string[]) => setHeld((before) => ({ ...before, problems })),
    [],
  )
  return { held, receive, forget, showProblems }
}

export function useContentDesk(
  { held, showProblems }: Pick<ReturnType<typeof useHeldContent>, 'held' | 'showProblems'>,
  send: (message: ClientMessageUnion) => void,
  refresh: (message: ClientMessageUnion) => void,
): ContentDesk {
  const controls = useMemo<ContentControls>(
    () => ({
      onShowCatalogs: () => refresh({ type: 'showContentCatalogs' }),
      onSearch: ({ text, game, pack, state, limit }) =>
        refresh({
          type: 'searchContent',
          text,
          game: game ?? null,
          pack: pack ?? null,
          state,
          limit,
        }),
      onOpen: ({ game, entry }) => {
        showProblems(undefined)
        send({ type: 'openContentEntry', game, entry })
      },
      onSwitch: ({ game, entry }, enabled) =>
        send({ type: 'switchContentEntry', game, entry, enabled }),
      onSave: ({ game, entry, version, pack, content }) => {
        const message: ClientMessageUnion = {
          type: 'saveContentEntry',
          game,
          entry: entry ?? null,
          version: version ?? null,
          pack,
          content,
        }
        if (JSON.stringify(message).length > LONGEST_MESSAGE) {
          showProblems(['Das sind zu viele Änderungen auf einmal. Speichere sie in Teilen.'])
          return
        }
        showProblems(undefined)
        send(message)
      },
      onDismissProblems: () => showProblems(undefined),
    }),
    [send, refresh, showProblems],
  )
  return { ...held, ...controls }
}
