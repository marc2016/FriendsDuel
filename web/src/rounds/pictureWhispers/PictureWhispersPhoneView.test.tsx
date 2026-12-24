import { fireEvent, render, screen, within } from '@testing-library/react'
import type { PictureWhispersView, RoundAction, TeamView } from '@/generated/messages'
import {
  chainIn,
  CHOOSING,
  describing,
  drawing,
  FIVE_STEPS,
  PENGUIN,
  withVotes,
} from '@/rounds/pictureWhispers/fixtures'
import { PictureWhispersPhoneView } from '@/rounds/pictureWhispers/PictureWhispersPhoneView'

const WORK: RoundAction[] = ['DRAW', 'SUGGEST', 'ANSWER']
const SENTENCES = ['Ein Hai isst Zuckerwatte', PENGUIN, 'Eine Kuh springt Trampolin']

function show(content: PictureWhispersView, problem?: string) {
  const act = vi.fn()
  const view = render(
    <PictureWhispersPhoneView
      content={content}
      allowedActions={WORK}
      act={act}
      problem={problem}
    />,
  )
  return { act, ...view }
}

describe('picture whispers on the own device', () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    // jsdom does not scroll.
    Element.prototype.scrollIntoView = vi.fn()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('offers three sentences and sends the number of the chosen one', () => {
    const { act } = show({ ...CHOOSING, offer: { sentences: SENTENCES, chosen: null } })

    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual(SENTENCES)
    fireEvent.click(screen.getByRole('button', { name: PENGUIN }))

    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { choice: 2 })
  })

  it('shows the chosen sentence while the others still choose', () => {
    show({ ...CHOOSING, offer: { sentences: SENTENCES, chosen: 2 } })

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByText(PENGUIN)).toBeInTheDocument()
    expect(screen.queryByText(SENTENCES[0])).not.toBeInTheDocument()
    expect(
      screen.getByText('Gleich geht es weiter, die anderen sind noch dran.'),
    ).toBeInTheDocument()
  })

  it('shows Carla the sentence to draw, whose chain it is, and the tools', () => {
    show(drawing())

    expect(screen.getByText(PENGUIN)).toBeInTheDocument()
    expect(screen.getByText('Kette von Anna · Schritt 2 von 5')).toBeInTheDocument()
    expect(screen.getByText('Keine Buchstaben, keine Zahlen!')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Deine Zeichenfläche' })).toBeInTheDocument()
    expect(
      screen.getAllByRole('button').map((button) => button.textContent || button.ariaLabel),
    ).toEqual(['Schwarz', 'Rot', 'Blau', 'Grün', 'Gelb', 'Braun', 'Radierer', 'Zurück', 'Fertig'])
  })

  it('sends strokes, taking back and being done with the number of the pass', () => {
    const { act } = show(drawing({ ownStrokes: ['1:0:0a0b', '2:0:0c0d'] }))
    const pad = screen.getByRole('img', { name: 'Deine Zeichenfläche' })
    expect(pad).toHaveAttribute('data-strokes', '2')

    fireEvent.pointerDown(pad, { clientX: 0, clientY: 0 })
    fireEvent.pointerUp(pad)
    fireEvent.click(screen.getByRole('button', { name: 'Zurück' }))
    fireEvent.click(screen.getByRole('button', { name: 'Fertig' }))

    expect(act.mock.calls).toEqual([
      ['DRAW', { choice: 1, text: '3:0:0000' }],
      ['DRAW', { choice: 1, text: 'undo' }],
      ['DRAW', { choice: 1, text: 'done' }],
    ])
  })

  it('sends a running stroke only every 300 milliseconds, since everybody draws at once', () => {
    vi.useFakeTimers()
    const { act } = show(drawing())

    fireEvent.pointerDown(screen.getByRole('img', { name: 'Deine Zeichenfläche' }))
    vi.advanceTimersByTime(299)
    expect(act).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)

    expect(act).toHaveBeenCalledOnce()
  })

  it('leaves a stroke still running at the end of a pass out of the next picture', () => {
    vi.useFakeTimers()
    const act = vi.fn()
    const { rerender } = render(
      <PictureWhispersPhoneView content={drawing()} allowedActions={['DRAW']} act={act} />,
    )
    fireEvent.pointerDown(screen.getByRole('img', { name: 'Deine Zeichenfläche' }), {
      clientX: 0,
      clientY: 0,
    })

    rerender(
      <PictureWhispersPhoneView
        content={{ ...drawing(), passNumber: 2 }}
        allowedActions={['DRAW']}
        act={act}
      />,
    )
    vi.advanceTimersByTime(300)

    expect(act).not.toHaveBeenCalled()
  })

  it('shows the finished picture without any tools', () => {
    show(drawing({ ownStrokes: ['1:0:0a0b'], done: true }))

    expect(screen.getByRole('img', { name: 'Zeichnung' })).toHaveAttribute('data-strokes', '1')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(
      screen.getByText('Gleich geht es weiter, die anderen sind noch dran.'),
    ).toBeInTheDocument()
  })

  it('shows Ben the picture to describe and sends the finished description with the pass', () => {
    const { act } = show(describing())
    expect(screen.getByRole('img', { name: 'Zeichnung' })).toHaveAttribute('data-strokes', '1')
    expect(screen.getByText('Kette von Anna · Schritt 3 von 5')).toBeInTheDocument()
    expect(screen.getByText('Beschreib das Bild in einem Satz.')).toBeInTheDocument()
    const field = screen.getByRole('textbox', { name: 'Beschreibung' })
    expect(field).toHaveAttribute('maxLength', '80')

    fireEvent.change(field, { target: { value: 'Ein Kellner serviert Torte ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Fertig' }))

    expect(act).toHaveBeenCalledExactlyOnceWith('ANSWER', {
      choice: 2,
      text: 'Ein Kellner serviert Torte',
    })
  })

  it('sends what is typed as a draft at most every half second, without waiting for a pause', () => {
    vi.useFakeTimers()
    const { act } = show(describing())
    const field = screen.getByRole('textbox', { name: 'Beschreibung' })

    fireEvent.change(field, { target: { value: 'Ein' } })
    vi.advanceTimersByTime(300)
    fireEvent.change(field, { target: { value: 'Ein Kellner' } })
    expect(act).not.toHaveBeenCalled()
    vi.advanceTimersByTime(200)

    expect(act.mock.calls).toEqual([['SUGGEST', { choice: 2, text: 'Ein Kellner' }]])
  })

  it('tells the server without a text that everything was deleted again', () => {
    vi.useFakeTimers()
    const { act } = show(describing({ ownText: 'Ein Kellner' }))
    const field = screen.getByRole('textbox', { name: 'Beschreibung' })
    expect(field).toHaveValue('Ein Kellner')

    fireEvent.change(field, { target: { value: ' ' } })
    vi.advanceTimersByTime(500)

    expect(act.mock.calls).toEqual([['SUGGEST', { choice: 2 }]])
  })

  it('still tells the server of a deleted text if the empty field is sent in', () => {
    vi.useFakeTimers()
    const act = vi.fn()
    render(
      <PictureWhispersPhoneView
        content={describing({ ownText: 'Ein Kellner' })}
        allowedActions={['ANSWER', 'SUGGEST']}
        act={act}
      />,
    )
    fireEvent.change(screen.getByRole('textbox', { name: 'Beschreibung' }), {
      target: { value: '' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Fertig' }))
    vi.advanceTimersByTime(500)

    expect(act).toHaveBeenCalledWith('SUGGEST', { choice: 2 })
  })

  it('sends no draft any more once the description is sent in or the pass is over', () => {
    vi.useFakeTimers()
    const { act, unmount } = show(describing())
    const field = screen.getByRole('textbox', { name: 'Beschreibung' })

    fireEvent.change(field, { target: { value: 'Ein Kellner' } })
    fireEvent.click(screen.getByRole('button', { name: 'Fertig' }))
    vi.advanceTimersByTime(500)
    fireEvent.change(field, { target: { value: 'Ein Koch' } })
    unmount()
    vi.advanceTimersByTime(500)

    expect(act.mock.calls.map(([action]) => action)).toEqual(['ANSWER'])
  })

  it('starts with an empty field if the next pass is to describe again', () => {
    const { rerender } = show(describing())
    fireEvent.change(screen.getByRole('textbox', { name: 'Beschreibung' }), {
      target: { value: 'Ein Kellner' },
    })

    rerender(
      <PictureWhispersPhoneView
        content={{ ...describing(), passNumber: 3 }}
        allowedActions={WORK}
        act={vi.fn()}
      />,
    )

    expect(screen.getByRole('textbox', { name: 'Beschreibung' })).toHaveValue('')
  })

  it('shows the finished description without the field', () => {
    show(describing({ ownText: 'Ein Kellner', done: true }))

    expect(screen.getByText('Ein Kellner')).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('tells who joined in the middle of the round to wait, and everyone when it is over', () => {
    const { rerender } = show({ ...describing(), task: null })
    expect(screen.getByText('Die anderen zeichnen und schreiben gerade.')).toBeInTheDocument()

    rerender(
      <PictureWhispersPhoneView
        content={{ ...CHOOSING, phase: 'OVER' }}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    expect(screen.getByText('Die Stille Post ist angekommen.')).toBeInTheDocument()
  })

  it('speaks to the player by name', () => {
    const teams = [
      { id: 'BLUE', players: [{ nickname: 'Dennis' }, { nickname: 'Carla', self: true }] },
    ] as TeamView[]
    const { rerender } = render(
      <PictureWhispersPhoneView
        content={drawing()}
        allowedActions={WORK}
        act={vi.fn()}
        teams={teams}
      />,
    )
    expect(screen.getByText('Carla, zeichne:')).toBeInTheDocument()

    rerender(
      <PictureWhispersPhoneView
        content={describing()}
        allowedActions={WORK}
        act={vi.fn()}
        teams={teams}
      />,
    )

    expect(screen.getByText('Carla, was siehst du hier?')).toBeInTheDocument()
  })

  it('shows the chain as far as it has appeared, without the need for a television', () => {
    show(chainIn('SHOWING', { steps: FIVE_STEPS.slice(0, 2) }))

    expect(screen.getByRole('heading', { name: 'So hat sich der Satz verändert' })).toBeVisible()
    const steps = within(screen.getByRole('list', { name: 'Kette von Anna' })).getAllByRole(
      'listitem',
    )
    expect(steps).toHaveLength(2)
    expect(steps[0]).toHaveTextContent('Anna beginnt mitEin Pinguin bestellt Pizza')
    expect(within(steps[1]).getByRole('img', { name: 'Zeichnung' })).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('lets Carla vote for every step but the start sentence and their own', () => {
    const { act } = show(chainIn('VOTING', { ownStep: 2 }), 'Das ist dein eigener Schritt.')

    expect(screen.getAllByRole('button').map((button) => button.ariaLabel)).toEqual([
      'Schritt 3 von Ben wählen',
      'Schritt 4 von Dennis wählen',
      'Schritt 5 von Eva wählen',
    ])
    expect(screen.getAllByRole('listitem')[1]).toHaveTextContent('Dein Schritt')
    expect(screen.getByRole('alert')).toHaveTextContent('Das ist dein eigener Schritt.')
    fireEvent.click(screen.getByRole('button', { name: 'Schritt 4 von Dennis wählen' }))

    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { choice: 4 })
  })

  it('marks the own vote until everyone is done', () => {
    render(
      <PictureWhispersPhoneView
        content={chainIn('VOTING', { ownStep: 2, ownVote: 4 })}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    expect(screen.getAllByRole('listitem')[3]).toHaveTextContent('Deine Wahl')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(
      screen.getByText('Gleich geht es weiter, die anderen sind noch dran.'),
    ).toBeInTheDocument()
  })

  it('shows how many votes each step got and which got the most', () => {
    show(chainIn('RESULT', { ownStep: 2, ownVote: 4, steps: withVotes(0, 3, 0, 3, 0) }))

    const steps = screen.getAllByRole('listitem')
    expect(steps.map((step) => step.dataset.winner)).toEqual([
      undefined,
      'true',
      undefined,
      'true',
      undefined,
    ])
    expect(screen.getAllByText('3 Stimmen')).toHaveLength(2)
    expect(screen.queryByText('Deine Wahl')).not.toBeInTheDocument()
  })

  it('fills the wall of a large screen with the chain as on the television, to vote by a click', () => {
    vi.stubGlobal('matchMedia', () => ({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }))
    const { act, container } = show(chainIn('VOTING', { ownStep: 2 }))

    const wall = container.querySelector<HTMLElement>('.picture-on-wall')!
    expect(within(wall).getAllByRole('listitem')).toHaveLength(5)
    fireEvent.click(within(wall).getByRole('button', { name: 'Schritt 5 von Eva wählen' }))
    vi.unstubAllGlobals()

    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { choice: 5 })
  })

  it('scrolls to the step that has just appeared, and back to the start of the chain for the vote', () => {
    const scroll = vi.mocked(Element.prototype.scrollIntoView)
    const showing = (count: number) => (
      <PictureWhispersPhoneView
        content={chainIn('SHOWING', { steps: FIVE_STEPS.slice(0, count) })}
        allowedActions={[]}
        act={vi.fn()}
      />
    )

    const { rerender } = render(showing(2))
    rerender(showing(3))
    rerender(
      <PictureWhispersPhoneView content={chainIn('VOTING')} allowedActions={[]} act={vi.fn()} />,
    )

    const [second, third, chain, ...more] = scroll.mock.contexts
    expect(second).toHaveTextContent('Carla')
    expect(third).toHaveTextContent('Ben schreibtEin Kellner serviert Torte')
    expect(chain).toBe(screen.getByRole('list', { name: 'Kette von Anna' }))
    expect(more).toEqual([])
  })
})
