import { render, screen } from '@testing-library/react'
import { PLAYING, REVEALING } from './fixtures'
import { MusicQuizSpectatorView } from './MusicQuizSpectatorView'

describe('MusicQuizSpectatorView', () => {
  it('asks who knows the song and shows the stage', () => {
    render(<MusicQuizSpectatorView content={PLAYING} />)

    expect(screen.getByText('Wer erkennt das Lied?')).toBeVisible()
    expect(screen.getByText('Stufe 2 · 30 Punkte')).toBeVisible()
    expect(screen.getByRole('list', { name: 'Falsche Antworten' })).toBeVisible()
  })

  it('waits for the first song', () => {
    render(
      <MusicQuizSpectatorView
        content={{ ...PLAYING, phase: 'loading', stage: 0, firstSong: true, wrongAnswers: [] }}
      />,
    )

    expect(screen.getByText('Gleich geht es los')).toBeVisible()
    expect(screen.queryByText(/Stufe/)).not.toBeInTheDocument()
  })

  it('reveals the song with its cover, a timed-out answer and the source', () => {
    render(<MusicQuizSpectatorView content={REVEALING} />)

    expect(screen.getByRole('heading', { name: 'Billie Jean' })).toBeVisible()
    expect(screen.getByRole('img', { name: 'Cover von „Billie Jean“' })).toBeVisible()
    expect(screen.getByText('Ben: Zeit abgelaufen')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Deezer' })).toBeVisible()
  })

  it('shows the notice when no snippets can be loaded', () => {
    render(
      <MusicQuizSpectatorView
        content={{ ...PLAYING, phase: 'unavailable', songCount: 0, notice: 'Keine Hörproben.' }}
      />,
    )

    expect(screen.getByText('Keine Hörproben.')).toBeVisible()
  })
})
