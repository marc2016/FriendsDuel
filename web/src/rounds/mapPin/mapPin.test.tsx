import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LookContext } from '@/looks/lookContext'
import { ShowMomentsContext } from '@/connection/showMoments'
import type { MapPinSettings, MapPinView, TeamView } from '@/generated/messages'
import { PINNING, REVEALED } from '@/rounds/mapPin/fixtures'
import {
  asText,
  mapPaths,
  placeOnMap,
  positionOnMap,
  softMapPaths,
} from '@/rounds/mapPin/germanyMap'
import { avatarCues, mapPin, sounds, summary } from '@/rounds/mapPin/mapPin'
import { MapPinPhoneView } from '@/rounds/mapPin/MapPinPhoneView'
import { MapPinSettingsFields } from '@/rounds/mapPin/MapPinSettingsFields'
import { MapPinSpectatorView } from '@/rounds/mapPin/MapPinSpectatorView'
import { bonusTextOf, resultTextOf } from '@/rounds/mapPin/texts'

const SETTINGS: MapPinSettings = {
  places: 5,
  pack: null,
  packName: null,
  secondsToPin: 30,
  points: 10,
  bullseyeBonus: 5,
  showStates: true,
}
const TEAMS = [
  { id: 'RED', players: [{ nickname: 'Anna', self: true }] },
  { id: 'BLUE', players: [{ nickname: 'Dirk', self: false }] },
] as unknown as TeamView[]
const REVEAL = REVEALED.reveal!

function phoneWith(view: MapPinView, mayAct = true, problem?: string) {
  const act = vi.fn()
  const element = (content: MapPinView) => (
    <MapPinPhoneView
      content={content}
      allowedActions={mayAct ? ['SUGGEST', 'ANSWER'] : []}
      act={act}
      problem={problem}
      teams={TEAMS}
    />
  )
  const { rerender } = render(element(view))
  return { act, show: (content: MapPinView) => rerender(element(content)) }
}

/** The board as 100 × 200 pixels at the corner of the page. */
function board() {
  const element = screen.getByTestId('pin-board')
  element.getBoundingClientRect = () => new DOMRect(0, 0, 100, 200)
  return element
}

const at = (clientX: number, clientY: number, pointerType = 'mouse') => ({
  clientX,
  clientY,
  pointerId: 1,
  pointerType,
})

describe('the map', () => {
  it('finds the place of a position and back', () => {
    const { x, y } = placeOnMap({ latitude: 51.15, longitude: 10.45 })
    expect(x).toBeCloseTo(0.5)
    expect(y).toBeCloseTo(0.5)
    expect(positionOnMap(x, y)).toEqual({ latitude: 51.15, longitude: 10.45 })
  })

  it('keeps a pin that is dragged beyond the edge on the map', () => {
    expect(positionOnMap(-1, 2)).toEqual({ latitude: 47.1, longitude: 5.6 })
  })

  it('draws the land, the states and the rivers', () => {
    const layers = [...mapPaths().keys()]
    expect(layers).toEqual(
      expect.arrayContaining(['shore', 'abroad', 'frontier', 'water', 'border', 'state-0']),
    )
  })
})

describe('the map in Trickfilm', () => {
  it('has the same layers with round outlines', () => {
    const soft = softMapPaths()
    expect([...soft.keys()].sort()).toEqual([...mapPaths().keys()].sort())
    expect([...soft.values()].every((path) => path.includes('Q'))).toBe(true)
  })

  it.each([
    ['animated', 0],
    ['pixel', 6],
  ] as const)('draws the map, the pins and the flag to suit %s', (look, square) => {
    const { container } = render(
      <LookContext value={look}>
        <MapPinSpectatorView content={REVEALED} />
      </LookContext>,
    )
    expect(container.querySelectorAll('[shape-rendering="crispEdges"]')).toHaveLength(square)
  })
})

describe('the phone while pinning', () => {
  it('puts the pin where the player taps and tells the server', () => {
    const { act } = phoneWith(PINNING)
    expect(screen.getByRole('heading', { name: 'Kassel' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Tippe auf die Karte' })).toBeDisabled()

    fireEvent.pointerDown(board(), at(50, 100))
    fireEvent.pointerUp(board(), at(50, 100))

    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', { text: '51.1500 10.4500' })
  })

  it('locks the pin with the button', async () => {
    const { act } = phoneWith(PINNING)
    fireEvent.pointerDown(board(), at(50, 100))
    fireEvent.pointerUp(board(), at(50, 100))

    await userEvent.click(screen.getByRole('button', { name: 'Hier liegt’s!' }))

    expect(act).toHaveBeenLastCalledWith('ANSWER', { text: '51.1500 10.4500' })
  })

  it('moves the pin along with a finger that drags beside it', () => {
    const { act } = phoneWith({
      ...PINNING,
      ownPin: { latitude: 51.15, longitude: 10.45, locked: false },
    })
    fireEvent.pointerDown(board(), at(10, 10, 'touch'))
    fireEvent.pointerMove(board(), at(20, 30, 'touch'))
    fireEvent.pointerUp(board(), at(20, 30, 'touch'))

    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', {
      text: asText(positionOnMap(0.6, 0.6)),
    })
  })

  it('moves the pin to a tap although it was somewhere else', () => {
    const { act } = phoneWith({
      ...PINNING,
      ownPin: { latitude: 51.15, longitude: 10.45, locked: false },
    })
    fireEvent.pointerDown(board(), at(10, 10, 'touch'))
    fireEvent.pointerMove(board(), at(12, 11, 'touch'))
    fireEvent.pointerUp(board(), at(12, 11, 'touch'))

    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', {
      text: asText(positionOnMap(0.12, 0.055)),
    })
  })

  it('moves the pin with the arrow keys, further with shift', () => {
    const { act } = phoneWith(PINNING)
    fireEvent.keyDown(board(), { key: 'ArrowRight' })
    fireEvent.keyDown(board(), { key: 'ArrowUp', shiftKey: true })
    fireEvent.keyDown(board(), { key: 'a' })
    fireEvent.keyUp(board(), { key: 'ArrowUp' })

    expect(act).toHaveBeenCalledExactlyOnceWith('SUGGEST', {
      text: asText(positionOnMap(0.5 + 1 / 150, 0.5 - 10 / 200)),
    })
  })

  it('leaves a locked pin alone', () => {
    const { act } = phoneWith(
      {
        ...PINNING,
        locked: ['Anna'],
        ownPin: { latitude: 51.15, longitude: 10.45, locked: true },
      },
      false,
    )
    fireEvent.pointerDown(board(), at(10, 10))
    fireEvent.pointerUp(board(), at(10, 10))

    expect(act).not.toHaveBeenCalled()
    expect(screen.getByText('Deine Nadel steckt. 1 von 4 Nadeln stecken fest.')).toBeVisible()
    expect(screen.getByRole('img', { name: 'Deutschlandkarte mit deiner Nadel' })).toBeVisible()
  })

  it('starts the next place without the old pin', () => {
    const { show } = phoneWith(PINNING)
    fireEvent.pointerDown(board(), at(50, 100))
    fireEvent.pointerUp(board(), at(50, 100))

    show({ ...PINNING, placeNumber: 2, question: 'Husum' })

    expect(screen.getByRole('button', { name: 'Tippe auf die Karte' })).toBeDisabled()
  })

  it('shows why the server refused the pin', () => {
    phoneWith(PINNING, true, 'Bitte steck deine Nadel in die Karte.')
    expect(screen.getByText('Bitte steck deine Nadel in die Karte.')).toBeVisible()
  })
})

describe('the reveal', () => {
  it('ranks every pin by its distance and names the place', () => {
    phoneWith(REVEALED, false)

    expect(screen.getByRole('heading', { name: 'Kassel' })).toBeVisible()
    expect(screen.getByText('Hessen')).toBeVisible()
    expect(
      within(screen.getByRole('list', { name: 'Entfernungen' }))
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['1.Dirk32 km', '2.Anna87 km', '3.Carla136 km', '4.Ben226 km'])
    expect(screen.getByText('Dirk ist am nächsten dran: 10 Punkte für Blau')).toBeVisible()
    expect(screen.getByRole('img', { name: 'Deutschlandkarte: Kassel und 4 Nadeln' })).toBeVisible()
  })

  it('repeats a question that did not name the place', () => {
    const riddle = { ...REVEALED, question: 'Hier steht der Herkules' }
    phoneWith(riddle, false)
    render(<MapPinSpectatorView content={riddle} />)
    expect(screen.getAllByText('„Hier steht der Herkules“')).toHaveLength(2)
  })

  it('says who won in every case', () => {
    const [dirk, anna] = REVEAL.pins
    expect(resultTextOf(REVEAL, 'Dirk')).toBe('Du bist am nächsten dran: 10 Punkte für Blau')
    expect(resultTextOf({ ...REVEAL, pins: [], winners: [] })).toBe(
      'Niemand hat eine Nadel gesteckt.',
    )
    expect(
      resultTextOf({
        ...REVEAL,
        pins: [dirk, { ...anna, closest: true }],
        winners: ['RED', 'BLUE'],
        points: { RED: 1, BLUE: 1 },
      }),
    ).toBe('Dirk und Anna sind am nächsten dran: 1 Punkt für Rot, 1 Punkt für Blau')
    expect(bonusTextOf(REVEAL)).toBeNull()
    expect(bonusTextOf({ ...REVEAL, points: { RED: 5, BLUE: 15 } })).toBe(
      'Volltreffer auch für Rot: +5',
    )
  })

  it('gives players who were equally far off the same rank', () => {
    const [dirk, anna] = REVEAL.pins
    phoneWith(
      { ...REVEALED, reveal: { ...REVEAL, pins: [dirk, { ...anna, kilometres: 32 }] } },
      false,
    )
    expect(screen.getAllByText('1.')).toHaveLength(2)
  })
})

describe('the television', () => {
  it('shows who is done, but no pin before the reveal', () => {
    render(<MapPinSpectatorView content={{ ...PINNING, locked: ['Carla'] }} />)

    expect(screen.getByText('Ort 1 von 5')).toBeVisible()
    expect(
      within(screen.getByRole('list', { name: 'Wer fertig ist' }))
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['Anna …', 'Ben …', 'Carla ✓', 'Dirk …'])
    expect(screen.getByRole('img', { name: 'Deutschlandkarte' })).toBeVisible()
  })

  it('lets the pins of a live reveal appear from the farthest to the closest', () => {
    const { container } = render(
      <ShowMomentsContext
        value={[
          {
            id: 7,
            moment: {
              type: 'roundEffect',
              roundType: 'mapPin',
              effect: { type: 'revealed', winners: ['BLUE'] },
            },
          },
        ]}
      >
        <MapPinSpectatorView content={REVEALED} />
      </ShowMomentsContext>,
    )
    const delays = [...container.querySelectorAll<HTMLElement>('[style*="animation-delay"]')].map(
      ({ style }) => style.animationDelay,
    )
    expect(delays).toEqual(['980ms', '980ms', '0ms', '120ms', '240ms', '360ms'])
  })

  it('says so when the catalog had no place', () => {
    const empty = { ...PINNING, question: null, placeCount: 0 }
    render(<MapPinSpectatorView content={empty} />)
    phoneWith(empty)
    expect(screen.getAllByText('Der Katalog hatte keinen Ort für diese Runde.')).toHaveLength(2)
  })
})

describe('the round type', () => {
  it('sums up its settings', () => {
    expect(summary(SETTINGS)).toBe('5 Orte · alle Pakete · 30 s · 10 Punkte')
    expect(summary({ ...SETTINGS, places: 1, pack: 'natur', packName: 'Natur', points: 1 })).toBe(
      '1 Ort · Natur · 30 s · 1 Punkt',
    )
  })

  it('saddens the team that was further off and plays its tones', () => {
    expect(avatarCues({ type: 'revealed', winners: ['BLUE'] })).toEqual([
      { mood: 'sad', team: 'RED' },
    ])
    expect(avatarCues({ type: 'locked', player: 'Anna' })).toEqual([])
    expect(sounds({ type: 'locked', player: 'Anna' })).toHaveLength(1)
    expect(sounds({ type: 'revealed', winners: ['BLUE'] })).toHaveLength(3)
  })

  it('tells above the figures who is done and how far off everybody was', () => {
    const players = PINNING.players
    const notes = mapPin.taskPanel!.figures!
    expect(notes({ ...PINNING, locked: ['Ben'] }, players)).toEqual({ Ben: { says: '✓' } })
    expect(notes(REVEALED, players)).toMatchObject({ Dirk: { says: '32 km' } })
  })

  it('changes its settings', async () => {
    const onChange = vi.fn()
    render(
      <MapPinSettingsFields
        settings={SETTINGS}
        onChange={onChange}
        idPrefix="round-1"
        choices={{
          packs: [
            { id: 'natur', name: 'Natur', hasPlaces: true },
            { id: 'leer', name: 'Leer', hasPlaces: false },
          ],
        }}
      />,
    )
    await userEvent.selectOptions(screen.getByLabelText('Paket'), 'natur')
    expect(onChange).toHaveBeenLastCalledWith({ ...SETTINGS, pack: 'natur', packName: 'Natur' })
    expect(screen.getByRole('option', { name: 'Leer (keine Orte)' })).toBeInTheDocument()

    await userEvent.click(screen.getByLabelText('Bundesländer zeigen'))
    expect(onChange).toHaveBeenLastCalledWith({ ...SETTINGS, showStates: false })
  })
})
