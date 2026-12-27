import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { CardGolfSettings, CardGolfView, TeamView } from '@/generated/messages'
import { LookContext } from '@/looks/lookContext'
import { avatarCues, cardGolf, sounds } from '@/rounds/cardGolf/cardGolf'
import { CardGolfPhoneView } from '@/rounds/cardGolf/CardGolfPhoneView'
import { CardGolfSettingsFields } from '@/rounds/cardGolf/CardGolfSettingsFields'
import { CardGolfSpectatorView } from '@/rounds/cardGolf/CardGolfSpectatorView'
import {
  averagesText,
  cardHint,
  resultText,
  scoreName,
  summary,
} from '@/rounds/cardGolf/cardGolfText'
import { OWN_TURN, SCORED, TEE_OFF, UNDER_WAY } from '@/rounds/cardGolf/fixtures'

const SETTINGS: CardGolfSettings = { holes: 5, secondsPerHole: 75, points: 10 }
const TEAMS = [
  { id: 'RED', players: [{ nickname: 'Anna', self: true }] },
  { id: 'BLUE', players: [{ nickname: 'Dirk', self: false }] },
] as unknown as TeamView[]

function phoneWith(view: CardGolfView, mayAct = true, problem?: string) {
  const act = vi.fn()
  const element = (content: CardGolfView) => (
    <CardGolfPhoneView
      content={content}
      allowedActions={mayAct ? ['ANSWER'] : []}
      act={act}
      problem={problem}
      teams={TEAMS}
    />
  )
  const { rerender } = render(element(view))
  return { act, show: (content: CardGolfView) => rerender(element(content)) }
}

const targets = () => screen.queryAllByRole('button', { name: /Spalte/ })
const ownPlayer = (change: Partial<CardGolfView['players'][number]>): CardGolfView => ({
  ...OWN_TURN,
  players: OWN_TURN.players.map((player) =>
    player.nickname === 'Anna' ? { ...player, ...change } : player,
  ),
})

describe('the own cards', () => {
  it('leave an empty place where one has been played', () => {
    phoneWith(OWN_TURN)
    const hand = screen.getByRole('list', { name: 'Deine Karten' })
    expect(
      within(hand)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['gespielt', '3Eisen', 'gespielt', '1Putter', 'gespielt'])
    expect(screen.getByText('Fairway: genau die Zahl')).toBeVisible()
    expect(targets()).toHaveLength(0)
  })

  it('show the fields of the chosen card, and a tap on one plays it', async () => {
    const { act } = phoneWith(OWN_TURN)
    await userEvent.click(screen.getByRole('button', { name: '3Eisen' }))
    expect(screen.getByText('Eisen 3 fliegt 3 Felder')).toBeVisible()
    expect(targets()).toHaveLength(4)

    await userEvent.click(screen.getByRole('button', { name: 'Fairway, Spalte 3, Reihe 5' }))

    expect(act).toHaveBeenCalledExactlyOnceWith('ANSWER', { text: '1 2 4' })
    expect(targets()).toHaveLength(0)
  })

  it('can be put back', async () => {
    phoneWith(OWN_TURN)
    await userEvent.click(screen.getByRole('button', { name: '3Eisen' }))
    await userEvent.click(screen.getByRole('button', { name: '3Eisen' }))
    expect(targets()).toHaveLength(0)
  })

  it('are chosen by themselves when only one is left', () => {
    const [, , , putter] = OWN_TURN.hand!.cards
    const played = { number: 0, reaches: [] }
    phoneWith({
      ...OWN_TURN,
      hand: { number: 1, cards: [played, played, played, putter, played] },
    })
    expect(targets()).toHaveLength(1)
  })

  it('forget the choice after a stroke', async () => {
    const { show } = phoneWith(OWN_TURN)
    await userEvent.click(screen.getByRole('button', { name: '3Eisen' }))
    show(ownPlayer({ strokes: 2 }))
    expect(targets()).toHaveLength(0)
  })

  it('wait once the ball is in the cup or picked up', () => {
    const { show } = phoneWith(ownPlayer({ state: 'HOLED' }), false)
    expect(screen.getByText('Eingelocht! Die anderen spielen noch.')).toBeVisible()
    expect(screen.getByRole('button', { name: '3Eisen' })).toBeDisabled()
    show(ownPlayer({ state: 'PICKED_UP', strokes: 7 }))
    expect(screen.getByText('Nach 7 Schlägen ist Schluss. Die anderen spielen noch.')).toBeVisible()
  })

  it('show why the server refused a stroke', () => {
    phoneWith(OWN_TURN, true, 'Bitte wähle eine deiner Karten.')
    expect(screen.getByRole('alert')).toHaveTextContent('Bitte wähle eine deiner Karten.')
  })

  it('are missing for somebody who only watches', () => {
    phoneWith({ ...UNDER_WAY, players: UNDER_WAY.players.slice(1) }, false)
    expect(screen.getByText('Du schaust zu')).toBeVisible()
    expect(screen.queryByRole('list', { name: 'Deine Karten' })).toBeNull()
  })
})

describe('the balls', () => {
  it('share one name on a crowded field, and leave the course in the cup', () => {
    const { rerender } = render(<CardGolfSpectatorView content={TEE_OFF} />)
    expect(screen.getByText('Anna +3')).toBeVisible()
    rerender(<CardGolfSpectatorView content={SCORED} />)
    expect(screen.queryByTestId('ball-Anna')).toBeNull()
  })

  it('fly only when a stroke is seen live', () => {
    const { container, rerender } = render(<CardGolfSpectatorView content={UNDER_WAY} />)
    const flying = () => container.querySelectorAll('[class*="animate-golf-flight"]')
    expect(flying()).toHaveLength(0)
    rerender(<CardGolfSpectatorView content={ownPlayer({ strokes: 2 })} />)
    expect(flying()).toHaveLength(1)
  })

  it.each([
    ['animated', 0],
    ['pixel', 5],
  ] as const)('and the course suit the look %s', (look, square) => {
    const { container } = render(
      <LookContext value={look}>
        <CardGolfSpectatorView content={UNDER_WAY} />
      </LookContext>,
    )
    expect(container.querySelectorAll('[shape-rendering="crispEdges"]')).toHaveLength(square)
  })
})

describe('the television', () => {
  it('shows strokes and the number of cards left, but nobody’s cards', () => {
    render(<CardGolfSpectatorView content={UNDER_WAY} />)
    expect(screen.getByText('Loch 2 von 5')).toBeVisible()
    expect(screen.getByRole('heading', { name: 'Par 3' })).toBeVisible()
    const anna = within(screen.getByRole('list', { name: 'Schläge' })).getAllByRole('listitem')[0]
    expect(within(anna).getByLabelText('1 Schlag')).toBeVisible()
    expect(within(anna).getByRole('img', { name: '2 Karten' })).toBeVisible()
    expect(screen.queryByRole('list', { name: 'Deine Karten' })).toBeNull()
  })

  it('ranks the players once the hole is over', () => {
    render(<CardGolfSpectatorView content={SCORED} />)
    expect(screen.getByText('Blau gewinnt das Loch: 10 Punkte')).toBeVisible()
    expect(screen.getByText('Rot 3,5 · Blau 3 Schläge im Schnitt')).toBeVisible()
    expect(
      within(screen.getByRole('list', { name: 'Schläge' }))
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['AnnaPar3', 'CarlaPar3', 'DirkPar3', 'BenBogey4'])
  })
})

describe('the texts', () => {
  it('say how far a card flies from each ground', () => {
    expect(cardHint(1, 'F')).toBe('Putter 1 fliegt 1 Feld')
    expect(cardHint(5, 'R')).toBe('Rough: Holz 5 fliegt nur 4 Felder')
    expect(cardHint(5, 'B')).toBe('Bunker: Holz 5 fliegt nur 3 Felder')
    expect(cardHint(4, 'G')).toBe('Grün: Hybrid 4 rollt 1 bis 4 Felder')
    expect(cardHint(1, 'G')).toBe('Grün: Putter 1 rollt 1 Feld')
  })

  it('name the score as golfers do', () => {
    const [player] = SCORED.players
    expect(scoreName({ ...player, strokes: 1 }, 3)).toBe('Ass')
    expect(scoreName({ ...player, strokes: 2 }, 3)).toBe('Birdie')
    expect(scoreName({ ...player, strokes: 6 }, 3)).toBeUndefined()
    expect(scoreName({ ...player, state: 'PICKED_UP' }, 3)).toBe('aufgehoben')
    expect(scoreName({ ...player, state: 'PLAYING' }, 3)).toBeUndefined()
  })

  it('say who won in every case', () => {
    const result = SCORED.result!
    expect(resultText({ ...result, winners: ['RED', 'BLUE'], points: { RED: 1, BLUE: 1 } })).toBe(
      'Gleichstand: 1 Punkt für beide',
    )
    expect(resultText({ ...result, winners: [] })).toBe('Niemand hat dieses Loch gespielt.')
    expect(averagesText({ ...result, averages: { BLUE: 3.25 } })).toBe(
      'Blau 3,3 Schläge im Schnitt',
    )
  })
})

describe('the round type', () => {
  it('sums up its settings', () => {
    expect(summary(SETTINGS)).toBe('5 Löcher · 75 s · 10 Punkte')
    expect(summary({ holes: 1, secondsPerHole: 30, points: 1 })).toBe('1 Loch · 30 s · 1 Punkt')
  })

  it('changes each setting on its own', async () => {
    const onChange = vi.fn()
    render(
      <CardGolfSettingsFields
        settings={SETTINGS}
        onChange={onChange}
        idPrefix="entry-1"
        choices={null}
      />,
    )
    for (const label of ['Zahl der Löcher', 'Sekunden je Loch', 'Punkte je Loch']) {
      await userEvent.type(screen.getByLabelText(label), '0')
    }
    const changed = onChange.mock.calls.map(([settings]) => settings)
    expect(changed).toContainEqual({ ...SETTINGS, holes: 50 })
    expect(changed).toContainEqual({ ...SETTINGS, secondsPerHole: 750 })
    expect(changed).toContainEqual({ ...SETTINGS, points: 100 })
  })

  it('shocks a player in a bunker and applauds the hole', () => {
    const struck = { type: 'struck', player: 'Anna', card: 3, intoBunker: true }
    expect(avatarCues(struck)).toEqual([{ mood: 'shocked', player: 'Anna' }])
    expect(avatarCues({ ...struck, intoBunker: false })).toEqual([])
    expect(cardGolf.applauds!({ type: 'scored', winners: ['RED'] })).toBe(true)
    expect(cardGolf.applauds!(struck)).toBe(false)
    expect(cardGolf.oohs!(struck)).toBe(false)
    expect(sounds(struck)[1].type).toBe('sawtooth')
    expect(sounds({ ...struck, intoBunker: false })).toHaveLength(2)
    expect(sounds({ type: 'holed', player: 'Anna', strokes: 3 })).toHaveLength(3)
    expect(sounds({ type: 'scored', winners: [] })).toHaveLength(3)
  })

  it('writes the score above the heads of those who are done', () => {
    const players = SCORED.players.map(({ nickname, team }) => ({ nickname, team }))
    expect(cardGolf.taskPanel!.figures!(SCORED, players)).toMatchObject({
      Anna: { says: 'Par' },
      Ben: { says: 'Bogey' },
    })
    expect(cardGolf.taskPanel!.ownAnswerField!(SCORED)).toBe(true)
  })
})
