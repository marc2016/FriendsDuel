import { act as actNow, fireEvent, render, screen, within } from '@testing-library/react'
import { tellMovement } from '@/connection/movements'
import type { PixelSnakesView, SnakesPicture } from '@/generated/messages'
import { avatarCues } from '@/rounds/pixelSnakes/pixelSnakes'
import { PixelSnakesPhoneView } from '@/rounds/pixelSnakes/PixelSnakesPhoneView'
import { PixelSnakesSettingsFields } from '@/rounds/pixelSnakes/PixelSnakesSettingsFields'
import { PixelSnakesSpectatorView } from '@/rounds/pixelSnakes/PixelSnakesSpectatorView'
import { fullView, seenSnake, snakesPicture, snakesView } from '@/rounds/pixelSnakes/fixtures'
import { summary } from '@/rounds/pixelSnakes/pixelSnakesText'

const { startSnakes } = vi.hoisted(() => ({
  startSnakes: vi.fn<typeof import('./arena/SnakesGame').startSnakes>(() => ({ stop: vi.fn() })),
}))
vi.mock('./arena/SnakesGame', () => ({ startSnakes }))

async function onPhone(view: PixelSnakesView) {
  const act = vi.fn()
  await actNow(async () => {
    render(<PixelSnakesPhoneView content={view} allowedActions={['SUGGEST']} act={act} />)
  })
  return act
}

async function onTv(view: PixelSnakesView) {
  await actNow(async () => {
    render(<PixelSnakesSpectatorView content={view} />)
  })
}

function moved(picture: Partial<SnakesPicture>) {
  actNow(() => {
    tellMovement({ type: 'snakesMoved', picture: snakesPicture(picture) })
    vi.advanceTimersByTime(200)
  })
}

const RESULT = {
  lengths: [
    { nickname: 'Anna', team: 'RED' as const, length: 9 },
    { nickname: 'Carla', team: 'BLUE' as const, length: 5 },
  ],
  averages: { RED: 9, BLUE: 5 },
  winners: ['RED' as const],
  longest: ['Anna'],
  points: { RED: 25, BLUE: 0 },
}

describe('pixel snakes', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('sums up its settings', () => {
    expect(summary({ seconds: 120, points: 20, bonus: 5 })).toBe('2:00 Min · 20 Punkte · Bonus 5')
    expect(summary({ seconds: 90, points: 30, bonus: 0 })).toBe('1:30 Min · 30 Punkte · ohne Bonus')
  })

  it('offers the three numbers as settings', () => {
    const onChange = vi.fn()
    render(
      <PixelSnakesSettingsFields
        settings={{ seconds: 120, points: 20, bonus: 5 }}
        onChange={onChange}
        idPrefix="e"
        choices={null}
      />,
    )

    fireEvent.change(screen.getByLabelText('Bonus für die längste Schlange'), {
      target: { value: '0' },
    })

    expect(screen.getByLabelText('Spieldauer (Sekunden)')).toHaveValue(120)
    expect(screen.getByLabelText('Punkte für das längere Team')).toHaveValue(20)
    expect(onChange).toHaveBeenCalledWith({ seconds: 120, points: 20, bonus: 0 })
  })

  it('shows the own colour and length and the arena around the own snake', async () => {
    const act = await onPhone(snakesView())

    expect(screen.getByTestId('own-colour')).toHaveTextContent('Anna')
    expect(screen.getByText('Länge 3')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Die Arena um deine Schlange' })).toBeInTheDocument()
    expect(startSnakes).toHaveBeenLastCalledWith(
      expect.anything(),
      expect.anything(),
      true,
      expect.any(Function),
    )
    expect(act).not.toHaveBeenCalled()
  })

  it('steers in any direction with the stick, and with the keys', async () => {
    HTMLElement.prototype.setPointerCapture = vi.fn()
    const act = await onPhone(snakesView())
    moved({})
    const [, watch, , direction] = startSnakes.mock.lastCall!

    // jsdom knows no places on the screen: the middle of the stick is at 0, 0.
    fireEvent.pointerDown(screen.getByTestId('stick'), { clientX: 40, clientY: 40 })
    watch.steer(direction!())
    expect(act).toHaveBeenLastCalledWith('SUGGEST', {
      text: expect.stringMatching(/^steer \d+ 45$/),
    })
    fireEvent.pointerUp(screen.getByTestId('stick'))

    actNow(() => vi.advanceTimersByTime(200))
    fireEvent.keyDown(window, { code: 'KeyA' })
    watch.steer(direction!())
    expect(act).toHaveBeenLastCalledWith('SUGGEST', {
      text: expect.stringMatching(/^steer \d+ 180$/),
    })
  })

  it('shows the new length and counts down the restart after a crash', async () => {
    await onPhone(snakesView())

    moved({ snakes: [seenSnake('Anna', 402.7, 300, { length: 7 })] })
    expect(screen.getByText('Länge 7')).toBeInTheDocument()
    moved({ tick: 101, snakes: [seenSnake('Anna', 0, 0, { waiting: 40 })] })
    expect(screen.getByText('Neustart in 2 Sekunden')).toBeInTheDocument()
    expect(screen.getByText('Länge 3')).toBeInTheDocument()
  })

  it('shows the whole arena without a stick to who does not play', async () => {
    await onPhone(snakesView({ me: null }))

    expect(screen.getByRole('img', { name: 'Die ganze Arena' })).toBeInTheDocument()
    expect(screen.queryByTestId('stick')).not.toBeInTheDocument()
  })

  it('shows the result instead of the arena after the final whistle', () => {
    render(
      <PixelSnakesPhoneView
        content={snakesView({ phase: 'finalWhistle', result: RESULT })}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    expect(screen.getByText('Team Rot gewinnt')).toBeInTheDocument()
    expect(screen.getByText('Längste Schlange: Anna')).toBeInTheDocument()
    expect(screen.queryByTestId('stick')).not.toBeInTheDocument()
  })

  it('shows the whole arena, the averages and all players by length on the TV', async () => {
    await onTv(snakesView())
    moved({
      snakes: [
        seenSnake('Anna', 400, 300, { length: 5 }),
        seenSnake('Ben', 200, 100, { length: 3 }),
        seenSnake('Carla', 600, 400, { length: 4 }),
        seenSnake('Dirk', 0, 0, { waiting: 30 }),
      ],
    })

    expect(screen.getByRole('img', { name: 'Die ganze Arena' })).toBeInTheDocument()
    expect(screen.getByText('Rot: Ø 4')).toBeInTheDocument()
    expect(screen.getByText('Blau: Ø 3,5')).toBeInTheDocument()
    const rows = within(screen.getByRole('list', { name: 'Schlangen nach Länge' })).getAllByRole(
      'listitem',
    )
    expect(rows.map((row) => row.textContent)).toEqual(['Anna5', 'Carla4', 'Ben3', 'DirkNeustart'])
  })

  it('lists twelve snakes on the TV', async () => {
    await onTv(fullView())

    expect(
      within(screen.getByRole('list', { name: 'Schlangen nach Länge' })).getAllByRole('listitem'),
    ).toHaveLength(12)
  })

  it('shows the result on the TV', async () => {
    await onTv(snakesView({ phase: 'finalWhistle', result: RESULT }))

    expect(screen.getByRole('region', { name: 'Ergebnis' })).toBeInTheDocument()
  })

  it('shocks the crashed player and saddens the team without the win', () => {
    expect(avatarCues({ type: 'snakeCrash', player: 'Ben', cause: 'wall' })).toEqual([
      { mood: 'shocked', player: 'Ben' },
    ])
    expect(
      avatarCues({ type: 'finalWhistle', winners: ['RED'], averages: {}, longest: ['Anna'] }),
    ).toEqual([{ mood: 'sad', team: 'BLUE' }])
  })
})
