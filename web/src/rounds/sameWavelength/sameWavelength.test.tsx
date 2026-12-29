import { act as inReact, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ShowMomentsContext, type NumberedShowMoment } from '@/connection/showMoments'
import { useDetailForStage3d } from '@/looks/stage3d/detail'
import type { SameWavelengthEffectUnion, SameWavelengthView, TeamView } from '@/generated/messages'
import { positionAt } from '@/rounds/sameWavelength/dialArt'
import { wavelengthView } from '@/rounds/sameWavelength/fixtures'
import {
  SameWavelengthPhoneView,
  SEND_EVERY_MILLIS,
} from '@/rounds/sameWavelength/SameWavelengthPhoneView'
import { SameWavelengthSpectatorView } from '@/rounds/sameWavelength/SameWavelengthSpectatorView'
import { avatarCues, sameWavelength, sounds, summary } from '@/rounds/sameWavelength/sameWavelength'
import { middleOf, zoneAt } from '@/rounds/sameWavelength/zones'

const SETTINGS = {
  turnsPerTeam: 3,
  secondsForHint: 45,
  secondsToAdjust: 45,
  pack: null,
  packName: null,
}

function teamsWith(self: string) {
  const player = (nickname: string) => ({ nickname, self: nickname === self })
  return [
    { id: 'RED', players: ['Anna', 'Ben', 'Eva'].map(player) },
    { id: 'BLUE', players: ['Carla', 'Dirk'].map(player) },
  ] as unknown as TeamView[]
}

function phoneOf(self: string, view: SameWavelengthView, mayAct = true, problem?: string) {
  const act = vi.fn()
  render(
    <SameWavelengthPhoneView
      content={view}
      allowedActions={mayAct ? ['SUGGEST'] : []}
      act={act}
      problem={problem}
      teams={teamsWith(self)}
    />,
  )
  return act
}

function moment(id: number, effect: SameWavelengthEffectUnion): NumberedShowMoment {
  return { id, moment: { type: 'roundEffect', roundType: 'sameWavelength', effect } }
}

describe('the dial', () => {
  it('has its zones where the server scores them', () => {
    expect([46, 54, 42, 58, 38, 62, 37, 63].map((position) => zoneAt(50, position))).toEqual([
      'bullseye',
      'bullseye',
      'near',
      'near',
      'edge',
      'edge',
      null,
      null,
    ])
  })

  it('takes the average of all pointers, halves rounded up', () => {
    expect(middleOf([])).toBeNull()
    expect(middleOf([20, 41])).toBe(31)
  })

  it('knows the position below a finger, also below the floor', () => {
    expect(positionAt(0.5, 0)).toBe(50)
    expect(positionAt(0, 1)).toBe(0)
    expect(positionAt(1, 1)).toBe(100)
  })
})

describe('the phone of the giver', () => {
  it('shows the target and sends the hint', async () => {
    const act = phoneOf(
      'Anna',
      wavelengthView({ phase: 'HINTING', role: 'GIVER', hint: null, target: 29 }),
    )

    expect(screen.getByRole('img', { name: /Ziel bei 29/ })).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Dein Hinweis'), 'Bauchtasche')
    await userEvent.click(screen.getByRole('button', { name: 'Hinweis geben' }))

    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { text: 'Bauchtasche' })
  })

  it('shows once why a hint was rejected', () => {
    phoneOf(
      'Anna',
      wavelengthView({ phase: 'HINTING', role: 'GIVER', hint: null, target: 29 }),
      true,
      'Zahlen sind im Hinweis nicht erlaubt.',
    )

    expect(screen.getAllByText('Zahlen sind im Hinweis nicht erlaubt.')).toHaveLength(1)
  })
})

describe('the phone of a guesser', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('moves the own needle at once and tells the others a few times a second', () => {
    const act = phoneOf('Ben', wavelengthView({ role: 'GUESSER' }))
    const slider = screen.getByLabelText('Dein Zeiger')

    for (const value of [51, 55, 60]) fireEvent.change(slider, { target: { value } })

    expect(screen.getByRole('img', { name: /Zeiger bei 60/ })).toBeInTheDocument()
    expect(act.mock.calls).toEqual([['SUGGEST', { choice: 51 }]])
    inReact(() => vi.advanceTimersByTime(SEND_EVERY_MILLIS))
    expect(act.mock.calls.slice(1)).toEqual([['SUGGEST', { choice: 60 }]])
    inReact(() => vi.advanceTimersByTime(10 * SEND_EVERY_MILLIS))
    expect(act).toHaveBeenCalledTimes(2)
  })

  it('tells the 3D show where the dial is and where the own needle stands', () => {
    const Told = () => <output>{JSON.stringify(useDetailForStage3d())}</output>
    render(<Told />)
    phoneOf('Ben', wavelengthView({ role: 'GUESSER' }))
    expect(screen.getByTestId('wavelength-dial')).toHaveAttribute('data-stage-spot', 'dial')
    expect(screen.getByText('{}')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Dein Zeiger'), { target: { value: '30' } })

    expect(screen.getByText('{"pointer":30}')).toBeInTheDocument()
  })

  it('locks the last place without a late move behind it', () => {
    const act = phoneOf('Ben', wavelengthView({ role: 'GUESSER' }))
    const slider = screen.getByLabelText('Dein Zeiger')
    fireEvent.change(slider, { target: { value: 30 } })
    fireEvent.change(slider, { target: { value: 31 } })

    fireEvent.click(screen.getByRole('button', { name: 'Hier einloggen' }))
    inReact(() => vi.advanceTimersByTime(1000))

    expect(act.mock.calls).toEqual([
      ['SUGGEST', { choice: 30 }],
      ['SUGGEST', { text: 'lock', choice: 31 }],
    ])
  })

  it('names the pointers of the others, but not the own one, and has no controls once locked', () => {
    phoneOf(
      'Ben',
      wavelengthView({
        role: 'GUESSER',
        pointers: [
          { player: 'Ben', position: 20, locked: true },
          { player: 'Eva', position: 60, locked: false },
        ],
      }),
      false,
    )

    expect(screen.getByRole('list', { name: 'Zeiger' })).toHaveTextContent(/^Eva$/)
    expect(screen.getByRole('img', { name: /Zeiger bei 20/ })).toBeInTheDocument()
    expect(screen.queryByLabelText('Dein Zeiger')).not.toBeInTheDocument()
    expect(screen.queryByRole('img', { name: /Ziel bei/ })).not.toBeInTheDocument()
  })
})

describe('the phone of the other team', () => {
  it('tips a side and shows which one is chosen', async () => {
    const act = phoneOf(
      'Carla',
      wavelengthView({
        role: 'OPPONENT',
        tipped: ['Carla'],
        tips: [{ player: 'Carla', side: 'LEFT' }],
      }),
    )

    expect(screen.getByRole('button', { name: /Links/ })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(screen.getByRole('button', { name: /Rechts/ }))

    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { text: 'right' })
  })
})

describe('the main screen', () => {
  it('moves the common needle with the pointers that arrive between two views', () => {
    render(
      <ShowMomentsContext
        value={[
          moment(1, { type: 'pointerMoved', turn: 1, player: 'Ben', position: 90 }),
          moment(2, { type: 'pointerMoved', turn: 2, player: 'Ben', position: 30 }),
          moment(3, { type: 'pointerMoved', turn: 2, player: 'Ben', position: 40 }),
        ]}
      >
        <SameWavelengthSpectatorView
          content={wavelengthView({ pointers: [{ player: 'Eva', position: 60, locked: true }] })}
        />
      </ShowMomentsContext>,
    )

    expect(screen.getByRole('img', { name: /Zeiger bei 50/ })).toBeInTheDocument()
    expect(screen.getByRole('heading')).toHaveTextContent('Hinweis von Anna: „Socken in Sandalen“')
  })

  it.each([
    [{ middle: 29, points: 4, side: null, sidePoints: 0 }, 'Volltreffer: Rot +4'],
    [{ middle: 35, points: 3, side: 'LEFT', sidePoints: 1 }, 'Knapp daneben: Rot +3'],
    [{ middle: 40, points: 2, side: 'LEFT', sidePoints: 0 }, 'Am Rand: Rot +2'],
    [{ middle: 90, points: 0, side: 'LEFT', sidePoints: 1 }, 'Daneben: Rot +0'],
    [{ middle: null, points: 0, side: null, sidePoints: 0 }, 'Niemand hat den Zeiger gestellt'],
  ] as const)('tells the result %o', (result, text) => {
    render(
      <SameWavelengthSpectatorView
        content={wavelengthView({ phase: 'REVEALED', target: 29, result })}
      />,
    )

    expect(screen.getByText(text)).toBeInTheDocument()
    expect(screen.queryAllByText('Blau +1 für „weiter links“')).toHaveLength(result.sidePoints)
  })

  it('tells that both teams score when all play together, and that a hint is missing', () => {
    const { rerender } = render(
      <SameWavelengthSpectatorView
        content={wavelengthView({
          phase: 'REVEALED',
          together: true,
          team: null,
          target: 29,
          result: { middle: 29, points: 4, side: null, sidePoints: 0 },
        })}
      />,
    )
    expect(screen.getByText('Volltreffer: beide Teams +4')).toBeInTheDocument()

    rerender(
      <SameWavelengthSpectatorView
        content={wavelengthView({
          phase: 'REVEALED',
          hint: null,
          target: 29,
          result: { middle: null, points: 0, side: null, sidePoints: 0 },
        })}
      />,
    )
    expect(screen.getByText('Kein Hinweis von Anna')).toBeInTheDocument()
  })

  it('explains a round that nobody can play', () => {
    render(
      <SameWavelengthSpectatorView
        content={wavelengthView({ phase: 'OVER', turnCount: 0, left: null, right: null })}
      />,
    )

    expect(screen.getByText(/braucht mindestens 2 Spieler/)).toBeInTheDocument()
  })
})

describe('the round type', () => {
  it('sums up its settings', () => {
    expect(summary(SETTINGS)).toBe(
      '3 Durchgänge je Team · 45 s Hinweis · 45 s Einstellen · alle Pakete',
    )
    expect(summary({ ...SETTINGS, turnsPerTeam: 1, pack: 'essen', packName: 'Essen' })).toBe(
      '1 Durchgang je Team · 45 s Hinweis · 45 s Einstellen · Essen',
    )
  })

  it('offers the packs of the catalog', async () => {
    const onChange = vi.fn()
    const { SettingsFields } = sameWavelength
    render(
      <SettingsFields
        settings={SETTINGS}
        onChange={onChange}
        idPrefix="entry-1"
        choices={{
          packs: [
            { id: 'essen', name: 'Essen & Trinken', hasScales: true },
            { id: 'leer', name: 'Leer', hasScales: false },
          ],
        }}
      />,
    )

    expect(screen.getByRole('option', { name: 'Leer (keine Skalen)' })).toBeInTheDocument()
    await userEvent.selectOptions(screen.getByLabelText('Paket'), 'essen')

    expect(onChange).toHaveBeenCalledWith({
      ...SETTINGS,
      pack: 'essen',
      packName: 'Essen & Trinken',
    })
  })

  it('saddens whoever missed and plays a note for every point', () => {
    const missed = { type: 'revealed', team: 'RED', points: 0, gained: {} } as const
    expect(avatarCues(missed)).toEqual([{ mood: 'sad', team: 'RED' }])
    expect(avatarCues({ ...missed, team: null })).toHaveLength(2)
    expect(avatarCues({ ...missed, points: 2 })).toEqual([])
    expect(sounds({ ...missed, points: 3 })).toHaveLength(3)
    expect(sounds(missed)).toHaveLength(1)
    expect(sounds({ type: 'pointerMoved', turn: 1, player: 'Ben', position: 3 })).toBeUndefined()
  })

  it('shows above the heads who is done and, at the end, who tipped what', () => {
    const players = [
      { nickname: 'Ben', team: 'RED' as const },
      { nickname: 'Carla', team: 'BLUE' as const },
    ]
    const adjusting = wavelengthView({
      pointers: [{ player: 'Ben', position: 3, locked: true }],
      tipped: ['Carla'],
    })
    const figures = sameWavelength.taskPanel!.figures!
    expect(figures(adjusting, players)).toEqual({ Ben: { says: '✓' }, Carla: { says: '✓' } })
    expect(
      figures(
        wavelengthView({ phase: 'REVEALED', tips: [{ player: 'Carla', side: 'RIGHT' }] }),
        players,
      ),
    ).toEqual({ Carla: { says: '▶' } })
  })
})
