import { act, createEvent, fireEvent, render, screen } from '@testing-library/react'
import { ReactionButton } from './ReactionButton'
import type { Act, SignalAt } from '@/rounds/roundTypes'

const START = 1_000_000

beforeEach(() => {
  vi.useFakeTimers({
    toFake: [
      'setTimeout',
      'clearTimeout',
      'setInterval',
      'clearInterval',
      'Date',
      'performance',
      'requestAnimationFrame',
      'cancelAnimationFrame',
    ],
  })
  vi.setSystemTime(START)
})

afterEach(() => {
  vi.useRealTimers()
})

function advance(millis: number) {
  act(() => {
    vi.advanceTimersByTime(millis)
  })
}

function button() {
  return screen.getByRole('button', { name: /^Reaktionsknopf/ })
}

/** Touches the button now, with the moment of the touch as the browser stamps it. */
function touch() {
  const event = createEvent.pointerDown(button())
  Object.defineProperty(event, 'timeStamp', { value: performance.now() })
  fireEvent(button(), event)
}

function renderButton({
  signalAt = Date.now() + 2_000,
  ownPress = null,
  heat = '1',
  act: onAct = vi.fn<Act>(),
}: {
  signalAt?: SignalAt
  ownPress?: number | null
  heat?: string
  act?: ReturnType<typeof vi.fn<Act>>
}) {
  const view = render(
    <ReactionButton heat={heat} signalAt={signalAt} ownPress={ownPress} mayPress act={onAct} />,
  )
  return {
    onAct,
    rerender: (props: { signalAt: SignalAt; ownPress?: number | null }) =>
      view.rerender(
        <ReactionButton
          heat={heat}
          signalAt={props.signalAt}
          ownPress={props.ownPress ?? null}
          mayPress
          act={onAct}
        />,
      ),
  }
}

describe('the reaction button', () => {
  it('waits, then shows the signal at the planned moment', () => {
    renderButton({})
    expect(button()).toHaveAccessibleName('Reaktionsknopf: Warten …')

    advance(1_950)
    expect(button()).toHaveAttribute('data-signal', 'off')
    advance(70)

    expect(button()).toHaveAccessibleName('Reaktionsknopf: JETZT!')
    expect(button()).toHaveAttribute('data-signal', 'on')
  })

  it('measures from the frame that showed the signal to the touch', () => {
    const { onAct } = renderButton({})
    advance(2_020)
    advance(250)

    touch()

    expect(onAct).toHaveBeenCalledTimes(1)
    const millis = (onAct.mock.calls[0][1] as { durationMillis: number }).durationMillis
    expect(millis).toBeGreaterThanOrEqual(250)
    // The signal shows in the first frame at its moment; frames come every 16 ms.
    expect(millis).toBeLessThanOrEqual(250 + 20 + 16)
    expect(button()).toHaveAccessibleName(`Reaktionsknopf: ${millis} ms`)
  })

  it('takes no second press', () => {
    const { onAct } = renderButton({})
    advance(2_300)

    touch()
    touch()

    expect(onAct).toHaveBeenCalledTimes(1)
  })

  it('shows "Zu früh!" at once for a press before the signal and reports it negative', () => {
    const { onAct } = renderButton({})
    advance(1_500)

    touch()

    expect(onAct).toHaveBeenCalledWith('BUZZ', { durationMillis: -500 })
    expect(button()).toHaveAccessibleName('Reaktionsknopf: Zu früh!')
    advance(1_000)
    expect(button()).toHaveAttribute('data-signal', 'off')
  })

  it('counts the space bar as a press', () => {
    const { onAct } = renderButton({})
    advance(2_300)

    const event = createEvent.keyDown(window, { key: ' ' })
    Object.defineProperty(event, 'timeStamp', { value: performance.now() })
    fireEvent(window, event)

    expect(onAct).toHaveBeenCalledTimes(1)
  })

  it('shows the signal at once when the heat becomes known only after it', () => {
    renderButton({ signalAt: Date.now() - 400 })

    advance(50)

    expect(button().getAttribute('aria-label')).toBe('Reaktionsknopf: JETZT!')
  })

  it('shows the confirmed own press after reloading', () => {
    renderButton({ ownPress: 230 })

    expect(button()).toHaveAccessibleName('Reaktionsknopf: 230 ms')
  })

  it('shows no signal while paused and comes after the rest of the wait', () => {
    const signalAt = Date.now() + 3_000
    const { rerender, onAct } = renderButton({ signalAt })
    advance(1_000)
    rerender({ signalAt: null })
    advance(60_000)
    expect(button()).toHaveAccessibleName('Reaktionsknopf: Angehalten')
    touch()
    expect(onAct).not.toHaveBeenCalled()

    rerender({ signalAt: Date.now() + 2_000 })
    advance(1_900)
    expect(button()).toHaveAccessibleName('Reaktionsknopf: Warten …')
    advance(120)
    expect(button()).toHaveAccessibleName('Reaktionsknopf: JETZT!')
  })

  it('offers no press after a pause that came after the signal', () => {
    const { rerender, onAct } = renderButton({})
    advance(2_200)
    rerender({ signalAt: null })
    rerender({ signalAt: Date.now() - 200 })
    advance(50)

    touch()

    expect(onAct).not.toHaveBeenCalled()
    expect(button()).toHaveAccessibleName(
      'Reaktionsknopf: Angehalten – in diesem Durchgang keine Zeit',
    )
  })

  it('sends an unconfirmed press again after the pause', () => {
    const { rerender, onAct } = renderButton({})
    advance(2_300)
    touch()
    const millis = (onAct.mock.calls[0][1] as { durationMillis: number }).durationMillis

    rerender({ signalAt: null })
    rerender({ signalAt: Date.now() - 300 })

    expect(onAct).toHaveBeenCalledTimes(2)
    expect(onAct).toHaveBeenLastCalledWith('BUZZ', { durationMillis: millis })
    rerender({ signalAt: Date.now() - 300, ownPress: millis })
    expect(onAct).toHaveBeenCalledTimes(2)
  })
})
