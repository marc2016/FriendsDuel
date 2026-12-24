import { render, screen, within } from '@testing-library/react'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import type {
  CheckStatus,
  Team,
  WordRoundCell,
  WordRoundEffectUnion,
  WordRoundView,
} from '@/generated/messages'
import { wordRound } from './wordRound'

const WRITING_M: WordRoundView = {
  turnNumber: 2,
  turnCount: 3,
  phase: 'writing',
  letter: 'M',
  categories: ['Stadt', 'Land', 'Fluss'],
  players: [
    { nickname: 'Anna', team: 'RED', filled: 3, points: 0 },
    { nickname: 'Ben', team: 'RED', filled: 0, points: 0 },
    { nickname: 'Carla', team: 'BLUE', filled: 2, points: 0 },
    { nickname: 'Dirk', team: 'BLUE', filled: 1, points: 0 },
  ],
  ownSheet: [],
  stoppedBy: null,
  table: [],
  turnPoints: {},
  roundPoints: { RED: 13, BLUE: 23 },
  ownVotes: [],
  done: [],
}

const CHECKING_B: WordRoundView = {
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
  ownSheet: [],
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
}

function cell(
  number: number,
  nickname: string,
  team: Team,
  text: string,
  group: number,
  status: CheckStatus,
  points: number,
  votes: Partial<Pick<WordRoundCell, 'valid' | 'invalid'>> = {},
): WordRoundCell {
  return {
    number,
    nickname,
    team,
    text,
    group,
    status,
    valid: votes.valid ?? 0,
    invalid: votes.invalid ?? 0,
    points,
    own: false,
  }
}

function cellOf(category: string, column: string) {
  const columns = screen.getAllByRole('columnheader').map((header) => header.textContent)
  const row = screen.getByRole('rowheader', { name: category }).closest('[role="row"]')!
  return within(row as HTMLElement).getAllByRole('cell')[columns.indexOf(column) - 1]
}

function effect(content: WordRoundEffectUnion, id = 1): NumberedShowMoment {
  return { id, moment: { type: 'roundEffect', roundType: 'wordRound', effect: content } }
}

function renderTv(content: WordRoundView, moments: NumberedShowMoment[] = []) {
  return render(
    <ShowMomentsContext value={moments}>
      <wordRound.SpectatorView content={content} />
    </ShowMomentsContext>,
  )
}

describe('Stadt, Land, Fluss on the main screen', () => {
  it('shows the categories of the turn while the players write', () => {
    renderTv(WRITING_M)

    expect(
      within(screen.getByRole('list', { name: 'Kategorien' }))
        .getAllByRole('listitem')
        .map((category) => category.textContent),
    ).toEqual(['Stadt', 'Land', 'Fluss'])
  })

  it('shows every player in the colour of the team with the number of filled fields', () => {
    renderTv(WRITING_M)

    const players = within(screen.getByRole('list', { name: 'Fortschritt' })).getAllByRole(
      'listitem',
    )
    expect(players.map((player) => player.textContent)).toEqual([
      'Anna 3/3',
      'Ben 0/3',
      'Carla 2/3',
      'Dirk 1/3',
    ])
    expect(players.map((player) => player.dataset.team)).toEqual(['RED', 'RED', 'BLUE', 'BLUE'])
  })

  it('writes the progress large with up to 4 players and smaller with more', () => {
    const { rerender } = renderTv(WRITING_M)
    expect(screen.getByRole('list', { name: 'Fortschritt' })).toHaveClass('text-round-tile')

    rerender(
      <wordRound.SpectatorView
        content={{ ...WRITING_M, players: withPlayers(10, WRITING_M.categories).players }}
      />,
    )

    expect(screen.getByRole('list', { name: 'Fortschritt' })).toHaveClass('text-round-caption')
  })

  it('shows a banner with who pressed stop once someone has', () => {
    const { rerender } = renderTv(WRITING_M)
    expect(screen.queryByText(/Stopp!/)).not.toBeInTheDocument()

    rerender(<wordRound.SpectatorView content={{ ...WRITING_M, stoppedBy: 'Carla' }} />)

    expect(screen.getByText('Stopp! Carla')).toBeVisible()
  })

  it('shows the table with the categories as rows and the players as columns, the same answers recognisable, and up to 3 likely answers nobody wrote', () => {
    renderTv(CHECKING_B)

    const table = screen.getByRole('table', { name: 'Auflösung' })
    const headers = within(table).getAllByRole('columnheader')
    expect(headers).toHaveLength(6)
    ;['Kategorie', 'Anna', 'Ben', 'Carla', 'Dirk', 'Auch möglich'].forEach((name, column) =>
      expect(headers[column]).toHaveAccessibleName(name),
    )
    expect(
      within(table)
        .getAllByRole('rowheader')
        .map((header) => header.textContent),
    ).toEqual(['Stadt', 'Land', 'Fluss', 'Punkte'])
    expect(cellOf('Stadt', 'Anna')).toHaveTextContent('Berlin')
    expect(cellOf('Stadt', 'Anna')).toHaveTextContent('gleiche Antwort')
    expect(cellOf('Stadt', 'Anna')).toHaveTextContent('5 P')
    expect(cellOf('Stadt', 'Ben')).toHaveTextContent('Berlin')
    expect(cellOf('Stadt', 'Ben')).toHaveTextContent('gleiche Antwort')
    expect(cellOf('Stadt', 'Ben')).toHaveTextContent('5 P')
    expect(cellOf('Stadt', 'Carla')).toHaveTextContent('Bonn')
    expect(cellOf('Stadt', 'Carla')).not.toHaveTextContent('gleiche Antwort')
    expect(cellOf('Stadt', 'Carla')).toHaveTextContent('10 P')
    expect(cellOf('Stadt', 'Auch möglich')).toHaveTextContent('Bremen, Bochum')
  })

  it('heads the category column with the letter of the turn alone, named „Kategorie“', () => {
    renderTv(CHECKING_B)

    const header = screen.getAllByRole('columnheader')[0]
    expect(header).toHaveTextContent(/^B$/)
    expect(header).toHaveAccessibleName('Kategorie')
  })

  it('puts the table in the centre once the writing is over, instead of the categories and the progress', () => {
    renderTv(CHECKING_B)

    expect(screen.getByRole('table', { name: 'Auflösung' })).toBeVisible()
    expect(screen.queryByRole('list', { name: 'Kategorien' })).not.toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Fortschritt' })).not.toBeInTheDocument()
    expect(screen.queryByText('Stopp! Carla')).not.toBeInTheDocument()
  })

  it.each([
    ['LISTED', '✓', 'in der Liste'],
    ['UNKNOWN', '?', 'unbekannt'],
    ['CHALLENGED', '⚖', 'angezweifelt'],
    ['ACCEPTED', '✓', 'gilt'],
    ['REJECTED', '✗', 'abgelehnt'],
  ] as const)('shows the check status %s as the sign %s, named „%s“', (status, sign, name) => {
    renderTv(withDirksRiver(cell(9, 'Dirk', 'BLUE', 'Bever', 2, status, 10)))

    expect(within(cellOf('Fluss', 'Dirk')).getByText(sign)).toHaveAttribute('aria-hidden')
    expect(within(cellOf('Fluss', 'Dirk')).getByText(name)).toHaveClass('sr-only')
  })

  it('shows the votes on a challenged field as numbers only', () => {
    renderTv(
      withDirksRiver(
        cell(9, 'Dirk', 'BLUE', 'Bever', 2, 'CHALLENGED', 10, { valid: 1, invalid: 2 }),
      ),
    )

    expect(cellOf('Fluss', 'Dirk')).toHaveTextContent('1 gilt · 2 gilt nicht')
  })

  it('shows the points of every player and of both teams once the turn is checked', () => {
    renderTv({ ...CHECKING_B, phase: 'showing' })

    expect(
      ['Anna', 'Ben', 'Carla', 'Dirk'].map((player) => cellOf('Punkte', player).textContent),
    ).toEqual(['10 P', '15 P', '35 P', '20 P'])
    expect(screen.getByText('Punkte im Durchgang: Rot 13 · Blau 28')).toBeVisible()
  })

  it('writes the table large with 2 players', () => {
    renderTv(withPlayers(2, CHECKING_B.categories))

    expect(screen.getAllByRole('columnheader')).toHaveLength(4)
    expect(screen.getByRole('table', { name: 'Auflösung' })).toHaveClass('text-round-tile')
  })

  it('shows every field of 10 players in 6 categories in smaller text', () => {
    const categories = ['Stadt', 'Land', 'Fluss', 'Beruf', 'Tier', 'Pflanze']
    renderTv(withPlayers(10, categories))

    expect(screen.getAllByRole('columnheader')).toHaveLength(12)
    expect(screen.getAllByRole('rowheader')).toHaveLength(7)
    expect(cellOf('Pflanze', 'Spieler 10')).toHaveTextContent('BPflanze9')
    expect(screen.getByRole('table', { name: 'Auflösung' })).toHaveClass('text-round-caption')
  })

  it('shows only the first likely answer per category with more than 4 players, so long answers still fit', () => {
    renderTv(withPlayers(10, ['Stadt']))

    expect(cellOf('Stadt', 'Auch möglich')).toHaveTextContent(/^Bremen$/)
  })

  it('spaces the letters of the row headers out with up to 4 players and not with more', () => {
    const { rerender } = renderTv(CHECKING_B)
    screen
      .getAllByRole('rowheader')
      .forEach((header) => expect(header).toHaveClass('tracking-wide'))

    rerender(<wordRound.SpectatorView content={withPlayers(10, CHECKING_B.categories)} />)

    screen
      .getAllByRole('rowheader')
      .forEach((header) => expect(header).not.toHaveClass('tracking-wide'))
  })

  it('writes the categories smaller on a wide wall with up to 4 players, so that a long one fits its low row', () => {
    const { rerender } = renderTv(withPlayers(4, ['Gegenstand im Haushalt']))
    screen
      .getAllByRole('rowheader')
      .forEach((header) =>
        expect(header).toHaveClass('wide-wall:text-[0.8em]', 'wide-wall:leading-none'),
      )

    rerender(<wordRound.SpectatorView content={withPlayers(10, ['Gegenstand im Haushalt'])} />)

    screen
      .getAllByRole('rowheader')
      .forEach((header) => expect(header).not.toHaveClass('wide-wall:text-[0.8em]'))
  })

  it('hyphenates the headers of the table as German words', () => {
    renderTv(withPlayers(10, ['Sportart', 'Gegenstand im Haushalt']))

    ;[...screen.getAllByRole('columnheader'), ...screen.getAllByRole('rowheader')].forEach(
      (header) => {
        expect(header).toHaveAttribute('lang', 'de')
        expect(header).toHaveClass('hyphens-auto')
      },
    )
  })

  it('gives the category column more room than the likely answers', () => {
    renderTv(CHECKING_B)

    const { style } = screen.getByRole('table', { name: 'Auflösung' })
    expect(style.getPropertyValue('--columns')).toBe(
      'minmax(0, 1.8fr) repeat(4, minmax(0, 1fr)) minmax(0, 1.6fr)',
    )
  })

  it('leaves out the likely answers on a narrow wall', () => {
    renderTv(CHECKING_B)

    const { style } = screen.getByRole('table', { name: 'Auflösung' })
    expect(style.getPropertyValue('--narrow-columns')).toBe(
      'minmax(0, 1.8fr) repeat(4, minmax(0, 1fr))',
    )
    expect(screen.getByRole('columnheader', { name: 'Auch möglich' })).toHaveClass(
      'narrow-wall:hidden',
    )
  })

  describe('show moments', () => {
    it('lets the progress of a player pop up as a field is filled', () => {
      renderTv(WRITING_M, [effect({ type: 'filled', player: 'Carla', filled: 2 })])

      const progress = within(screen.getByRole('list', { name: 'Fortschritt' }))
      expect(progress.getByText('Carla 2/3')).toHaveClass('motion-safe:animate-pop')
      expect(progress.getByText('Anna 3/3')).not.toHaveClass('motion-safe:animate-pop')
    })

    it('lets the stop banner pop up as someone presses stop', () => {
      renderTv({ ...WRITING_M, stoppedBy: 'Carla' }, [effect({ type: 'stopped', player: 'Carla' })])

      expect(screen.getByText('Stopp! Carla')).toHaveClass('motion-safe:animate-pop')
    })

    it('lets the table flip in as the writing ends', () => {
      renderTv(CHECKING_B, [effect({ type: 'revealed', letter: 'B' })])

      expect(screen.getByRole('table', { name: 'Auflösung' })).toHaveClass(
        'motion-safe:animate-flip-in',
      )
    })

    it('lets a field pop up as it is challenged', () => {
      renderTv(
        withDirksRiver(
          cell(9, 'Dirk', 'BLUE', 'Bever', 2, 'CHALLENGED', 10, { valid: 0, invalid: 1 }),
        ),
        [effect({ type: 'challenged', cell: 9 })],
      )

      expect(cellOf('Fluss', 'Dirk')).toHaveClass('motion-safe:animate-pop')
      expect(cellOf('Fluss', 'Carla')).not.toHaveClass('motion-safe:animate-pop')
    })

    it('lets a field pop up as the vote on it is decided', () => {
      renderTv(
        withDirksRiver(
          cell(9, 'Dirk', 'BLUE', 'Bever', 2, 'REJECTED', 0, { valid: 1, invalid: 2 }),
        ),
        [
          effect({ type: 'challenged', cell: 8 }, 1),
          effect({ type: 'decided', cell: 9, player: 'Dirk', valid: false }, 2),
        ],
      )

      expect(cellOf('Fluss', 'Dirk')).toHaveClass('motion-safe:animate-pop')
    })

    it('lets the points of the turn pop up as the turn is scored', () => {
      renderTv({ ...CHECKING_B, phase: 'showing' }, [
        effect({ type: 'scored', points: { RED: 13, BLUE: 28 } }),
      ])

      expect(screen.getByText('Punkte im Durchgang: Rot 13 · Blau 28')).toHaveClass(
        'motion-safe:animate-pop',
      )
    })
  })
})

function withDirksRiver(dirksRiver: WordRoundCell): WordRoundView {
  const [city, country, river] = CHECKING_B.table
  return {
    ...CHECKING_B,
    table: [city, country, { ...river, cells: [river.cells[0], dirksRiver] }],
  }
}

function withPlayers(count: number, categories: string[]): WordRoundView {
  const players = Array.from({ length: count }, (_, place) => ({
    nickname: `Spieler ${place + 1}`,
    team: (place % 2 === 0 ? 'RED' : 'BLUE') as Team,
    filled: categories.length,
    points: 10 * categories.length,
  }))
  return {
    ...CHECKING_B,
    categories,
    players,
    table: categories.map((category, row) => ({
      category,
      cells: players.map(({ nickname, team }, column) =>
        cell(
          row * count + column + 1,
          nickname,
          team,
          `B${category}${column}`,
          column + 1,
          'LISTED',
          10,
        ),
      ),
      likely: ['Bremen', 'Bochum', 'Bonn'],
    })),
  }
}
