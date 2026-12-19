import { act, render, screen } from '@testing-library/react'
import { useContext, useEffect } from 'react'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import { PlaySoundContext, usePlaySound } from '@/sound/playSound'
import { ExampleClipLoop } from './ExampleClipLoop'

const FRAMES = [<p key="a">Frage</p>, <p key="b">Antwort</p>, <p key="c">Punkte</p>]

describe('an example clip', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('is labelled as an example and starts with its first frame', () => {
    render(<ExampleClipLoop frames={FRAMES} />)

    expect(screen.getByText('Beispiel')).toBeVisible()
    expect(screen.getByText('Frage')).toBeVisible()
    expect(screen.queryByText('Antwort')).not.toBeInTheDocument()
  })
  it('plays its frames one after the other and starts over after eight seconds', () => {
    vi.useFakeTimers()
    render(<ExampleClipLoop frames={FRAMES} />)

    act(() => vi.advanceTimersByTime(8000 / 3))
    expect(screen.getByText('Antwort')).toBeVisible()
    act(() => vi.advanceTimersByTime(8000 / 3))
    expect(screen.getByText('Punkte')).toBeVisible()
    act(() => vi.advanceTimersByTime(8000 / 3))
    expect(screen.getByText('Frage')).toBeVisible()
  })
  it('stands still on its last frame while animations are off', () => {
    vi.useFakeTimers()
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
    }))
    render(<ExampleClipLoop frames={FRAMES} />)

    expect(screen.getByText('Beispiel')).toBeVisible()
    expect(screen.getByText('Punkte')).toBeVisible()
    act(() => vi.advanceTimersByTime(8000))
    expect(screen.getByText('Punkte')).toBeVisible()
  })
  it('plays no sound and sees nothing of the running evening', () => {
    function SignalOnShow() {
      const playSound = usePlaySound()
      const moments = useContext(ShowMomentsContext)
      useEffect(() => playSound('signal'), [playSound])
      return <p>{moments.length} Momente</p>
    }
    const evening: NumberedShowMoment[] = [
      {
        id: 1,
        moment: { type: 'roundEffect', roundType: 'testRound', effect: { type: 'buzzed' } },
      },
    ]
    const playSound = vi.fn()

    render(
      <PlaySoundContext value={playSound}>
        <ShowMomentsContext value={evening}>
          <ExampleClipLoop frames={[<SignalOnShow key="signal" />]} />
        </ShowMomentsContext>
      </PlaySoundContext>,
    )

    expect(screen.getByText('0 Momente')).toBeVisible()
    expect(playSound).not.toHaveBeenCalled()
  })
})
