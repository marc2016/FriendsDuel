import { act as actNow, fireEvent, render, screen, within } from '@testing-library/react'
import { ShowMomentsContext } from '@/connection/showMoments'
import type { HideAndSeekView } from '@/generated/messages'
import { SEEKERS, figure, hideAndSeekView } from './fixtures'
import { avatarCues, sounds } from './hideAndSeek'
import { HideAndSeekPhoneView } from './HideAndSeekPhoneView'
import { HideAndSeekSettingsFields } from './HideAndSeekSettingsFields'
import { HideAndSeekSpectatorView } from './HideAndSeekSpectatorView'
import { summary } from './hideAndSeekText'
import { tvLayout } from './tvLayout'

const { startWorld } = vi.hoisted(() => ({
  startWorld: vi.fn(() => ({
    show: vi.fn(),
    giggle: () => [{ key: '0 0', x: 0.9, y: 0.5, angle: 0 }],
    measured: vi.fn(),
    stop: vi.fn(),
  })),
}))
vi.mock('./world/WorldGame', () => ({ startWorld }))

async function onPhone(view: HideAndSeekView, act = vi.fn(), allowed = true) {
  await actNow(async () => {
    render(
      <HideAndSeekPhoneView content={view} allowedActions={allowed ? ['SUGGEST'] : []} act={act} />,
    )
  })
  return act
}

const seeking = (changes: Partial<HideAndSeekView> = {}) =>
  hideAndSeekView({ phase: 'seeking', me: 'Carla', figures: SEEKERS, things: [], ...changes })
const hiding = (changes: Partial<HideAndSeekView> = {}) =>
  hideAndSeekView({
    me: 'Anna',
    ofTheHiders: true,
    figures: [figure('Anna'), figure('Ben')],
    ...changes,
  })

describe('hide-and-seek', () => {
  it('sums up its settings', () => {
    expect(summary({ hideSeconds: 30, seekSeconds: 90, points: 10 })).toBe(
      '30 s verstecken · 90 s suchen · 10 Punkte je Hälfte',
    )
  })

  it('offers both times and the points as settings', () => {
    const onChange = vi.fn()
    render(
      <HideAndSeekSettingsFields
        settings={{ hideSeconds: 30, seekSeconds: 90, points: 10 }}
        onChange={onChange}
        idPrefix="e"
        choices={null}
      />,
    )

    fireEvent.change(screen.getByLabelText('Suchen (Sekunden)'), { target: { value: '120' } })

    expect(onChange).toHaveBeenCalledWith({ hideSeconds: 30, seekSeconds: 120, points: 10 })
  })

  it('lets a hider dress up by button and by key', async () => {
    const act = await onPhone(hiding())

    fireEvent.click(screen.getByRole('button', { name: 'Fass' }))
    fireEvent.keyDown(window, { key: '4' })

    expect(screen.getByText('Versteck dich!')).toBeInTheDocument()
    expect(act).toHaveBeenNthCalledWith(1, 'SUGGEST', { text: 'costume BARREL' })
    expect(act).toHaveBeenNthCalledWith(2, 'SUGGEST', { text: 'costume HAY' })
    expect(screen.queryByRole('button', { name: 'Erwischt!' })).not.toBeInTheDocument()
  })

  it('shows the seekers the map to memorise while the others hide', async () => {
    await onPhone(hideAndSeekView({ me: 'Carla' }))

    expect(screen.getByText('Merk dir, was wo steht!')).toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: 'Karte der Welt mit allen Gegenständen' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('group')).not.toBeInTheDocument()
    expect(screen.queryByTestId('map-dot')).not.toBeInTheDocument()
  })

  it('lets a seeker catch by button and with the space bar', async () => {
    const act = await onPhone(seeking())

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Erwischt!' }))
    fireEvent.keyDown(window, { key: ' ' })

    expect(act.mock.calls).toEqual([
      ['SUGGEST', { text: 'catch' }],
      ['SUGGEST', { text: 'catch' }],
    ])
  })

  it('has no catch while the own light is off or the evening is paused', async () => {
    const dark = figure('Carla', { seeks: true, dark: true })
    const act = await onPhone(seeking({ figures: [dark] }))
    expect(screen.getByRole('button', { name: 'Licht aus …' })).toBeDisabled()

    const paused = await onPhone(seeking(), vi.fn(), false)
    fireEvent.keyDown(window, { key: ' ' })

    expect(act).not.toHaveBeenCalled()
    expect(paused).not.toHaveBeenCalled()
  })

  it('tells a hider about being found and takes the controls away', async () => {
    await onPhone(hiding({ phase: 'seeking', figures: [figure('Anna', { found: true })] }))

    expect(screen.getByText('Du wurdest gefunden!')).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Verkleidung' })).not.toBeInTheDocument()
  })

  it('points to a giggle outside the picture', async () => {
    const giggled = {
      id: 1,
      moment: {
        type: 'roundEffect' as const,
        roundType: 'hideAndSeek',
        effect: { type: 'giggled' as const, places: [{ x: 1300, y: 400 }] },
      },
    }
    const page = (moments: (typeof giggled)[]) => (
      <ShowMomentsContext value={moments}>
        <HideAndSeekPhoneView content={seeking()} allowedActions={[]} act={vi.fn()} />
      </ShowMomentsContext>
    )
    const { rerender } = render(page([]))
    await vi.waitFor(() => expect(startWorld).toHaveBeenCalled())
    await actNow(async () => {})

    rerender(page([giggled]))

    expect(await screen.findByTestId('giggle-arrow')).toBeInTheDocument()
  })

  it('never shows on the TV where somebody hides', async () => {
    const { rerender } = render(<HideAndSeekSpectatorView content={hideAndSeekView()} />)
    expect(
      screen.getByText('Rot versteckt sich · Blau merkt sich, was wo steht'),
    ).toBeInTheDocument()

    await actNow(async () => {
      rerender(<HideAndSeekSpectatorView content={seeking({ me: null })} />)
    })

    expect(screen.getByText('Team Blau sucht · 0 von 2 gefunden')).toBeInTheDocument()
    expect(screen.getByText('Carla')).toBeInTheDocument()
    expect(screen.getByText('Dennis')).toBeInTheDocument()
    expect(screen.queryByText(/Anna|Ben/)).not.toBeInTheDocument()
  })

  it('shows one hiding place after the other and what the half brought', async () => {
    const view = hideAndSeekView({
      phase: 'reveal',
      shown: 1,
      figures: [
        figure('Anna', { found: true }),
        figure('Ben', { costume: 'BARREL', x: 200 }),
        ...SEEKERS,
      ],
      results: [{ seekers: 'BLUE', found: 1, hidden: 2, points: { BLUE: 5, RED: 5 } }],
    })
    await actNow(async () => {
      render(<HideAndSeekSpectatorView content={view} />)
    })

    expect(screen.getByText('Ben war ein Fass · nicht gefunden')).toBeInTheDocument()
    expect(
      within(screen.getByRole('region', { name: 'Ergebnis' })).getByText(
        '1. Hälfte: Blau findet 1 von 2',
      ),
    ).toBeInTheDocument()
  })

  it.each([1, 2, 3, 4, 6, 12])('gives %i seekers a window each without overlaps', (count) => {
    const names = Array.from({ length: count }, (_, index) => `P${index}`)
    const { windows, map } = tvLayout(names)

    expect(windows.map(({ follow }) => follow)).toEqual(names)
    const parts = count <= 3 ? [...windows, map] : windows
    parts.forEach((one, index) => {
      expect(one.x + one.width).toBeLessThanOrEqual(1.0001)
      expect(one.y + one.height).toBeLessThanOrEqual(1.0001)
      parts.slice(index + 1).forEach((other) => {
        const apart =
          one.x + one.width <= other.x + 0.0001 ||
          other.x + other.width <= one.x + 0.0001 ||
          one.y + one.height <= other.y + 0.0001 ||
          other.y + other.height <= one.y + 0.0001
        expect(apart).toBe(true)
      })
    })
  })

  it('shocks who is found and saddens who is wrong', () => {
    const caught = { type: 'hiderCaught' as const, player: 'Anna', by: 'Carla', costume: null }

    expect(avatarCues(caught)).toEqual([{ mood: 'shocked', player: 'Anna' }])
    expect(avatarCues({ type: 'nobodyCaught', by: 'Carla' })).toEqual([
      { mood: 'sad', player: 'Carla' },
    ])
    expect(sounds(caught)).toHaveLength(3)
    expect(sounds({ type: 'hiddenWalks', time: 0, figures: [] })).toBeUndefined()
  })
})
