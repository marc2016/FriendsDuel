import { act as actNow, fireEvent, render, screen, within } from '@testing-library/react'
import { tellMovement } from '@/connection/movements'
import type { SnowballFightView } from '@/generated/messages'
import { PlaySoundContext } from '@/sound/playSound'
import { ended, snowball, snowballFightView, thrower } from './fixtures'
import { avatarCues, snowballFight, sounds } from './snowballFight'
import { SnowballFightPhoneView } from './SnowballFightPhoneView'
import { SnowballFightSettingsFields } from './SnowballFightSettingsFields'
import { SnowballFightSpectatorView } from './SnowballFightSpectatorView'
import { averageText, ranked, resultText, summary } from './snowballFightText'

const { startFight } = vi.hoisted(() => ({
  startFight: vi.fn(() => ({
    inPixels: (way: { x: number; y: number }) => way,
    stop: vi.fn(),
  })),
}))
vi.mock('./game/FightGame', () => ({ startFight }))

const FIELD = 'Das verschneite Feld mit beiden Teams'

async function played(view: SnowballFightView, allowed = true) {
  const act = vi.fn()
  await actNow(async () => {
    render(
      <SnowballFightPhoneView
        content={view}
        allowedActions={allowed ? ['SUGGEST'] : []}
        act={act}
        signalAt={Date.now() - 2500}
      />,
    )
  })
  const commands = () => act.mock.calls.map(([, input]) => input.text)
  return { commands, field: screen.getByRole('img', { name: FIELD }) }
}

const MINE = snowballFightView({ me: 'Anna' })
const RESULT = snowballFightView({
  phase: 'result',
  me: 'Eva',
  throwers: [
    thrower('Anna', { points: 7, hits: 3 }),
    thrower('Ben', { points: 7, hits: 4 }),
    thrower('Eva', { points: 1, hits: 1 }),
    thrower('Carla', { team: 'BLUE', points: 12, hits: 4 }),
  ],
  roundPoints: { RED: 0, BLUE: 10 },
})

function pull(field: HTMLElement, x: number, y = 0) {
  fireEvent.pointerDown(field, { clientX: 200, clientY: 100, button: 0 })
  fireEvent.pointerMove(field, { clientX: 200 + x, clientY: 100 + y })
  fireEvent.pointerUp(field)
}

describe('the snowball fight', () => {
  it('puts settings and results into words', () => {
    expect(summary({ seconds: 90, points: 10, giants: true })).toBe(
      '90 s · 10 Punkte · Riesenbälle',
    )
    expect(summary({ seconds: 60, points: 1, giants: false })).toBe('60 s · 1 Punkt')
    expect(resultText({ RED: 10, BLUE: 0 })).toBe('Team Rot gewinnt die Schlacht!')
    expect(resultText({ RED: 10, BLUE: 10 })).toBe('Unentschieden!')
    expect(resultText({})).toBe('Niemand hat getroffen!')
    expect(ranked(RESULT.throwers).map(({ nickname }) => nickname)).toEqual([
      'Carla',
      'Ben',
      'Anna',
      'Eva',
    ])
    expect(averageText(RESULT)).toBe('Schnitt je Spieler: Rot 5, Blau 12')
    expect(averageText(MINE)).toBe('')
  })

  it('offers time, points and giant balls as settings', () => {
    const onChange = vi.fn()
    const settings = { seconds: 90, points: 10, giants: true }
    render(
      <SnowballFightSettingsFields
        settings={settings}
        onChange={onChange}
        idPrefix="e"
        choices={null}
      />,
    )

    fireEvent.change(screen.getByLabelText('Zeit (Sekunden)'), { target: { value: '60' } })
    fireEvent.click(screen.getByLabelText('Riesenschneebälle an Ballons'))

    expect(onChange.mock.calls).toEqual([
      [{ ...settings, seconds: 60 }],
      [{ ...settings, giants: false }],
    ])
  })

  it('throws by pulling back in the field and letting go', async () => {
    const { commands, field } = await played(MINE)
    expect(screen.getAllByRole('button', { name: 'Größe 2' })).toHaveLength(3)

    pull(field, -65)

    expect(commands()).toEqual(['throw SIZE_2 0 500 500'])
    expect(await screen.findByText('Dein Ball fliegt …')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Größe 2' })).toHaveLength(2)
  })

  it('changes ball and way of throwing with buttons and keys', async () => {
    const view = snowballFightView({ me: 'Anna' })
    view.throwers[0] = thrower('Anna', { balls: ['SIZE_1', 'SIZE_4'] })
    const { commands, field } = await played(view)

    fireEvent.click(screen.getByRole('button', { name: 'Größe 4' }))
    fireEvent.click(screen.getByRole('button', { name: 'Wurfart: hoch' }))
    expect(await screen.findByRole('button', { name: 'Wurfart: flach' })).toBeInTheDocument()
    fireEvent.keyDown(window, { code: 'KeyQ', key: 'q' })
    expect(await screen.findByRole('button', { name: 'Wurfart: hoch' })).toBeInTheDocument()

    pull(field, -130)
    expect(commands()).toEqual(['throw SIZE_4 0 500 1000'])
  })

  it('forms a ball while the button or the space bar is held', async () => {
    const { commands } = await played(MINE)

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Formen (halten)' }))
    const button = await screen.findByRole('button', { name: 'Loslassen!' })
    fireEvent.pointerUp(button)
    fireEvent.keyDown(window, { code: 'Space', key: ' ' })
    fireEvent.keyUp(window, { code: 'Space', key: ' ' })

    expect(commands()).toEqual(['duck', 'stand', 'duck', 'stand'])
  })

  it('says before the start on which side one stands', async () => {
    await played({ ...MINE, phase: 'ready' })
    expect(screen.getByText('Du stehst links!')).toBeInTheDocument()
  })

  it('offers no controls while paused', async () => {
    const { commands, field } = await played(MINE, false)
    pull(field, -65)
    expect(screen.getByRole('button', { name: 'Formen (halten)' })).toBeDisabled()
    expect(commands()).toEqual([])
  })

  it('shows the best three and the own place in the end', async () => {
    await played(RESULT)

    const result = within(screen.getByRole('region', { name: 'Ergebnis' }))
    expect(result.getAllByRole('listitem').map((row) => row.textContent)).toEqual([
      '1. Carla · 4 Treffer12 Punkte',
      '2. Ben · 4 Treffer7 Punkte',
      '3. Anna · 3 Treffer7 Punkte',
      '4. Eva · 1 Treffer1 Punkt',
    ])
    expect(result.getByText('Blau +10')).toBeInTheDocument()
    expect(screen.getByText('Team Blau gewinnt die Schlacht!')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('shows the points of both teams on the TV and plops for a small hit', async () => {
    const play = vi.fn()
    await actNow(async () => {
      render(
        <PlaySoundContext value={play}>
          <SnowballFightSpectatorView
            content={snowballFightView({ flying: [snowball(1), snowball(2)] })}
            signalAt={Date.now() - 2500}
          />
        </PlaySoundContext>,
      )
    })

    tellMovement(ended(1, { end: 'HIT', target: 'Carla', points: 2 }))
    tellMovement(ended(2, { end: 'HIT', target: 'Carla', points: 5 }))
    tellMovement({ type: 'throwerChanged', thrower: thrower('Anna', { points: 7 }) })

    expect(await screen.findByText('Rot 7')).toBeInTheDocument()
    expect(play.mock.calls).toEqual([['plop']])
  })

  it('shocks who is hit hard and has sounds for the special moments', () => {
    const bigHit = { type: 'bigHit', nickname: 'Anna', team: 'RED', target: 'Carla' }
    const giant = { type: 'giantCaught', nickname: 'Anna', team: 'RED' }
    const fell = { type: 'wallFell', team: 'RED' }
    expect(avatarCues(bigHit)).toEqual([{ mood: 'shocked', player: 'Carla' }])
    expect(avatarCues(fell)).toEqual([])
    for (const effect of [bigHit, giant, fell]) {
      expect(sounds(effect)).not.toHaveLength(0)
    }
    expect(sounds(ended(1))).toBeUndefined()
    expect(snowballFight.applauds?.(giant)).toBe(true)
  })
})
