import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BluffGamePhoneView } from './BluffGamePhoneView'
import { BluffGameSpectatorView } from './BluffGameSpectatorView'
import { ON_BLUFFING, ON_TRUTH, ON_VOTERS, ON_VOTING } from './fixtures'

const answers = () =>
  within(screen.getByRole('list', { name: 'Antworten' })).getAllByRole('listitem')

describe('BluffGamePhoneView', () => {
  it('shows the question and who has bluffed while bluffing', () => {
    render(<BluffGamePhoneView content={ON_BLUFFING} allowedActions={['ANSWER']} act={vi.fn()} />)

    expect(screen.getByText('Frage 1 von 5')).toBeVisible()
    expect(screen.getByRole('heading', { name: 'Was ist ein „Pömpel“?' })).toBeVisible()
    expect(
      within(screen.getByRole('list', { name: 'Spieler' }))
        .getAllByRole('listitem')
        .map((player) => player.textContent),
    ).toEqual(['Anna✓ hat geblufft', 'Ben', 'Carla', 'Dirk'])
  })

  it('shows the hint after a bluff hit the truth and the own bluff once taken', () => {
    const hint = 'Das ist die richtige Antwort! Denk dir eine andere aus.'
    const { unmount } = render(
      <BluffGamePhoneView
        content={{ ...ON_BLUFFING, ownHint: hint }}
        allowedActions={['ANSWER']}
        act={vi.fn()}
      />,
    )
    expect(screen.getByRole('status')).toHaveTextContent(hint)
    unmount()

    render(
      <BluffGamePhoneView
        content={{ ...ON_BLUFFING, ownBluff: 'Klobürste' }}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )
    expect(screen.getByText('Klobürste')).toBeVisible()
  })

  it('offers every answer but the own as a button and votes by its number', async () => {
    const act = vi.fn()
    render(<BluffGamePhoneView content={ON_VOTING} allowedActions={['SUGGEST']} act={act} />)

    expect(screen.getByText('Welche Antwort ist wahr?')).toBeVisible()
    expect(within(answers()[1]).queryByRole('button')).not.toBeInTheDocument()
    expect(answers()[1]).toHaveTextContent('Deine Antwort')
    expect(screen.getAllByRole('button')).toHaveLength(4)
    await userEvent.click(within(answers()[2]).getByRole('button'))

    expect(act).toHaveBeenCalledWith('SUGGEST', { choice: 3 })
  })

  it('shows no buttons once the vote is given', () => {
    render(
      <BluffGamePhoneView
        content={{ ...ON_VOTING, ownVote: 3 }}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    expect(screen.getByText('Deine Stimme ist abgegeben.')).toBeVisible()
    expect(screen.queryAllByRole('button')).toHaveLength(0)
    expect(answers()[2]).toHaveTextContent('Deine Wahl')
  })

  it('shows first only who chose what and in the end authors, decoys, truth and points', () => {
    const { unmount } = render(
      <BluffGamePhoneView content={ON_VOTERS} allowedActions={[]} act={vi.fn()} />,
    )
    expect(screen.getByText('Wer hat was gewählt?')).toBeVisible()
    expect(answers()[2]).toHaveTextContent('Gewählt: Anna, Dirk')
    expect(screen.queryByText(/Erfunden von/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Quelle/)).not.toBeInTheDocument()
    unmount()

    render(<BluffGamePhoneView content={ON_TRUTH} allowedActions={[]} act={vi.fn()} />)
    expect(screen.getByText('Die Wahrheit!')).toBeVisible()
    expect(answers()[1]).toHaveTextContent('Erfunden von Anna')
    expect(answers()[2]).toHaveTextContent('Wahr!')
    expect(answers()[3]).toHaveTextContent('Köder aus dem Katalog')
    expect(screen.getByText('Punkte dieser Frage: Rot 15 · Blau 10')).toBeVisible()
    expect(screen.getByText('Quelle: Duden online')).toBeVisible()
  })
})

describe('BluffGameSpectatorView', () => {
  it('shows the question and who has bluffed, without any answer', () => {
    render(<BluffGameSpectatorView content={ON_BLUFFING} />)

    expect(screen.getByRole('heading', { name: 'Was ist ein „Pömpel“?' })).toBeVisible()
    expect(screen.queryByRole('list', { name: 'Antworten' })).not.toBeInTheDocument()
    expect(screen.getByText(/Anna/)).toBeVisible()
  })

  it('shows the numbered answers without a button and none as own', () => {
    render(
      <BluffGameSpectatorView
        content={{
          ...ON_VOTING,
          ballot: ON_VOTING.ballot.map((answer) => ({ ...answer, own: false })),
        }}
      />,
    )

    expect(answers()).toHaveLength(5)
    expect(screen.queryAllByRole('button')).toHaveLength(0)
    expect(screen.queryByText('Deine Antwort')).not.toBeInTheDocument()
  })

  it('shows the truth, the points of the question and the source in the last step', () => {
    render(<BluffGameSpectatorView content={ON_TRUTH} />)

    expect(answers()[2]).toHaveTextContent('Wahr!')
    expect(screen.getByRole('list', { name: 'Punkte der Frage' })).toHaveTextContent(
      'Rot +15Blau +10',
    )
    expect(screen.getByText('Quelle: Duden online')).toBeVisible()
  })
})
