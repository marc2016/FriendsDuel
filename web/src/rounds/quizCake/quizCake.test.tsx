import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { QuizCakeSettings, QuizCakeView, RoundAction } from '@/generated/messages'
import { cakePaths, PIECE_COLOURS, roundCakePaths } from '@/rounds/quizCake/cakeShape'
import { ANSWERING, CHOOSING, REVEALED, VOTING } from '@/rounds/quizCake/fixtures'
import { avatarCues, quizCake } from '@/rounds/quizCake/quizCake'
import { QuizCakePhoneView } from '@/rounds/quizCake/QuizCakePhoneView'
import { QuizCakeSettingsFields } from '@/rounds/quizCake/QuizCakeSettingsFields'
import { QuizCakeSpectatorView } from '@/rounds/quizCake/QuizCakeSpectatorView'
import { progress, resultLine, stakeLine, summary } from '@/rounds/quizCake/quizCakeText'

const SETTINGS: QuizCakeSettings = {
  questions: 12,
  playersChoose: true,
  topics: [],
  difficulty: null,
  secondsToAnswer: 20,
  points: 10,
}

const TOPICS = ['Star Trek', 'Star Wars', 'Stargate', 'Technik', 'Weltraum', 'Musik', 'Sport'].map(
  (name) => ({ id: name.toLowerCase(), name, questions: 50 }),
)
const FIRST_SIX = TOPICS.slice(0, 6).map(({ id }) => id)

function renderPhone(view: QuizCakeView, allowedActions: RoundAction[] = []) {
  const act = vi.fn()
  render(<QuizCakePhoneView content={view} allowedActions={allowedActions} act={act} />)
  return act
}

function renderSettings(settings: QuizCakeSettings) {
  const onChange = vi.fn()
  render(
    <QuizCakeSettingsFields
      settings={settings}
      onChange={onChange}
      idPrefix="round"
      choices={{ topics: [...TOPICS, { id: 'empty', name: 'Leeres Thema', questions: 0 }] }}
    />,
  )
  return onChange
}

const answers = () =>
  within(screen.getByRole('list', { name: 'Antworten' }))
    .getAllByRole('listitem')
    .map((item) => item.textContent)

describe('the words of the quiz cake', () => {
  it('sums up who chooses the topics', () => {
    expect(summary(SETTINGS)).toBe('12 Fragen · Spieler wählen die Themen · 20 s · 10 Punkte')
    expect(summary({ ...SETTINGS, topics: FIRST_SIX, difficulty: 'leicht', points: 1 })).toBe(
      '12 Fragen · Spieler wählen aus 6 Themen · leichte Fragen · 20 s · 1 Punkt',
    )
    expect(summary({ ...SETTINGS, playersChoose: false, topics: FIRST_SIX })).toBe(
      '12 Fragen · 6 feste Themen · 20 s · 10 Punkte',
    )
  })

  it('counts the questions, but not during the vote and at the end', () => {
    expect(progress(CHOOSING)).toBe('Frage 5 von 12')
    expect(progress(VOTING)).toBeUndefined()
    expect(progress({ ...CHOOSING, phase: 'over' })).toBeUndefined()
  })

  it('names the topic and the team that plays for the piece', () => {
    expect(stakeLine(ANSWERING)).toBe('Star Trek · Rot spielt um das Stück')
    expect(stakeLine(CHOOSING)).toBe('')
  })

  it('tells who gets the piece, or why nobody does', () => {
    const reveal = REVEALED.reveal!
    const result = (change: Partial<typeof reveal>) =>
      resultLine({ ...REVEALED, reveal: { ...reveal, ...change } })

    expect(resultLine(ANSWERING)).toBe('')
    expect(resultLine(REVEALED)).toBe('Rot holt das Stück „Star Trek“!')
    expect(result({ pieceFor: 'BLUE' })).toBe('Blau schnappt sich das Stück „Star Trek“!')
    expect(result({ justFull: ['RED'] })).toBe('Die Torte von Team Rot ist voll!')
    expect(result({ pieceFor: null, teamOptions: { RED: 0, BLUE: 1 } })).toBe(
      'Blau liegt richtig und hat das Stück schon.',
    )
    expect(result({ pieceFor: null, teamOptions: { RED: 0 } })).toBe('Kein Team lag richtig.')
  })
})

describe('the cake', () => {
  it.each([cakePaths, roundCakePaths])('shows the colours of the won pieces only', (draw) => {
    const colours = draw({ pieces: 6, owned: [1, 3] }).map(([colour]) => colour)

    expect(PIECE_COLOURS.filter((colour) => colours.includes(colour))).toEqual([
      PIECE_COLOURS[1],
      PIECE_COLOURS[3],
    ])
  })

  it.each([cakePaths, roundCakePaths])('hints at the piece in play', (draw) => {
    const colours = draw({ pieces: 6, owned: [], current: 4 }).map(([colour]) => colour)

    expect(PIECE_COLOURS.filter((colour) => colours.includes(colour))).toEqual([PIECE_COLOURS[4]])
  })
})

describe('the quiz cake on the phone', () => {
  it('sends a wish for a topic and that the player is done', async () => {
    const act = renderPhone(VOTING, ['SUGGEST', 'ANSWER'])

    await userEvent.click(screen.getByRole('button', { name: /Stargate/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Fertig' }))

    expect(act.mock.calls).toEqual([['SUGGEST', { choice: 2 }], ['ANSWER']])
  })

  it('lets a player with three wishes only take one back', () => {
    renderPhone({ ...VOTING, vote: { ...VOTING.vote!, own: [0, 1, 2] } }, ['SUGGEST', 'ANSWER'])

    expect(screen.getByRole('button', { name: /Star Trek/, pressed: true })).toBeEnabled()
    expect(screen.getByRole('button', { name: /Weltraum/, pressed: false })).toBeDisabled()
  })

  it('closes the vote for a player who is done', () => {
    renderPhone(VOTING)

    expect(screen.getByText('Deine Wahl steht. Gleich geht es los.')).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Fertig' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Star Trek/ })).toBeDisabled()
  })

  it('offers the chooser only topics the own cake lacks', async () => {
    const act = renderPhone(CHOOSING, ['ANSWER'])

    expect(screen.getByText('Anna, wähle ein Thema!')).toBeVisible()
    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual([
      'Star Trek',
      'Stargate',
      'Weltraum',
      'Videospiele',
    ])
    await userEvent.click(screen.getByRole('button', { name: 'Weltraum' }))
    expect(act).toHaveBeenCalledWith('ANSWER', { choice: 4 })
  })

  it('tells the others who chooses', () => {
    renderPhone(CHOOSING)

    expect(screen.getByText('Anna wählt ein Thema …')).toBeVisible()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: 'Torte von Team Rot: Star Wars, Technik & Computer' }),
    ).toBeVisible()
  })

  it('answers with a tap', async () => {
    const act = renderPhone(ANSWERING, ['ANSWER'])

    await userEvent.click(screen.getByRole('button', { name: /Voyager/ }))

    expect(act).toHaveBeenCalledWith('ANSWER', { choice: 1 })
  })

  it('shows at the reveal who took which answer and the points', () => {
    renderPhone(REVEALED)

    expect(answers()).toEqual([
      'ADefiantDirk',
      'BVoyagerRichtig! Anna, Ben',
      'CEnterpriseCarla',
      'DTitan',
    ])
    expect(screen.getByRole('status')).toHaveTextContent('Rot holt das Stück „Star Trek“!')
    expect(screen.getByText('Punkte dieser Frage: Rot 10 · Blau 0')).toBeVisible()
  })

  it('shows both cakes at the end', () => {
    renderPhone({ ...CHOOSING, phase: 'over' })

    expect(screen.getAllByRole('img')).toHaveLength(2)
    expect(screen.getByText('Punkte dieser Runde: Rot 25 · Blau 15')).toBeVisible()
  })
})

describe('the quiz cake on the television', () => {
  it('shows the wishes for the topics', () => {
    render(<QuizCakeSpectatorView content={VOTING} />)

    const topics = within(screen.getByRole('list', { name: 'Themen zur Wahl' }))
    expect(topics.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Star Trek♥3',
      'Star Wars♥1',
      'Stargate♥2',
      'Technik & Computer',
      'Weltraum',
    ])
  })

  it('shows who chooses and both cakes', () => {
    render(<QuizCakeSpectatorView content={CHOOSING} />)

    expect(screen.getByText(/wählt ein Thema für Team Rot/)).toHaveTextContent('Anna')
    expect(screen.getByRole('img', { name: 'Torte von Team Blau: Stargate' })).toBeVisible()
    expect(screen.queryByRole('list', { name: 'Antworten' })).not.toBeInTheDocument()
  })

  it('shows a question without giving anything away', () => {
    render(<QuizCakeSpectatorView content={ANSWERING} />)

    expect(screen.getByText('Wie heißt das Raumschiff von Captain Janeway?')).toBeVisible()
    expect(answers()).toEqual(['ADefiant', 'BVoyager', 'CEnterprise', 'DTitan'])
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('shows the result and the points of the question', () => {
    render(<QuizCakeSpectatorView content={REVEALED} />)

    expect(screen.getByRole('status')).toHaveTextContent('Rot holt das Stück „Star Trek“!')
    expect(screen.getByText('35 Punkte (+10)')).toBeVisible()
  })
})

describe('the settings of the quiz cake', () => {
  it('offers topics with questions only, all ticked for the vote', () => {
    renderSettings(SETTINGS)

    const boxes = within(screen.getByRole('group', { name: 'Themen zur Wahl' }))
    expect(boxes.getAllByRole('checkbox', { checked: true })).toHaveLength(7)
    expect(screen.queryByText('Leeres Thema')).not.toBeInTheDocument()
  })

  it('fixes the first six topics when the players no longer choose', async () => {
    const onChange = renderSettings(SETTINGS)

    await userEvent.click(
      screen.getByRole('checkbox', { name: 'Spieler stimmen über die Themen ab' }),
    )

    expect(onChange).toHaveBeenCalledWith({ ...SETTINGS, playersChoose: false, topics: FIRST_SIX })
  })

  it('leaves out a topic of the vote, and means all again once every box is ticked', async () => {
    const onChange = renderSettings({ ...SETTINGS, topics: FIRST_SIX })

    await userEvent.click(screen.getByRole('checkbox', { name: /Musik/ }))
    await userEvent.click(screen.getByRole('checkbox', { name: /Sport/ }))

    expect(onChange.mock.calls.map(([settings]) => settings.topics)).toEqual([
      FIRST_SIX.slice(0, 5),
      [],
    ])
  })

  it('keeps between three and six fixed topics', () => {
    renderSettings({ ...SETTINGS, playersChoose: false, topics: FIRST_SIX })
    expect(screen.getByRole('checkbox', { name: /Sport/ })).toBeDisabled()
    expect(screen.getByRole('checkbox', { name: /Musik/ })).toBeEnabled()
  })

  it('does not go below three fixed topics', () => {
    renderSettings({ ...SETTINGS, playersChoose: false, topics: FIRST_SIX.slice(0, 3) })
    expect(screen.getByRole('checkbox', { name: /Star Trek/ })).toBeDisabled()
    expect(screen.getByRole('checkbox', { name: /Sport/ })).toBeEnabled()
  })
})

describe('the show around the quiz cake', () => {
  const effect = { right: 1, points: { RED: 10, BLUE: 0 }, wrong: ['BLUE'] }

  it('makes the wrong team sad and applauds the right one', () => {
    expect(avatarCues(effect as never)).toEqual([{ mood: 'sad', team: 'BLUE' }])
    expect(quizCake.applauds!(effect as never)).toBe(true)
    expect(quizCake.applauds!({ ...effect, points: { RED: 0 } } as never)).toBe(false)
  })

  it('shows who has answered, but not during the vote', () => {
    expect(quizCake.taskPanel!.finished!(ANSWERING)).toEqual({
      Anna: true,
      Ben: false,
      Carla: true,
      Dirk: false,
    })
    expect(quizCake.taskPanel!.finished!(VOTING)).toBeNull()
  })
})
