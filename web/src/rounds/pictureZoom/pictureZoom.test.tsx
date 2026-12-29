import { render, screen, within } from '@testing-library/react'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import type { PictureZoomView } from '@/generated/messages'
import { pictureZoom } from './pictureZoom'
import { ANSWERING, SOLVED, ZOOMING } from './fixtures'

function renderPhone(content: PictureZoomView) {
  return render(<pictureZoom.PhoneView content={content} allowedActions={[]} act={vi.fn()} />)
}

function renderTv(content: PictureZoomView, moments: NumberedShowMoment[] = []) {
  return render(
    <ShowMomentsContext value={moments}>
      <pictureZoom.SpectatorView content={content} />
    </ShowMomentsContext>,
  )
}

describe('the picture zoom', () => {
  it('sums up its settings', () => {
    expect(
      pictureZoom.summary({ pictures: 5, pack: null, packName: null, secondsToFull: 25 }),
    ).toBe('5 Bilder · alle Pakete · 25 s')
    expect(
      pictureZoom.summary({ pictures: 1, pack: 'tiere', packName: 'Tiere', secondsToFull: 30 }),
    ).toBe('1 Bild · Tiere · 30 s')
  })

  it('asks for the answer with "Was ist das?"', () => {
    expect(pictureZoom.answerField).toEqual({ placeholder: 'Was ist das?', maxLength: 60 })
  })

  it('startles who answered wrong and saddens both teams when nobody recognises the picture', () => {
    const cues = pictureZoom.avatarCues!
    expect(cues({ type: 'wrongAnswer', player: 'Anna', text: 'Vogel', tooGeneral: true })).toEqual([
      { mood: 'shocked', player: 'Anna' },
    ])
    expect(cues({ type: 'unsolved' })).toEqual([
      { mood: 'sad', team: 'RED' },
      { mood: 'sad', team: 'BLUE' },
    ])
  })
})

describe('the picture zoom on the phone', () => {
  it('shows the zooming picture with the next stage on top, the points and the wrong answers', () => {
    renderPhone(ZOOMING)

    expect(screen.getByText('Bild 2 von 5')).toBeVisible()
    expect(screen.getByRole('img', { name: 'Ausschnitt, Stufe 4 von 20' })).toHaveAttribute(
      'src',
      '/picture-images/stage-4',
    )
    expect(screen.getByTestId('zoom-next-stage')).toHaveAttribute('src', '/picture-images/stage-5')
    expect(screen.getByText('42 Punkte')).toBeVisible()
    const wrong = within(screen.getByRole('list', { name: 'Falsche Antworten' })).getAllByRole(
      'listitem',
    )
    expect(wrong.map((answer) => answer.textContent)).toEqual([
      'Anna: „Vogel“ – zu allgemein',
      'Anna: „Blaukehlchen“ – falsch',
    ])
    expect(screen.getByText('Gesperrt: Anna')).toBeVisible()
    expect(screen.getByText('Bilder: Wikimedia Commons')).toBeVisible()
  })

  it('stands still while someone answers', () => {
    renderPhone(ANSWERING)

    expect(screen.getByText('Carla antwortet')).toBeVisible()
    expect(screen.queryByTestId('zoom-next-stage')).not.toBeInTheDocument()
  })

  it('shows the solution with author, licence and the Commons page', () => {
    renderPhone(SOLVED)

    expect(screen.getByRole('heading', { name: 'Rotkehlchen' })).toBeVisible()
    expect(screen.getByText('Carla lag richtig: 42 Punkte für Blau')).toBeVisible()
    expect(screen.getByText(/Francis C. Franklin/)).toHaveTextContent('Ausschnitt')
    expect(screen.getByRole('link', { name: 'CC BY-SA 3.0' })).toHaveAttribute(
      'href',
      'https://creativecommons.org/licenses/by-sa/3.0',
    )
    expect(screen.getByRole('link', { name: 'Wikimedia Commons' })).toHaveAttribute(
      'href',
      SOLVED.solution!.filePage,
    )
  })

  it('without animations shows each stage without the moving next stage', () => {
    const matchMedia = window.matchMedia
    window.matchMedia = ((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia
    try {
      renderPhone(ZOOMING)
      expect(screen.queryByTestId('zoom-next-stage')).not.toBeInTheDocument()
    } finally {
      window.matchMedia = matchMedia
    }
  })
})

describe('the picture zoom on the TV', () => {
  it('shows the picture big, the points, the badge and the source', () => {
    renderTv(ZOOMING)

    expect(screen.getByTestId('zoom-image')).toBeInTheDocument()
    expect(screen.getByText('Buzzer frei!')).toBeVisible()
    expect(screen.getByText('42 Punkte')).toBeInTheDocument()
    expect(screen.getByText('Bilder: Wikimedia Commons')).toBeVisible()
  })

  it('names who answers', () => {
    renderTv(ANSWERING)

    expect(screen.getByText('Carla antwortet')).toBeVisible()
  })

  it('shows the solution with the attribution', () => {
    renderTv(SOLVED)

    expect(screen.getByRole('heading', { name: 'Rotkehlchen' })).toBeVisible()
    expect(screen.getByText('Erkannt!')).toBeVisible()
    expect(screen.getByRole('link', { name: 'CC BY-SA 3.0' })).toBeInTheDocument()
  })

  it('tells when no pictures can be loaded', () => {
    renderTv({ ...ZOOMING, phase: 'unavailable', imageUrl: null })

    expect(screen.getByText('Gerade können keine Bilder geladen werden.')).toBeVisible()
  })
})
