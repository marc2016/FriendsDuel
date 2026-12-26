import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import type { MatchView, RoomView } from '@/generated/messages'
import { microphoneOpens } from '@/speech/microphone'
import { installFakeAudioContext, namesOf } from '@/test/FakeAudioContext'
import { SoundBoard } from './SoundBoard'
import { useOwnShowSound } from './useOwnShowSound'

const roomIn = (phase: RoomView['phase']) =>
  ({
    phase,
    teams: [],
    match: {
      scores: [],
      upcoming: { number: 2, count: 3, roundType: 'taboo', hidden: false },
      pause: null,
    } as unknown as MatchView,
  }) as unknown as RoomView

const buzzed = (id: number): NumberedShowMoment => ({
  id,
  moment: {
    type: 'roundEffect',
    roundType: 'testRound',
    effect: { type: 'buzzed' },
  } as unknown as NumberedShowMoment['moment'],
})

describe('the show sounds on the device of a player', () => {
  const played = () => namesOf(window.playedSounds)
  let moments: NumberedShowMoment[]
  let hidden: boolean

  beforeEach(() => {
    window.localStorage.clear()
    installFakeAudioContext({ startsRunning: true })
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: false })),
    )
    moments = []
    hidden = false
    vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  function deviceIn(phase: RoomView['phase'] = 'ROUND') {
    const hook = renderHook(({ room }) => useOwnShowSound(room, false, 0), {
      initialProps: { room: roomIn(phase) },
      wrapper: ({ children }: { children: ReactNode }) => (
        <ShowMomentsContext value={moments}>{children}</ShowMomentsContext>
      ),
    })
    let shown = roomIn(phase)
    return {
      isOn: () => hook.result.current.on,
      toggle: () => act(() => hook.result.current.toggle()),
      receive: (moment: NumberedShowMoment) => {
        moments = [moment]
        hook.rerender({ room: shown })
      },
      show: (next: RoomView['phase']) => {
        shown = roomIn(next)
        hook.rerender({ room: shown })
      },
      leave: hook.unmount,
    }
  }

  function putInBackground(next: boolean) {
    hidden = next
    act(() => void document.dispatchEvent(new Event('visibilitychange')))
  }

  it('are off at first, without opening the audio of the browser or loading anything', () => {
    const device = deviceIn()
    device.receive(buzzed(1))

    expect(device.isOn()).toBe(false)
    expect(played()).toEqual([])
    expect(window.openAudioContexts).toBe(0)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('play once switched on, but nothing from before', () => {
    const device = deviceIn()
    device.receive(buzzed(1))
    device.toggle()
    expect(played()).toEqual([])

    device.receive(buzzed(2))
    expect(played()).toEqual(['buzzer'])
  })

  it('end at once when switched off', () => {
    const device = deviceIn()
    device.toggle()
    device.toggle()
    device.receive(buzzed(1))

    expect(played()).toEqual([])
    expect(window.openAudioContexts).toBe(0)
  })

  it('stay switched on over a reload, apart from the sound of the television', () => {
    window.localStorage.setItem('friendsduel.spectatorMuted', 'true')
    const before = deviceIn()
    before.toggle()
    before.leave()

    const device = deviceIn()
    device.receive(buzzed(1))

    expect(device.isOn()).toBe(true)
    expect(played()).toEqual(['buzzer'])
    expect(window.localStorage.getItem('friendsduel.spectatorMuted')).toBe('true')
  })

  it('bring the voice of the host and the talk show music along', async () => {
    const speak = vi.spyOn(SoundBoard.prototype, 'speak').mockResolvedValue()
    const startMusic = vi.spyOn(SoundBoard.prototype, 'startMusic')
    const device = deviceIn()
    device.toggle()
    device.show('ROUND_BREAK')

    await vi.waitFor(() => expect(speak).toHaveBeenCalledExactlyOnceWith('game-taboo'))
    expect(startMusic).toHaveBeenCalled()
  })

  it('are silent while the page is in the background', () => {
    const device = deviceIn()
    device.toggle()
    putInBackground(true)
    device.receive(buzzed(1))
    expect(window.openAudioContexts).toBe(0)

    putInBackground(false)
    expect(played()).toEqual([])
    device.receive(buzzed(2))
    expect(played()).toEqual(['buzzer'])
  })

  it('are silent while the player speaks into the microphone', () => {
    const device = deviceIn()
    device.toggle()
    let microphoneCloses = () => {}
    act(() => {
      microphoneCloses = microphoneOpens()
    })
    device.receive(buzzed(1))
    expect(played()).toEqual([])

    act(() => microphoneCloses())
    device.receive(buzzed(2))
    expect(played()).toEqual(['buzzer'])
  })

  it('offer no switch where the browser cannot play sound', () => {
    vi.stubGlobal('AudioContext', undefined)
    Reflect.deleteProperty(window, 'AudioContext')

    expect(deviceIn().isOn()).toBeUndefined()
  })
})
