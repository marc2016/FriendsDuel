import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { GamesSection } from '@/components/settings/GamesSection'
import { ADMIN_CHOOSES, NOT_RATED, ignoredSettingsControls } from '@/test/rooms'
import type {
  RoomView,
  SurveyBoardChoices,
  SurveyBoardEffectUnion,
  SurveyBoardSettings,
} from '@/generated/messages'
import type { RoundSettings } from '@/rounds/roundTypes'
import { ANY_AVATAR } from '@/test/rooms'
import { surveyBoard } from './surveyBoard'

const defaults: SurveyBoardSettings = {
  questions: 3,
  category: null,
  categoryName: null,
  boardSize: null,
  buzzSeconds: 15,
  faceoffAnswerSeconds: 25,
  turnSeconds: 40,
  stealSeconds: 60,
  stealEnabled: true,
}

const choices: SurveyBoardChoices = {
  categories: [
    { id: 'essen-trinken', name: 'Essen & Trinken' },
    { id: 'it', name: 'IT & Nerdkram' },
  ],
}

function renderSettingsFields(
  settings: SurveyBoardSettings = defaults,
  onChange: (settings: RoundSettings) => void = vi.fn(),
) {
  return render(
    <surveyBoard.SettingsFields
      settings={settings}
      onChange={onChange}
      idPrefix="entry-0"
      choices={choices}
    />,
  )
}

describe('surveyBoard', () => {
  it('sums up an entry with the default settings as 3 questions from the whole catalog', () => {
    expect(surveyBoard.summary(defaults)).toBe('3 Fragen · Ganzer Katalog')
  })

  it('sums up an entry with a category by the name of that category', () => {
    expect(
      surveyBoard.summary({
        ...defaults,
        questions: 5,
        category: 'it',
        categoryName: 'IT & Nerdkram',
      }),
    ).toBe('5 Fragen aus „IT & Nerdkram“')
  })

  it('sums up an entry without a category as the whole catalog even if it names a category', () => {
    expect(surveyBoard.summary({ ...defaults, categoryName: 'IT & Nerdkram' })).toBe(
      '3 Fragen · Ganzer Katalog',
    )
  })

  it('sums up an entry with a single question in the singular', () => {
    expect(surveyBoard.summary({ ...defaults, questions: 1 })).toBe('1 Frage · Ganzer Katalog')
  })

  it('offers the whole catalog and every category by its name, starting with the whole catalog', () => {
    renderSettingsFields()

    const category = screen.getByLabelText('Kategorie')
    expect(
      within(category)
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual(['Ganzer Katalog', 'Essen & Trinken', 'IT & Nerdkram'])
    expect(category).toHaveDisplayValue('Ganzer Katalog')
  })

  it('passes on the settings with the identifier and the name of the chosen category', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderSettingsFields(defaults, onChange)

    await user.selectOptions(
      screen.getByLabelText('Kategorie'),
      screen.getByRole('option', { name: 'IT & Nerdkram' }),
    )

    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      ...defaults,
      category: 'it',
      categoryName: 'IT & Nerdkram',
    })
  })

  it('passes on the settings without a category once the whole catalog is chosen again', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderSettingsFields({ ...defaults, category: 'it', categoryName: 'IT & Nerdkram' }, onChange)

    await user.selectOptions(
      screen.getByLabelText('Kategorie'),
      screen.getByRole('option', { name: 'Ganzer Katalog' }),
    )

    expect(onChange).toHaveBeenCalledExactlyOnceWith(defaults)
  })

  it('shows the number of questions and passes on the settings with a changed number', () => {
    const onChange = vi.fn()
    renderSettingsFields(defaults, onChange)
    const questions = screen.getByLabelText('Zahl der Fragen')
    expect(questions).toHaveValue(3)

    fireEvent.change(questions, { target: { value: '5' } })

    expect(onChange).toHaveBeenCalledExactlyOnceWith({ ...defaults, questions: 5 })
  })

  it('offers all answers or 3 to 8 answers on the board and passes on the chosen number', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderSettingsFields(defaults, onChange)
    const boardSize = screen.getByLabelText('Antworten auf dem Brett')
    expect(
      within(boardSize)
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual(['Alle', '3', '4', '5', '6', '7', '8'])
    expect(boardSize).toHaveDisplayValue('Alle')

    await user.selectOptions(boardSize, '5')

    expect(onChange).toHaveBeenCalledExactlyOnceWith({ ...defaults, boardSize: 5 })
  })

  it.each([
    ['Buzzern (Sekunden)', 'buzzSeconds', 15],
    ['Antwort im Duell (Sekunden)', 'faceoffAnswerSeconds', 25],
    ['Zug im Teamspiel (Sekunden)', 'turnSeconds', 40],
    ['Klauen (Sekunden)', 'stealSeconds', 60],
  ])(
    'shows the time limit „%s“ and passes on the settings with a changed one',
    (label, key, seconds) => {
      const onChange = vi.fn()
      renderSettingsFields(defaults, onChange)
      const timeLimit = screen.getByLabelText(label)
      expect(timeLimit).toHaveValue(seconds)

      fireEvent.change(timeLimit, { target: { value: '30' } })

      expect(onChange).toHaveBeenCalledExactlyOnceWith({ ...defaults, [key]: 30 })
    },
  )

  it('shows stealing switched on and passes on the settings with stealing switched off', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderSettingsFields(defaults, onChange)
    const stealing = screen.getByRole('checkbox', { name: 'Klauen erlaubt' })
    expect(stealing).toBeChecked()

    await user.click(stealing)

    expect(onChange).toHaveBeenCalledExactlyOnceWith({ ...defaults, stealEnabled: false })
  })

  it('passes on the settings with all answers on the board once „Alle“ is chosen again', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderSettingsFields({ ...defaults, boardSize: 5 }, onChange)

    await user.selectOptions(screen.getByLabelText('Antworten auf dem Brett'), 'Alle')

    expect(onChange).toHaveBeenCalledExactlyOnceWith(defaults)
  })

  it('shows its form with the categories of the catalog for a survey board in the games section', () => {
    const lobby: RoomView = {
      type: 'roomView',
      code: 'K7QM',
      phase: 'LOBBY',
      serverTime: 0,
      maxPlayers: 12,
      watched: false,
      directors: [],
      look: 'pixel',
      order: 'FIXED' as const,
      preview: 'SHOWN' as const,
      advance: 'AUTOMATIC' as const,
      choice: ADMIN_CHOOSES,
      ratings: NOT_RATED,
      rating: null,
      vote: null,
      match: null,
      roundTypes: [
        {
          botsCanPlay: false,
          thinkingBotsCanPlay: false,
          id: 'surveyBoard',
          name: 'Umfragebrett',
          defaultSettings: defaults,
          settingsChoices: choices,
          offered: true,
          notOfferedReason: null,
          description: 'Eine Runde für die Tests, in der zuerst buzzern Punkte bringt.',
          steps: ['Erst dies.', 'Dann das.', 'Am Ende Punkte.'],
          lineup: 'EVERYONE' as const,
          level: 'BEGINNER' as const,
          minutes: 5,
        },
      ],
      playlist: [{ roundType: 'surveyBoard', settings: defaults, multiplier: 1, hidden: false }],
      teams: [
        {
          id: 'RED',
          name: 'Rot',
          players: [
            {
              bot: null,
              nickname: 'Anna',
              admin: true,
              self: true,
              connected: true,
              avatar: ANY_AVATAR,
            },
          ],
        },
        { id: 'BLUE', name: 'Blau', players: [] },
      ],
    }

    render(
      <GamesSection
        room={lobby}
        controls={ignoredSettingsControls()}
        round={0}
        onShowRound={() => {}}
      />,
    )

    const round = screen.getByRole('region', { name: 'Runde 1' })
    expect(round).toHaveTextContent('Umfragebrett')
    expect(within(round).getByRole('option', { name: 'IT & Nerdkram' })).toBeInTheDocument()
  })

  describe('avatarCues', () => {
    const cuesFor = (effect: SurveyBoardEffectUnion) => surveyBoard.avatarCues?.(effect)

    it('shocks the figures of the team that got the strike', () => {
      expect(cuesFor({ type: 'struck', team: 'BLUE', count: 2 })).toEqual([
        { mood: 'shocked', team: 'BLUE' },
      ])
      expect(cuesFor({ type: 'struck', team: 'RED', count: 3 })).toEqual([
        { mood: 'shocked', team: 'RED' },
      ])
    })

    it('leaves the faces alone for the other effects of the board', () => {
      expect(cuesFor({ type: 'buzzed', player: 'Anna' })).toEqual([])
      expect(cuesFor({ type: 'revealed', position: 2, scored: true })).toEqual([])
      expect(cuesFor({ type: 'potWon', team: 'RED', pot: 39 })).toEqual([])
      expect(cuesFor({ type: 'answerAccepted', player: 'Cem', position: 3 })).toEqual([])
    })
  })
})
