import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { CheckStatus, Team, WordRoundCell, WordRoundView } from '@/generated/messages'
import { onLargeScreen } from '@/test/largeScreen'
import { wordRound } from './wordRound'
import { WordRoundPhoneView } from './WordRoundPhoneView'

const WRITING_M: WordRoundView = {
  turnNumber: 2,
  turnCount: 3,
  phase: 'writing',
  letter: 'M',
  categories: ['Stadt', 'Land', 'Fluss'],
  players: [
    { nickname: 'Anna', team: 'RED', filled: 2, points: 0 },
    { nickname: 'Ben', team: 'RED', filled: 0, points: 0 },
    { nickname: 'Carla', team: 'BLUE', filled: 3, points: 0 },
    { nickname: 'Dirk', team: 'BLUE', filled: 1, points: 0 },
  ],
  ownSheet: ['München', 'Marokko', ''],
  stoppedBy: null,
  table: [],
  turnPoints: {},
  roundPoints: { RED: 13, BLUE: 23 },
  ownVotes: [],
  done: [],
}

const ALL_FILLED: WordRoundView = { ...WRITING_M, ownSheet: ['München', 'Marokko', 'Main'] }

const CHECKING_B: WordRoundView = seenBy('Anna', {
  turnNumber: 1,
  turnCount: 3,
  phase: 'checking',
  letter: 'B',
  categories: ['Stadt', 'Land', 'Fluss'],
  players: [
    { nickname: 'Anna', team: 'RED', filled: 2, points: 10 },
    { nickname: 'Ben', team: 'RED', filled: 2, points: 15 },
    { nickname: 'Carla', team: 'BLUE', filled: 3, points: 35 },
    { nickname: 'Dirk', team: 'BLUE', filled: 2, points: 20 },
  ],
  ownSheet: ['Berlin', 'Belgien', ''],
  stoppedBy: 'Carla',
  table: [
    {
      category: 'Stadt',
      cells: [
        cell(1, 'Anna', 'RED', 'Berlin', 1, 'LISTED', 5),
        cell(2, 'Ben', 'RED', 'Berlin', 1, 'LISTED', 5),
        cell(3, 'Carla', 'BLUE', 'Bonn', 2, 'LISTED', 10),
      ],
      likely: ['Bremen', 'Bochum'],
    },
    {
      category: 'Land',
      cells: [
        cell(4, 'Anna', 'RED', 'Belgien', 1, 'LISTED', 5),
        cell(5, 'Ben', 'RED', 'Brasilien', 2, 'LISTED', 10),
        cell(6, 'Carla', 'BLUE', 'Belgien', 1, 'LISTED', 5),
        cell(7, 'Dirk', 'BLUE', 'Bulgarien', 3, 'LISTED', 10),
      ],
      likely: ['Bosnien'],
    },
    {
      category: 'Fluss',
      cells: [
        cell(8, 'Carla', 'BLUE', 'Bode', 1, 'LISTED', 10),
        cell(9, 'Dirk', 'BLUE', 'Bever', 2, 'UNKNOWN', 10),
      ],
      likely: [],
    },
  ],
  turnPoints: { RED: 13, BLUE: 28 },
  roundPoints: {},
  ownVotes: [],
  done: [],
})

const SHOWING_B: WordRoundView = {
  ...CHECKING_B,
  phase: 'showing',
  players: [
    { nickname: 'Anna', team: 'RED', filled: 2, points: 10 },
    { nickname: 'Ben', team: 'RED', filled: 2, points: 15 },
    { nickname: 'Carla', team: 'BLUE', filled: 3, points: 35 },
    { nickname: 'Dirk', team: 'BLUE', filled: 2, points: 10 },
  ],
  turnPoints: { RED: 13, BLUE: 23 },
  roundPoints: { RED: 13, BLUE: 23 },
}

const BENS_CHECKING: WordRoundView = seenBy('Ben', {
  ...CHECKING_B,
  ownSheet: ['Berlin', 'Brasilien', ''],
})

const DIRKS_CHECKING: WordRoundView = seenBy('Dirk', {
  ...CHECKING_B,
  ownSheet: ['', 'Bulgarien', 'Bever'],
})

function withBever(bever: Partial<WordRoundCell>, view: WordRoundView = CHECKING_B): WordRoundView {
  const [stadt, land, fluss] = view.table
  return {
    ...view,
    table: [stadt, land, { ...fluss, cells: [fluss.cells[0], { ...fluss.cells[1], ...bever }] }],
  }
}

function annaWroteBeverToo(view: WordRoundView): WordRoundView {
  const [stadt, land, fluss] = view.table
  const annasBever = { ...cell(10, 'Anna', 'RED', 'Bever', 2, 'UNKNOWN', 5), own: true }
  return {
    ...view,
    ownSheet: ['Berlin', 'Belgien', 'Bever'],
    table: [
      stadt,
      land,
      { ...fluss, cells: [fluss.cells[0], annasBever, ...fluss.cells.slice(1)] },
    ],
  }
}

function cell(
  number: number,
  nickname: string,
  team: Team,
  text: string,
  group: number,
  status: CheckStatus,
  points: number,
): WordRoundCell {
  return { number, nickname, team, text, group, status, valid: 0, invalid: 0, points, own: false }
}

function seenBy(viewer: string, view: WordRoundView): WordRoundView {
  return {
    ...view,
    table: view.table.map((row) => ({
      ...row,
      cells: row.cells.map((cell) => ({ ...cell, own: cell.nickname === viewer })),
    })),
  }
}

// A phone shows one category at a time.
function cellsOf(category: string) {
  while (!screen.queryByRole('list', { name: category })) {
    fireEvent.click(screen.getByRole('button', { name: 'Nächste Seite' }))
  }
  return within(screen.getByRole('list', { name: category })).getAllByRole('listitem')
}

describe('WordRoundPhoneView', () => {
  it('shows Anna in the second of 3 turns with M the letter, the turn, a field per category with her saved words, Stopp and the progress of the others', () => {
    render(<WordRoundPhoneView content={WRITING_M} allowedActions={['SUGGEST']} act={vi.fn()} />)

    expect(screen.getByText('M')).toBeVisible()
    expect(wordRound.taskPanel!.progress!(WRITING_M)).toBe('Durchgang 2 von 3')
    expect(screen.getByRole('textbox', { name: 'Stadt' })).toHaveValue('München')
    expect(screen.getByRole('textbox', { name: 'Land' })).toHaveValue('Marokko')
    expect(screen.getByRole('textbox', { name: 'Fluss' })).toHaveValue('')
    expect(screen.getByRole('button', { name: 'Stopp' })).toBeVisible()
    expect(
      within(screen.getByRole('list', { name: 'Fortschritt' }))
        .getAllByRole('listitem')
        .map((player) => player.textContent),
    ).toEqual(['Anna 2/3', 'Ben 0/3', 'Carla 3/3', 'Dirk 1/3'])
  })

  it('sends a word for its category once Anna leaves the field', async () => {
    const user = userEvent.setup()
    const act = vi.fn()
    render(<WordRoundPhoneView content={WRITING_M} allowedActions={['SUGGEST']} act={act} />)

    await user.type(screen.getByRole('textbox', { name: 'Fluss' }), 'Main')
    await user.tab()

    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { choice: 2, text: 'Main' })
  })

  it('sends nothing when Anna leaves a field without changing its saved word', async () => {
    const user = userEvent.setup()
    const act = vi.fn()
    render(<WordRoundPhoneView content={WRITING_M} allowedActions={['SUGGEST']} act={act} />)

    await user.click(screen.getByRole('textbox', { name: 'Stadt' }))
    await user.click(screen.getByRole('textbox', { name: 'Fluss' }))
    await user.tab()

    expect(act).not.toHaveBeenCalled()
  })

  it('sends a word once when Anna presses Enter and then leaves the field', async () => {
    const user = userEvent.setup()
    const act = vi.fn()
    render(<WordRoundPhoneView content={WRITING_M} allowedActions={['SUGGEST']} act={act} />)

    await user.type(screen.getByRole('textbox', { name: 'Fluss' }), 'Main{Enter}')
    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { choice: 2, text: 'Main' })
    await user.tab()

    expect(act).toHaveBeenCalledOnce()
  })

  it('starts the next turn with empty fields', () => {
    const { rerender } = render(
      <WordRoundPhoneView content={WRITING_M} allowedActions={['SUGGEST']} act={vi.fn()} />,
    )

    rerender(
      <WordRoundPhoneView
        content={{ ...WRITING_M, turnNumber: 3, letter: 'S', ownSheet: ['', '', ''] }}
        allowedActions={['SUGGEST']}
        act={vi.fn()}
      />,
    )

    expect(screen.getByRole('textbox', { name: 'Stadt' })).toHaveValue('')
  })

  it('marks the fields whose word the server has saved with a check mark', () => {
    render(<WordRoundPhoneView content={WRITING_M} allowedActions={['SUGGEST']} act={vi.fn()} />)

    expect(screen.getByRole('textbox', { name: 'Stadt' })).toHaveAccessibleDescription(
      '✓ Gespeichert',
    )
    expect(screen.getByRole('textbox', { name: 'Land' })).toHaveAccessibleDescription(
      '✓ Gespeichert',
    )
    expect(screen.getByRole('textbox', { name: 'Fluss' })).not.toHaveAccessibleDescription()
  })

  it('marks a field as saved only while it shows the word the server has saved', async () => {
    const user = userEvent.setup()
    render(<WordRoundPhoneView content={WRITING_M} allowedActions={['SUGGEST']} act={vi.fn()} />)
    const stadt = screen.getByRole('textbox', { name: 'Stadt' })

    await user.type(stadt, 'er')
    expect(stadt).not.toHaveAccessibleDescription()

    await user.type(stadt, '{Backspace}{Backspace}')
    expect(stadt).toHaveAccessibleDescription('✓ Gespeichert')
  })

  it('shows Anna a rejected word at the field she sent it from and her saved word there again', async () => {
    const user = userEvent.setup()
    const { rerender } = render(
      <WordRoundPhoneView content={WRITING_M} allowedActions={['SUGGEST']} act={vi.fn()} />,
    )
    const stadt = screen.getByRole('textbox', { name: 'Stadt' })
    await user.clear(stadt)
    await user.type(stadt, 'Paris{Enter}')

    rerender(
      <WordRoundPhoneView
        content={WRITING_M}
        allowedActions={['SUGGEST']}
        act={vi.fn()}
        problem="Das Wort muss mit M beginnen."
      />,
    )

    expect(stadt).toHaveAccessibleDescription(
      expect.stringContaining('Das Wort muss mit M beginnen.'),
    )
    expect(stadt).toHaveValue('München')
    expect(screen.getByRole('textbox', { name: 'Land' })).toHaveAccessibleDescription(
      '✓ Gespeichert',
    )
  })

  it('sends nothing when Anna leaves the field that shows her saved word again after a rejection', async () => {
    const user = userEvent.setup()
    const act = vi.fn()
    const { rerender } = render(
      <WordRoundPhoneView content={WRITING_M} allowedActions={['SUGGEST']} act={act} />,
    )
    const stadt = screen.getByRole('textbox', { name: 'Stadt' })
    await user.clear(stadt)
    await user.type(stadt, 'Paris{Enter}')
    rerender(
      <WordRoundPhoneView
        content={WRITING_M}
        allowedActions={['SUGGEST']}
        act={act}
        problem="Das Wort muss mit M beginnen."
      />,
    )

    await user.tab()

    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { choice: 0, text: 'Paris' })
  })

  it('sends a word of 41 characters as typed and shows Anna that it is too long at its field', async () => {
    const user = userEvent.setup()
    const act = vi.fn()
    const { rerender } = render(
      <WordRoundPhoneView content={WRITING_M} allowedActions={['SUGGEST']} act={act} />,
    )
    const tooLong = 'M'.padEnd(41, 'a')
    const fluss = screen.getByRole('textbox', { name: 'Fluss' })
    await user.type(fluss, `${tooLong}{Enter}`)

    rerender(
      <WordRoundPhoneView
        content={WRITING_M}
        allowedActions={['SUGGEST']}
        act={act}
        problem="Die Antwort ist zu lang."
      />,
    )

    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { choice: 2, text: tooLong })
    expect(fluss).toHaveAccessibleDescription('Die Antwort ist zu lang.')
  })

  it('does not offer Anna Stopp while her field Fluss is empty', () => {
    render(<WordRoundPhoneView content={WRITING_M} allowedActions={['SUGGEST']} act={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Stopp' })).toBeDisabled()
  })

  it('sends Stopp once Anna has filled all her fields and presses it', async () => {
    const user = userEvent.setup()
    const act = vi.fn()
    render(<WordRoundPhoneView content={ALL_FILLED} allowedActions={['SUGGEST']} act={act} />)

    await user.click(screen.getByRole('button', { name: 'Stopp' }))

    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { text: 'stopp' })
  })

  it('shows a rejected Stopp at the Stopp button', async () => {
    const user = userEvent.setup()
    const { rerender } = render(
      <WordRoundPhoneView content={ALL_FILLED} allowedActions={['SUGGEST']} act={vi.fn()} />,
    )
    await user.click(screen.getByRole('button', { name: 'Stopp' }))

    rerender(
      <WordRoundPhoneView
        content={ALL_FILLED}
        allowedActions={['SUGGEST']}
        act={vi.fn()}
        problem="Es wurde schon Stopp gedrückt."
      />,
    )

    expect(screen.getByRole('button', { name: 'Stopp' })).toHaveAccessibleDescription(
      'Es wurde schon Stopp gedrückt.',
    )
  })

  it('shows „Stopp! Carla“ once Carla has pressed Stopp', () => {
    render(
      <WordRoundPhoneView
        content={{ ...ALL_FILLED, stoppedBy: 'Carla' }}
        allowedActions={['SUGGEST']}
        act={vi.fn()}
      />,
    )

    expect(screen.getByText('Stopp! Carla')).toBeVisible()
  })

  it('does not offer Anna Stopp once Carla has pressed it', () => {
    render(
      <WordRoundPhoneView
        content={{ ...ALL_FILLED, stoppedBy: 'Carla' }}
        allowedActions={['SUGGEST']}
        act={vi.fn()}
      />,
    )

    expect(screen.getByRole('button', { name: 'Stopp' })).toBeDisabled()
  })

  it('offers no field and no Stopp to a player who may not write in this round', () => {
    render(<WordRoundPhoneView content={ALL_FILLED} allowedActions={[]} act={vi.fn()} />)

    for (const field of screen.getAllByRole('textbox')) {
      expect(field).toBeDisabled()
    }
    expect(screen.getByRole('button', { name: 'Stopp' })).toBeDisabled()
  })

  it('shows every phone the table once the writing ends, with Berlin of Anna and Ben as the same answer for 5 points each, Bonn of Carla for 10 and likely answers nobody wrote', () => {
    render(<WordRoundPhoneView content={CHECKING_B} allowedActions={['SUGGEST']} act={vi.fn()} />)

    const stadt = cellsOf('Stadt')
    expect(stadt).toHaveLength(3)
    expect(stadt[0]).toHaveTextContent(/Anna.*Berlin.*gleiche Antwort.*5 P/)
    expect(stadt[1]).toHaveTextContent(/Ben.*Berlin.*gleiche Antwort.*5 P/)
    expect(stadt[2]).toHaveTextContent(/Carla.*Bonn.*10 P/)
    expect(stadt[2]).not.toHaveTextContent('gleiche Antwort')
    expect(screen.getByText('Auch möglich: Bremen, Bochum')).toBeVisible()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('shows a field from the word list as „in der Liste“ and an unknown one as „unbekannt“', () => {
    render(<WordRoundPhoneView content={CHECKING_B} allowedActions={['SUGGEST']} act={vi.fn()} />)

    const fluss = cellsOf('Fluss')
    expect(fluss[0]).toHaveTextContent(/Carla.*Bode.*in der Liste/)
    expect(fluss[1]).toHaveTextContent(/Dirk.*Bever.*unbekannt/)
  })

  it.each([
    ['LISTED', '✓ in der Liste'],
    ['UNKNOWN', '? unbekannt'],
    ['CHALLENGED', '⚖ angezweifelt'],
    ['ACCEPTED', '✓ gilt'],
    ['REJECTED', '✗ abgelehnt'],
  ] as const)('labels the check status %s on the phone as „%s“', (status, label) => {
    render(
      <WordRoundPhoneView
        content={withBever({ status })}
        allowedActions={['SUGGEST']}
        act={vi.fn()}
      />,
    )

    expect(within(cellsOf('Fluss')[1]).getByText(label)).toBeVisible()
  })

  it('offers Ben „Anzweifeln“ only at the unknown field Bever of Dirk and challenges it with „nein“', async () => {
    const user = userEvent.setup()
    const act = vi.fn()
    render(<WordRoundPhoneView content={BENS_CHECKING} allowedActions={['SUGGEST']} act={act} />)

    expect(screen.queryByRole('button', { name: 'Anzweifeln' })).toBeNull()
    const fluss = cellsOf('Fluss')
    expect(screen.getAllByRole('button', { name: 'Anzweifeln' })).toHaveLength(1)
    await user.click(within(fluss[1]).getByRole('button', { name: 'Anzweifeln' }))

    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { choice: 9, text: 'nein' })
  })

  it('does not offer Dirk to challenge his own unknown field Bever', () => {
    render(
      <WordRoundPhoneView content={DIRKS_CHECKING} allowedActions={['SUGGEST']} act={vi.fn()} />,
    )

    expect(cellsOf('Fluss')[1]).toHaveTextContent('Bever')
    expect(screen.queryByRole('button', { name: 'Anzweifeln' })).not.toBeInTheDocument()
  })

  it('offers Anna „Anzweifeln“ at the unknown field Bever of Dirk although she wrote Bever too', () => {
    render(
      <WordRoundPhoneView
        content={annaWroteBeverToo(withBever({}))}
        allowedActions={['SUGGEST']}
        act={vi.fn()}
      />,
    )

    expect(within(cellsOf('Fluss')[1]).queryByRole('button', { name: 'Anzweifeln' })).toBeNull()
    expect(within(cellsOf('Fluss')[2]).getByRole('button', { name: 'Anzweifeln' })).toBeVisible()
  })

  it('shows every phone the challenged field Bever with 0 votes „gilt“ and 1 vote „gilt nicht“', () => {
    render(
      <WordRoundPhoneView
        content={withBever({ status: 'CHALLENGED', invalid: 1 })}
        allowedActions={['SUGGEST']}
        act={vi.fn()}
      />,
    )

    expect(cellsOf('Fluss')[1]).toHaveTextContent(/Bever.*angezweifelt.*0 gilt · 1 gilt nicht/)
  })

  it('lets Anna vote „gilt“ on the challenged field Bever with thumbs up', async () => {
    const user = userEvent.setup()
    const act = vi.fn()
    render(
      <WordRoundPhoneView
        content={withBever({ status: 'CHALLENGED', invalid: 1 })}
        allowedActions={['SUGGEST']}
        act={act}
      />,
    )

    await user.click(within(cellsOf('Fluss')[1]).getByRole('button', { name: 'Gilt' }))

    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { choice: 9, text: 'ja' })
  })

  it('lets Anna vote „gilt nicht“ on the challenged field Bever with thumbs down', async () => {
    const user = userEvent.setup()
    const act = vi.fn()
    render(
      <WordRoundPhoneView
        content={withBever({ status: 'CHALLENGED', invalid: 1 })}
        allowedActions={['SUGGEST']}
        act={act}
      />,
    )

    await user.click(within(cellsOf('Fluss')[1]).getByRole('button', { name: 'Gilt nicht' }))

    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { choice: 9, text: 'nein' })
  })

  it('offers Dirk no vote on his own challenged field Bever', () => {
    render(
      <WordRoundPhoneView
        content={withBever({ status: 'CHALLENGED', invalid: 1 }, DIRKS_CHECKING)}
        allowedActions={['SUGGEST']}
        act={vi.fn()}
      />,
    )

    expect(screen.queryByRole('button', { name: 'Gilt' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Gilt nicht' })).not.toBeInTheDocument()
  })

  it('lets Anna vote on the challenged field Bever of Dirk although she wrote Bever too', () => {
    render(
      <WordRoundPhoneView
        content={annaWroteBeverToo(withBever({ status: 'CHALLENGED', invalid: 1 }))}
        allowedActions={['SUGGEST']}
        act={vi.fn()}
      />,
    )

    expect(within(cellsOf('Fluss')[2]).getByRole('button', { name: 'Gilt' })).toBeVisible()
    expect(within(cellsOf('Fluss')[2]).getByRole('button', { name: 'Gilt nicht' })).toBeVisible()
  })

  it('shows Anna her vote „gilt nicht“ on Bever and offers no second one', () => {
    render(
      <WordRoundPhoneView
        content={{
          ...withBever({ status: 'CHALLENGED', invalid: 2 }),
          ownVotes: [{ cell: 9, valid: false }],
        }}
        allowedActions={['SUGGEST']}
        act={vi.fn()}
      />,
    )

    expect(cellsOf('Fluss')[1]).toHaveTextContent('Deine Stimme: gilt nicht')
    expect(screen.queryByRole('button', { name: 'Gilt' })).not.toBeInTheDocument()
  })

  it('shows the field Bever rejected by 2 votes to 1 with 0 points', () => {
    render(
      <WordRoundPhoneView
        content={withBever({ status: 'REJECTED', valid: 1, invalid: 2, points: 0 })}
        allowedActions={['SUGGEST']}
        act={vi.fn()}
      />,
    )

    expect(cellsOf('Fluss')[1]).toHaveTextContent(/Bever.*✗ abgelehnt.*1 gilt · 2 gilt nicht.*0 P/)
  })

  it('shows the field Bever accepted at 1 vote to 1', () => {
    render(
      <WordRoundPhoneView
        content={withBever({ status: 'ACCEPTED', valid: 1, invalid: 1 })}
        allowedActions={['SUGGEST']}
        act={vi.fn()}
      />,
    )

    expect(cellsOf('Fluss')[1]).toHaveTextContent(/Bever.*✓ gilt.*1 gilt · 1 gilt nicht.*10 P/)
  })

  it('shows Ben a rejected challenge at the field he challenged', async () => {
    const user = userEvent.setup()
    const { rerender } = render(
      <WordRoundPhoneView content={BENS_CHECKING} allowedActions={['SUGGEST']} act={vi.fn()} />,
    )
    await user.click(within(cellsOf('Fluss')[1]).getByRole('button', { name: 'Anzweifeln' }))

    rerender(
      <WordRoundPhoneView
        content={BENS_CHECKING}
        allowedActions={['SUGGEST']}
        act={vi.fn()}
        problem="Dieses Wort steht in der Wortliste."
      />,
    )

    expect(within(cellsOf('Fluss')[1]).getByRole('alert')).toHaveTextContent(
      'Dieses Wort steht in der Wortliste.',
    )
  })

  it('reports Anna done with checking when she presses „Fertig“', async () => {
    const user = userEvent.setup()
    const act = vi.fn()
    render(<WordRoundPhoneView content={CHECKING_B} allowedActions={['SUGGEST']} act={act} />)

    await user.click(screen.getByRole('button', { name: 'Fertig' }))

    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { text: 'fertig' })
  })

  it('shows who has reported done with checking', () => {
    render(
      <WordRoundPhoneView
        content={{ ...CHECKING_B, done: ['Carla', 'Dirk'] }}
        allowedActions={['SUGGEST']}
        act={vi.fn()}
      />,
    )

    expect(screen.getByText('Fertig: Carla, Dirk')).toBeVisible()
  })

  it('leads a player from another category to the word that still needs their vote', async () => {
    const user = userEvent.setup()
    render(
      <WordRoundPhoneView
        content={withBever({ status: 'CHALLENGED', invalid: 1 }, BENS_CHECKING)}
        allowedActions={['SUGGEST']}
        act={vi.fn()}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Deine Stimme fehlt: Fluss' }))

    expect(screen.getByRole('list', { name: 'Fluss' })).toBeVisible()
    expect(screen.queryByRole('button', { name: /Deine Stimme fehlt/ })).toBeNull()
  })

  it('offers no challenge, no vote and no „Fertig“ to a player who may not check in this round', () => {
    render(
      <WordRoundPhoneView
        content={withBever({ status: 'CHALLENGED', invalid: 1 }, BENS_CHECKING)}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    expect(cellsOf('Fluss')[1]).toHaveTextContent('Bever')
    expect(
      screen.getAllByRole('button').map((button) => button.getAttribute('aria-label')),
    ).toEqual(['Vorige Seite', 'Nächste Seite'])
  })

  it('shows the points of every player and of both teams once the checking is over', () => {
    render(<WordRoundPhoneView content={SHOWING_B} allowedActions={[]} act={vi.fn()} />)

    expect(
      within(screen.getByRole('list', { name: 'Zwischenstand' }))
        .getAllByRole('listitem')
        .map((player) => player.textContent),
    ).toEqual(['Anna 10 P', 'Ben 15 P', 'Carla 35 P', 'Dirk 10 P'])
    expect(screen.getByText('Punkte im Durchgang: Rot 13 · Blau 23')).toBeVisible()
  })

  it('leaves the points of the round out while the second turn is written', () => {
    render(<WordRoundPhoneView content={WRITING_M} allowedActions={['SUGGEST']} act={vi.fn()} />)

    expect(screen.queryByText(/^Punkte dieser Runde/)).toBeNull()
  })

  it('says that the catalog had nothing to play when the round has no turn', () => {
    render(
      <WordRoundPhoneView
        content={{
          ...WRITING_M,
          turnNumber: 0,
          turnCount: 0,
          phase: 'over',
          letter: null,
          categories: [],
          ownSheet: [],
          roundPoints: {},
        }}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    expect(screen.getByText('Der Katalog hatte nichts für diese Runde.')).toBeVisible()
    expect(screen.queryByText(/Durchgang/)).not.toBeInTheDocument()
  })
})

describe('WordRoundPhoneView on a large screen', () => {
  beforeEach(onLargeScreen)
  afterEach(() => vi.unstubAllGlobals())

  it('shows all categories below each other with four players', () => {
    render(<WordRoundPhoneView content={CHECKING_B} allowedActions={['SUGGEST']} act={vi.fn()} />)

    for (const category of ['Stadt', 'Land', 'Fluss']) {
      expect(screen.getByRole('list', { name: category })).toBeVisible()
    }
    expect(screen.queryByRole('button', { name: 'Nächste Seite' })).toBeNull()
  })

  it('shows one category at a time with five players and leads to a word without the own vote', () => {
    const view = withBever({ status: 'CHALLENGED', invalid: 1 })
    render(
      <WordRoundPhoneView
        content={{
          ...view,
          players: [...view.players, { nickname: 'Emil', team: 'RED', filled: 0, points: 0 }],
        }}
        allowedActions={['SUGGEST']}
        act={vi.fn()}
      />,
    )

    expect(screen.getByRole('list', { name: 'Stadt' })).toBeVisible()
    expect(screen.queryByRole('list', { name: 'Land' })).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Deine Stimme fehlt: Fluss' }))

    expect(screen.getByRole('list', { name: 'Fluss' })).toBeVisible()
  })
})
