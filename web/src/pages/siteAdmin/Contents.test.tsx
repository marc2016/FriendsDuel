import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useSiteAdminConnection } from '@/connection/useSiteAdminConnection'
import type { ContentAddress } from '@/connection/useContentDesk'
import type {
  ContentCatalogView,
  ContentEntryView,
  ContentField,
  ServerMessageUnion,
} from '@/generated/messages'
import { FakeWebSocket } from '@/test/FakeWebSocket'
import { Contents } from './Contents'

const field = (
  name: string,
  label: string,
  kind: ContentField['kind'],
  more: Partial<ContentField> = {},
): ContentField => ({
  name,
  label,
  kind,
  optional: false,
  hint: null,
  options: [],
  fields: [],
  key: null,
  ...more,
})

const CATALOGS: ContentCatalogView[] = [
  {
    game: 'estimationDuel',
    name: 'Schätzduell',
    extendable: true,
    packs: [
      { id: 'deutschland', name: 'Deutschland in Zahlen' },
      { id: 'welt', name: 'Welt & Natur' },
    ],
    fields: [
      field('question', 'Frage', 'TEXT'),
      field('answer', 'Richtige Zahl', 'NUMBER'),
      field('latitude', 'Breitengrad', 'DECIMAL', { optional: true }),
      field('forms', 'Formen', 'LIST'),
      field('about', 'Ungefähr', 'SWITCH'),
      field('difficulty', 'Schwierigkeit', 'CHOICE', { options: ['leicht', 'schwer'] }),
    ],
  },
  {
    game: 'wordRound',
    name: 'Stadt, Land, Fluss',
    extendable: true,
    packs: [{ id: 'klassiker', name: 'Klassiker' }],
    fields: [
      field('letters', 'Buchstabe', 'GROUPS', {
        key: 'letter',
        fields: [
          field('letter', 'Buchstabe', 'CHOICE', { options: ['A', 'B', 'D'] }),
          field('entries', 'Wort', 'GROUPS', {
            fields: [field('text', 'Wort', 'LINE'), field('likely', 'Fällt ein', 'SWITCH')],
          }),
        ],
      }),
    ],
  },
  { game: 'countryOutlines', name: 'Ländersache', extendable: false, packs: [], fields: [] },
]

const ZUGSPITZE: ContentEntryView = {
  game: 'estimationDuel',
  entry: 'est-1',
  pack: 'deutschland',
  enabled: true,
  version: 'v1',
  content: {
    question: 'Wie hoch ist die Zugspitze?',
    answer: 2962,
    latitude: 47.42,
    forms: ['Berg', 'Gipfel'],
    about: false,
    difficulty: 'leicht',
  },
  problems: [],
}

const RIVERS: ContentEntryView = {
  game: 'wordRound',
  entry: 'fluss',
  pack: 'klassiker',
  enabled: true,
  version: 'w1',
  content: {
    letters: [
      { letter: 'A', entries: [{ id: 'a1', text: 'Aare', likely: true }] },
      { letter: 'B', entries: [{ id: 'b1', text: 'Bode', likely: false }] },
    ],
  },
  problems: [],
}

function Desk({ opened }: { opened?: ContentAddress }) {
  const admin = useSiteAdminConnection()
  // The area opens on a connection that already stands.
  if (!admin.content.catalogs) return null
  return (
    <Contents
      desk={admin.content}
      connected={admin.overviewCurrent}
      problem={admin.problem}
      onDismissProblem={admin.dismissProblem}
      opened={opened}
    />
  )
}

function receive(message: ServerMessageUnion) {
  act(() => FakeWebSocket.latest.receive(message))
}

function sentOf(type: string) {
  return FakeWebSocket.latest.sent.filter((sent) => (sent as { type: string }).type === type)
}

// The search that waits for a pause in typing may be sent at any moment, also right after another
// message. So a test never asks for the last message of all, but for the last one of its type.
function lastSentOf(type: string) {
  return sentOf(type).at(-1)
}

function openDesk(opened?: ContentAddress) {
  render(<Desk opened={opened} />)
  receive({ type: 'contentCatalogs', catalogs: CATALOGS })
  receive({
    type: 'contentResults',
    found: 1234,
    entries: [
      {
        game: 'estimationDuel',
        entry: 'est-1',
        pack: 'deutschland',
        title: 'Wie hoch ist die Zugspitze?',
        enabled: true,
        problems: [],
      },
      {
        game: 'wordRound',
        entry: 'fluss',
        pack: 'klassiker',
        title: 'Fluss',
        enabled: false,
        problems: ['Der Name fehlt.'],
      },
    ],
  })
}

async function openZugspitze() {
  openDesk()
  await userEvent.click(screen.getByRole('button', { name: /^Wie hoch ist die Zugspitze/ }))
  receive({ type: 'contentEntryShown', entry: ZUGSPITZE })
}

beforeEach(() => vi.stubGlobal('WebSocket', FakeWebSocket))
afterEach(() => vi.unstubAllGlobals())

describe('Contents', () => {
  it('lists what was found with game, pack and state, and asks for more', async () => {
    openDesk()

    expect(screen.getByRole('status')).toHaveTextContent('1.234 Einträge gefunden')
    const [first, second] = within(screen.getByRole('list', { name: 'Einträge' })).getAllByRole(
      'listitem',
    )
    expect(first).toHaveTextContent('Schätzduell · Deutschland in Zahlen')
    expect(within(first).getByRole('switch')).toBeChecked()
    expect(second).toHaveTextContent('Stadt, Land, Fluss · Klassiker · nicht spielbar')
    expect(within(second).getByRole('switch')).not.toBeChecked()

    await userEvent.click(screen.getByRole('button', { name: 'Mehr anzeigen' }))

    await waitFor(() =>
      expect(lastSentOf('searchContent')).toMatchObject({ type: 'searchContent', limit: 100 }),
    )
  })

  it('searches once typing pauses, by game, pack and state', async () => {
    openDesk()

    await userEvent.type(screen.getByRole('searchbox', { name: 'Suche' }), 'Berg')
    await userEvent.selectOptions(screen.getByLabelText('Spiel'), 'Schätzduell')
    await userEvent.selectOptions(screen.getByLabelText('Paket'), 'welt')
    await userEvent.selectOptions(screen.getByLabelText('Stand'), 'Ausgeschaltet')

    await waitFor(() =>
      expect(lastSentOf('searchContent')).toEqual({
        type: 'searchContent',
        text: 'Berg',
        game: 'estimationDuel',
        pack: 'welt',
        state: 'OFF',
        limit: 50,
      }),
    )
  })

  it('switches an entry off from the list and searches again once that is done', async () => {
    openDesk()
    await waitFor(() => expect(sentOf('searchContent')).toHaveLength(1))

    await userEvent.click(screen.getByRole('switch', { name: 'Wie hoch ist die Zugspitze?' }))

    expect(lastSentOf('switchContentEntry')).toEqual({
      type: 'switchContentEntry',
      game: 'estimationDuel',
      entry: 'est-1',
      enabled: false,
    })
    receive({ type: 'contentSaved', entry: { ...ZUGSPITZE, enabled: false } })
    await waitFor(() => expect(sentOf('searchContent')).toHaveLength(2))
  })

  it('corrects an entry with every kind of field and says that it is saved', async () => {
    await openZugspitze()
    expect(lastSentOf('openContentEntry')).toEqual({
      type: 'openContentEntry',
      game: 'estimationDuel',
      entry: 'est-1',
    })
    const form = within(screen.getByRole('form', { name: 'Eintrag bearbeiten' }))
    expect(form.getByLabelText('Breitengrad (freiwillig)')).toHaveValue('47,42')

    await userEvent.selectOptions(form.getByLabelText('Paket'), 'welt')
    fireEvent.change(form.getByLabelText('Richtige Zahl'), { target: { value: '2963' } })
    fireEvent.change(form.getByLabelText('Breitengrad (freiwillig)'), { target: { value: '47,5' } })
    fireEvent.change(form.getByLabelText('Formen'), { target: { value: 'Berg\n\nSpitze' } })
    await userEvent.click(form.getByLabelText('Ungefähr'))
    await userEvent.selectOptions(form.getByLabelText('Schwierigkeit'), 'schwer')
    await userEvent.click(form.getByRole('button', { name: 'Speichern' }))

    expect(lastSentOf('saveContentEntry')).toEqual({
      type: 'saveContentEntry',
      game: 'estimationDuel',
      entry: 'est-1',
      version: 'v1',
      pack: 'welt',
      content: {
        question: 'Wie hoch ist die Zugspitze?',
        answer: 2963,
        latitude: 47.5,
        forms: ['Berg', 'Spitze'],
        about: true,
        difficulty: 'schwer',
      },
    })
    receive({
      type: 'contentSaved',
      entry: { ...ZUGSPITZE, version: 'v2', content: { ...ZUGSPITZE.content, answer: 2963 } },
    })
    expect(screen.getByText('Gespeichert. Das gilt ab der nächsten Runde.')).toBeVisible()
    expect(screen.getByLabelText('Richtige Zahl')).toHaveValue('2963')
  })

  it('names what is wrong and keeps what was typed', async () => {
    await openZugspitze()
    fireEvent.change(screen.getByLabelText('Richtige Zahl'), { target: { value: 'viel' } })
    fireEvent.change(screen.getByLabelText('Breitengrad (freiwillig)'), { target: { value: '' } })
    await userEvent.click(screen.getByRole('button', { name: 'Speichern' }))
    expect(lastSentOf('saveContentEntry')).toMatchObject({
      content: { answer: 'viel', latitude: null },
    })

    receive({ type: 'contentNotSaved', problems: ['„Richtige Zahl“ braucht eine ganze Zahl.'] })

    expect(screen.getByRole('alert')).toHaveTextContent('„Richtige Zahl“ braucht eine ganze Zahl.')
    expect(screen.getByLabelText('Richtige Zahl')).toHaveValue('viel')

    receive({ type: 'rejected', message: 'Jemand hat diesen Eintrag inzwischen geändert.' })
    expect(screen.getByRole('alert')).toHaveTextContent('Jemand hat diesen Eintrag')
  })

  it('asks before it drops changes that are not saved', async () => {
    await openZugspitze()
    fireEvent.change(screen.getByLabelText('Richtige Zahl'), { target: { value: '1' } })

    await userEvent.click(screen.getByRole('button', { name: 'Zurück zur Liste' }))
    await userEvent.click(screen.getByRole('button', { name: 'Abbrechen' }))
    expect(screen.getByLabelText('Richtige Zahl')).toHaveValue('1')

    await userEvent.click(screen.getByRole('button', { name: 'Zurück zur Liste' }))
    await userEvent.click(screen.getByRole('button', { name: 'Ja, verwerfen' }))
    expect(screen.queryByRole('form')).not.toBeInTheDocument()
  })

  it('adds an entry to a game that can be extended and shows it afterwards', async () => {
    openDesk()
    await userEvent.click(screen.getByRole('button', { name: 'Neuer Eintrag' }))
    const games = screen.getByLabelText('Neuer Eintrag für')
    expect(within(games).queryByRole('option', { name: 'Ländersache' })).not.toBeInTheDocument()

    await userEvent.type(screen.getByLabelText('Frage'), 'Wie tief?')
    await userEvent.type(screen.getByLabelText('Richtige Zahl'), '7')
    await userEvent.click(screen.getByRole('button', { name: 'Eintrag anlegen' }))

    expect(lastSentOf('saveContentEntry')).toMatchObject({
      type: 'saveContentEntry',
      entry: null,
      version: null,
      pack: 'deutschland',
      content: { question: 'Wie tief?', answer: 7, forms: [], difficulty: 'leicht' },
    })
    receive({ type: 'contentSaved', entry: { ...ZUGSPITZE, entry: 'eigen-1' } })
    expect(screen.getByRole('form', { name: 'Eintrag bearbeiten' })).toHaveTextContent('eigen-1')

    await userEvent.click(screen.getByRole('switch', { name: 'Eingeschaltet' }))
    expect(lastSentOf('switchContentEntry')).toMatchObject({
      type: 'switchContentEntry',
      entry: 'eigen-1',
    })
  })

  it('starts with the entry it is opened on and sends only the letters that changed', async () => {
    openDesk({ game: 'wordRound', entry: 'fluss' })
    expect(sentOf('openContentEntry')).toEqual([
      { type: 'openContentEntry', game: 'wordRound', entry: 'fluss' },
    ])
    receive({ type: 'contentEntryShown', entry: RIVERS })

    await userEvent.click(screen.getByRole('button', { name: 'Buchstabe A (1)' }))
    const a = within(screen.getByRole('group', { name: 'Buchstabe A (1)' }))
    await userEvent.click(a.getByRole('button', { name: 'Wort ergänzen' }))
    const words = screen.getAllByLabelText('Wort')
    await userEvent.type(words.at(-1)!, 'Aller')
    await userEvent.click(screen.getByRole('button', { name: '+ D' }))
    await userEvent.click(screen.getByRole('button', { name: 'Speichern' }))

    expect(lastSentOf('saveContentEntry')).toMatchObject({
      content: {
        letters: [
          {
            letter: 'A',
            entries: [
              { id: 'a1', text: 'Aare', likely: true },
              { text: 'Aller', likely: false },
            ],
          },
          { letter: 'D', entries: [] },
        ],
      },
    })

    await userEvent.click(screen.getByRole('button', { name: 'Buchstabe D (0) entfernen' }))
    await userEvent.click(screen.getByRole('button', { name: 'Wort 1: Aare entfernen' }))
    await userEvent.click(screen.getByRole('button', { name: 'Speichern' }))
    expect(lastSentOf('saveContentEntry')).toMatchObject({
      content: { letters: [{ letter: 'A', entries: [{ text: 'Aller' }] }] },
    })
  })

  it('does not send more than the server takes at once', async () => {
    await openZugspitze()
    const before = FakeWebSocket.latest.sent.length
    fireEvent.change(screen.getByLabelText('Frage'), { target: { value: 'x'.repeat(8000) } })
    await userEvent.click(screen.getByRole('button', { name: 'Speichern' }))

    expect(screen.getByRole('alert')).toHaveTextContent('zu viele Änderungen auf einmal')
    expect(sentOf('saveContentEntry')).toHaveLength(0)
    expect(FakeWebSocket.latest.sent.length).toBeGreaterThanOrEqual(before)
  })
})
