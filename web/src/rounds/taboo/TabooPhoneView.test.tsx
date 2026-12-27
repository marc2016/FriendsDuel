import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { EXPLAINING, GUARDING, GUESSING, NEXT_READY, READY, TYPED_GUESSING } from './fixtures'
import { TabooPhoneView } from './TabooPhoneView'

describe('TabooPhoneView', () => {
  it('offers the explainer Los before the turn and sends choice 0', async () => {
    const act = vi.fn()
    render(<TabooPhoneView content={READY} allowedActions={['SUGGEST']} act={act} />)

    expect(screen.getByText('Du erklärst gleich für Team Rot.')).toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'Los' }))

    expect(act).toHaveBeenCalledWith('SUGGEST', { choice: 0 })
  })

  it('shows the explainer the card with Richtig and Weiter', async () => {
    const act = vi.fn()
    render(<TabooPhoneView content={EXPLAINING} allowedActions={['SUGGEST']} act={act} />)

    const card = screen.getByRole('region', { name: 'Karte' })
    expect(within(card).getByText('Strand')).toBeVisible()
    const forbidden = within(card).getByRole('list', { name: 'Verbotene Wörter' })
    expect(
      within(forbidden)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['Sand', 'Meer', 'Sonne', 'Urlaub', 'baden'])
    await userEvent.click(screen.getByRole('button', { name: 'Richtig' }))
    await userEvent.click(screen.getByRole('button', { name: 'Weiter' }))

    expect(act.mock.calls).toEqual([
      ['SUGGEST', { choice: 1 }],
      ['SUGGEST', { choice: 2 }],
    ])
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('shows a guardian the card but no buttons', () => {
    render(<TabooPhoneView content={GUARDING} allowedActions={['BUZZ']} act={vi.fn()} />)

    expect(screen.getByText('Strand')).toBeVisible()
    expect(screen.getByText('Verbotenes Wort oder Teil des Begriffs? Dann buzzern!')).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Richtig' })).not.toBeInTheDocument()
  })

  it('shows the guessing team who explains, the points and the done cards but no card', () => {
    render(<TabooPhoneView content={GUESSING} allowedActions={[]} act={vi.fn()} />)

    expect(screen.getByText('Anna erklärt für Team Rot')).toBeVisible()
    expect(screen.getByText('Ruft die Lösung laut!')).toBeVisible()
    expect(screen.getByText('Punkte dieses Zugs: 5')).toBeVisible()
    const done = screen.getByRole('list', { name: 'Erledigte Karten' })
    expect(within(done).getByText('Zahnbürste')).toBeVisible()
    expect(screen.queryByRole('region', { name: 'Karte' })).not.toBeInTheDocument()
  })

  it('shows typed hints and missed guesses', () => {
    render(<TabooPhoneView content={TYPED_GUESSING} allowedActions={['ANSWER']} act={vi.fn()} />)

    const lines = screen.getByRole('list', { name: 'Hinweise und Tipps' })
    expect(within(lines).getByText('Anna: Da liegt man im Liegestuhl')).toBeVisible()
    expect(within(lines).getByText('Ben tippt „Küste“ – daneben')).toBeVisible()
  })

  it('gives the explainer a hint field when typed and shows a rejection under it', async () => {
    const act = vi.fn()
    const typed = { ...EXPLAINING, explaining: 'TYPED' as const }
    const { rerender } = render(
      <TabooPhoneView content={typed} allowedActions={['SUGGEST']} act={act} />,
    )

    await userEvent.type(screen.getByRole('textbox', { name: 'Hinweis' }), 'Sandburg')
    await userEvent.click(screen.getByRole('button', { name: 'Senden' }))
    expect(act).toHaveBeenCalledWith('SUGGEST', { text: 'Sandburg' })

    rerender(
      <TabooPhoneView
        content={typed}
        allowedActions={['SUGGEST']}
        act={act}
        problem="Dein Hinweis enthält das verbotene Wort „Sand“."
      />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Dein Hinweis enthält das verbotene Wort „Sand“.',
    )
  })

  it('shows the result of the turn before while the next team gets ready', () => {
    render(<TabooPhoneView content={NEXT_READY} allowedActions={[]} act={vi.fn()} />)

    expect(screen.getByText('Carla erklärt gleich für Team Blau.')).toBeVisible()
    const previous = screen.getByRole('region', { name: 'Voriger Zug' })
    expect(within(previous).getByText('Anna für Team Rot: 0 Punkte')).toBeVisible()
    expect(within(previous).getByText('Verstoß, gemeldet von Carla')).toBeVisible()
    expect(within(previous).getByText('Zeit abgelaufen')).toBeVisible()
  })
})
