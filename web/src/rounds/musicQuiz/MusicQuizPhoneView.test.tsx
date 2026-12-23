import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PLAYING, REVEALING } from './fixtures'
import { musicQuiz } from './musicQuiz'
import { MusicQuizPhoneView } from './MusicQuizPhoneView'

describe('MusicQuizPhoneView', () => {
  beforeEach(() => window.sessionStorage.clear())

  it('shows the song, the stage, the wrong answers and who is locked out', () => {
    render(<MusicQuizPhoneView content={PLAYING} allowedActions={['BUZZ']} act={vi.fn()} />)

    expect(musicQuiz.taskPanel!.progress!(PLAYING)).toBe('Lied 2 von 5')
    expect(screen.getByText('Stufe 2 · 30 Punkte')).toBeVisible()
    expect(screen.getByText('Erkannt? Buzzern!')).toBeVisible()
    expect(screen.getByText('Es zählt der Titel.')).toBeVisible()
    expect(screen.getByRole('list', { name: 'Falsche Antworten' })).toHaveTextContent(
      'Anna: „Thriller“ – falsch',
    )
    expect(screen.getByText('Gesperrt für dieses Lied: Anna')).toBeVisible()
    expect(screen.getByText('Punkte dieser Runde: Rot 40 · Blau 0')).toBeVisible()
  })

  it('names who answers', () => {
    render(
      <MusicQuizPhoneView
        content={{ ...PLAYING, phase: 'answering', answering: 'Ben', answeringTeam: 'BLUE' }}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    expect(screen.getByText('Ben antwortet …')).toBeVisible()
  })

  it('switches the sound of this device off and remembers it for the round', async () => {
    const { unmount } = render(
      <MusicQuizPhoneView content={PLAYING} allowedActions={[]} act={vi.fn()} />,
    )
    const soundSwitch = screen.getByRole('switch', { name: /Ton auf diesem Gerät: an/ })
    await userEvent.click(soundSwitch)
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'false')
    unmount()

    render(<MusicQuizPhoneView content={PLAYING} allowedActions={[]} act={vi.fn()} />)
    expect(screen.getByRole('switch', { name: /Ton auf diesem Gerät: aus/ })).toBeVisible()
  })

  it('starts without sound when it plays only on the main screen', () => {
    render(
      <MusicQuizPhoneView
        content={{ ...PLAYING, roundId: 'ff', sound: 'MAIN_SCREEN' }}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'false')
  })

  it('reveals the song and lets the room admin accept a typed answer', async () => {
    const act = vi.fn()
    render(<MusicQuizPhoneView content={REVEALING} allowedActions={['ACCEPT_ANSWER']} act={act} />)

    expect(screen.getByRole('heading', { name: 'Billie Jean' })).toBeVisible()
    expect(screen.getByText('Michael Jackson')).toBeVisible()
    expect(screen.getByText('Niemand hat das Lied erkannt.')).toBeVisible()
    expect(screen.getByText('Oft verwechselt mit: Beat It')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Deezer' })).toHaveAttribute(
      'href',
      'https://www.deezer.com/track/1',
    )
    expect(screen.getAllByRole('button', { name: /anerkennen/ })).toHaveLength(1)
    await userEvent.click(
      screen.getByRole('button', { name: '„Bilie Jean“ von Anna anerkennen (40 P)' }),
    )

    expect(act).toHaveBeenCalledWith('ACCEPT_ANSWER', { choice: 0 })
  })

  it('shows a rejection at the answer the admin tried to accept', async () => {
    const { rerender } = render(
      <MusicQuizPhoneView content={REVEALING} allowedActions={['ACCEPT_ANSWER']} act={vi.fn()} />,
    )
    await userEvent.click(screen.getByRole('button', { name: /anerkennen/ }))
    rerender(
      <MusicQuizPhoneView
        content={REVEALING}
        allowedActions={['ACCEPT_ANSWER']}
        act={vi.fn()}
        problem="Diese Antwort gibt es nicht."
      />,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Diese Antwort gibt es nicht.')
  })

  it('names an accepted answer and the winner', () => {
    render(
      <MusicQuizPhoneView
        content={{
          ...REVEALING,
          reveal: {
            ...REVEALING.reveal!,
            winner: 'Anna',
            winnerTeam: 'RED',
            points: 40,
            accepted: 0,
          },
        }}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    expect(
      screen.getByText('Annas Antwort „Bilie Jean“ wurde anerkannt: 40 Punkte für Team Rot'),
    ).toBeVisible()
    expect(screen.getByRole('list', { name: 'Falsche Antworten' })).toHaveTextContent(
      'Anna: „Bilie Jean“ – anerkannt',
    )
    expect(screen.queryByRole('button', { name: /anerkennen/ })).not.toBeInTheDocument()
  })

  it('says when no snippets can be loaded', () => {
    render(
      <MusicQuizPhoneView
        content={{
          ...PLAYING,
          phase: 'unavailable',
          songCount: 0,
          notice: 'Gerade können keine Hörproben geladen werden.',
        }}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    expect(screen.getByText('Gerade können keine Hörproben geladen werden.')).toBeVisible()
  })
})
