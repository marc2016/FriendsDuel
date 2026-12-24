import { act as reactAct, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ColourSequenceSettings, ColourSequenceView } from '@/generated/messages'
import { ROUND_TYPE_BLOCKS } from '@/rounds/roundTypes'
import { avatarCues, colourSequence, sounds } from './colourSequence'
import { summary } from './colourSequenceText'
import { OVER, REPEATING, WATCHING } from './fixtures'

const DEFAULTS: ColourSequenceSettings = {
  startLength: 3,
  maxLength: 12,
  points: 20,
  showOnPhones: true,
}

function renderPhone(content: ColourSequenceView, act = vi.fn(), allowed = ['SUGGEST']) {
  render(
    <colourSequence.PhoneView
      content={content}
      allowedActions={allowed as never}
      act={act}
      signalAt={null}
    />,
  )
  return act
}

describe('the colour sequence', () => {
  it('is a known round type', () => {
    expect(ROUND_TYPE_BLOCKS.colourSequence).toBe(colourSequence)
  })

  it('sums up its settings', () => {
    expect(summary(DEFAULTS)).toBe('3 bis 12 Farben · 20 Punkte')
    expect(summary({ ...DEFAULTS, points: 1, showOnPhones: false })).toBe(
      '3 bis 12 Farben · 1 Punkt · nur am Fernseher',
    )
  })

  it('gives every lit field its own tone and nothing else a tone', () => {
    const red = sounds({ type: 'padLit', pad: 'RED', step: 1 })
    const yellow = sounds({ type: 'padLit', pad: 'YELLOW', step: 2 })
    expect(red).toEqual([{ type: 'square', frequency: 523, delay: 0, duration: 0.4 }])
    expect(yellow?.[0].frequency).toBe(1047)
    expect(sounds({ type: 'result', winners: ['RED'] })).toBeUndefined()
  })

  it('shocks a player who goes out and saddens the team without the win', () => {
    expect(avatarCues({ type: 'playerOut', player: 'Ben', team: 'RED', length: 3 })).toEqual([
      { mood: 'shocked', player: 'Ben' },
    ])
    expect(avatarCues({ type: 'result', winners: ['BLUE'] })).toEqual([
      { mood: 'sad', team: 'RED' },
    ])
    expect(avatarCues({ type: 'result', winners: ['RED', 'BLUE'] })).toEqual([])
    expect(avatarCues({ type: 'padLit', pad: 'RED', step: 1 })).toEqual([])
  })

  it('lets the host set lengths, points and the phones', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <colourSequence.SettingsFields
        settings={DEFAULTS}
        onChange={onChange}
        idPrefix="entry-0"
        choices={null}
      />,
    )

    expect(screen.getByLabelText('Startlänge')).toHaveValue(3)
    expect(screen.getByLabelText('Höchstlänge')).toHaveAttribute('min', '3')
    await user.click(screen.getByLabelText('Folge auch auf den Handys'))

    expect(onChange).toHaveBeenLastCalledWith({ ...DEFAULTS, showOnPhones: false })
  })
})

describe('the colour sequence on the phone', () => {
  it('lights the field the TV lights while watching', () => {
    renderPhone(WATCHING)

    expect(screen.getByText('Gut zusehen … Farbe 2 von 4')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Grün (Plus)' })).toHaveAttribute('data-lit', 'true')
    expect(screen.getByRole('button', { name: 'Rot (Dreieck)' })).toHaveAttribute(
      'data-lit',
      'false',
    )
    expect(screen.getByRole('button', { name: 'Rot (Dreieck)' })).toBeDisabled()
  })

  it('points to the TV when the sequence is only shown there', () => {
    renderPhone({ ...WATCHING, showOnPhones: false })

    expect(screen.getByText('Schau auf den Fernseher')).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Grün (Plus)' })).toBeNull()
  })

  it('sends a tap with its place and shows it at once', () => {
    const act = renderPhone(REPEATING)

    expect(screen.getByText('1 von 4 richtig')).toBeVisible()
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Gelb (Raute)' }))

    expect(act).toHaveBeenCalledWith('SUGGEST', { text: '2', choice: 3 })
    expect(screen.getByText('2 von 4 richtig')).toBeVisible()
    const taps = within(screen.getByRole('list', { name: 'Deine Tipps' })).getAllByRole('listitem')
    expect(taps.map((tap) => tap.getAttribute('aria-label'))).toEqual([
      'Dreieck',
      'Raute',
      'offen',
      'offen',
    ])
  })

  it('sends at most one tap in a tenth of a second', () => {
    vi.useFakeTimers()
    try {
      const act = renderPhone(REPEATING)
      const blue = screen.getByRole('button', { name: 'Blau (Quadrat)' })

      fireEvent.pointerDown(blue)
      fireEvent.pointerDown(blue)
      expect(act).toHaveBeenCalledTimes(1)

      reactAct(() => vi.advanceTimersByTime(150))
      fireEvent.pointerDown(blue)
      expect(act).toHaveBeenCalledTimes(2)
      expect(act).toHaveBeenLastCalledWith('SUGGEST', { text: '3', choice: 1 })
    } finally {
      vi.useRealTimers()
    }
  })

  it('waits once the own sequence is complete', () => {
    renderPhone({ ...REPEATING, me: 'Carla', myTaps: ['RED', 'BLUE', 'GREEN', 'YELLOW'] })

    expect(screen.getByText('Geschafft – warte auf die anderen')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Rot (Dreieck)' })).toBeDisabled()
  })

  it('tells a player who is out to watch', () => {
    renderPhone({ ...REPEATING, me: 'Ben' })

    expect(screen.getByText('Raus bei 3 – schau zu')).toBeVisible()
    expect(screen.queryByRole('list', { name: 'Deine Tipps' })).toBeNull()
  })

  it('counts who is still in and who is done', () => {
    renderPhone(REPEATING)

    expect(screen.getByText('Noch 2 dabei · 1 fertig')).toBeVisible()
  })

  it('has the taps stand above the heads of a large screen and greys out who is out', () => {
    expect(colourSequence.taskPanel?.figures?.(REPEATING, [])).toMatchObject({
      Anna: { says: '1' },
      Carla: { says: '4 ✓' },
      Ben: { says: 'Raus bei 3', out: true },
    })
  })

  it('names the winning team at the end', () => {
    renderPhone(OVER)

    expect(screen.getByRole('region', { name: 'Ergebnis' })).toHaveTextContent('Team Blau gewinnt')
  })
})

describe('the colour sequence on the TV', () => {
  function renderTv(content: ColourSequenceView) {
    render(<colourSequence.SpectatorView content={content} />)
  }

  it('shows the lit field, the length and the rule', () => {
    renderTv({ ...WATCHING, showOnPhones: false })

    expect(screen.getByText('Folge · 4 Farben')).toBeVisible()
    expect(screen.getByRole('img', { name: 'Grün (Plus) leuchtet' })).toBeVisible()
    expect(screen.getByText(/Alle tippen die Folge nach/)).toBeVisible()
  })

  it('asks everyone to repeat and darkens all fields', () => {
    renderTv(REPEATING)

    expect(screen.getByText('Jetzt nachtippen')).toBeVisible()
    expect(screen.queryByRole('img', { name: /leuchtet/ })).toBeNull()
  })

  it('calls a tie', () => {
    renderTv({ ...OVER, winners: ['RED', 'BLUE'] })

    expect(screen.getByRole('region', { name: 'Ergebnis' })).toHaveTextContent('Gleichstand')
  })
})
