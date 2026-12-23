import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ON_CLUES, ON_REVEAL, ON_VOTING } from './fixtures'
import { undercover } from './undercover'
import { UndercoverPhoneView } from './UndercoverPhoneView'

describe('UndercoverPhoneView', () => {
  it('shows Ben his word, the pass, that he is at the clue and the clues so far', () => {
    render(<UndercoverPhoneView content={ON_CLUES} allowedActions={['ANSWER']} act={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Dein Wort: Kaffee' })).toBeVisible()
    expect(undercover.taskPanel!.progress!(ON_CLUES)).toBe('Wortpaar 1 von 2')
    expect(screen.getByText('Hinweisrunde 1 von 2')).toBeVisible()
    expect(screen.getByText('Du bist dran: Gib einen Hinweis zu deinem Wort.')).toBeVisible()
    const clues = screen.getByRole('list', { name: 'Hinweise' })
    expect(within(clues).getByText('heiß')).toBeVisible()
    expect(within(clues).getByText('kein Hinweis')).toBeVisible()
  })

  it('hides the word on a tap and shows it again on the next', async () => {
    render(<UndercoverPhoneView content={ON_CLUES} allowedActions={[]} act={vi.fn()} />)

    await userEvent.click(screen.getByRole('button', { name: 'Dein Wort: Kaffee' }))
    expect(screen.queryByText('Kaffee')).not.toBeInTheDocument()

    await userEvent.click(
      screen.getByRole('button', { name: 'Dein Wort ist verdeckt, antippen zum Zeigen' }),
    )
    expect(screen.getByText('Kaffee')).toBeVisible()
  })

  it('offers Ben a button for every other player when voting and sends the number', async () => {
    const act = vi.fn()
    render(<UndercoverPhoneView content={ON_VOTING} allowedActions={['SUGGEST']} act={act} />)

    const buttons = within(screen.getByRole('list', { name: 'Abstimmung' })).getAllByRole('button')
    expect(buttons.map((button) => button.textContent)).toEqual(['Anna', 'Carla', 'Dirk'])
    await userEvent.click(screen.getByRole('button', { name: 'Carla' }))

    expect(act).toHaveBeenCalledWith('SUGGEST', { choice: 2 })
    const { finished } = undercover.taskPanel!
    expect(finished!(ON_VOTING)).toMatchObject({ Anna: true, Carla: false })
    expect(finished!(ON_CLUES)).toBeUndefined()
    expect(finished!(ON_REVEAL)).toBeNull()
  })

  it('shows Ben his vote once given', () => {
    render(
      <UndercoverPhoneView
        content={{ ...ON_VOTING, voted: ['Anna', 'Ben'], ownVote: 'Carla' }}
        allowedActions={[]}
        act={vi.fn()}
      />,
    )

    expect(screen.getByText('Du hast für Carla gestimmt.')).toBeVisible()
    expect(screen.queryByRole('list', { name: 'Abstimmung' })).not.toBeInTheDocument()
  })

  it('lets only the unmasked spy guess', async () => {
    const act = vi.fn()
    const guessing = { ...ON_VOTING, phase: 'guessing' as const, voted: [], unmasked: 'Carla' }
    const { unmount } = render(
      <UndercoverPhoneView content={guessing} allowedActions={[]} act={vi.fn()} />,
    )
    expect(screen.getByText('Carla ist entlarvt und rät.')).toBeVisible()
    unmount()

    render(
      <UndercoverPhoneView
        content={{ ...guessing, ownNumber: 2, ownWord: 'Tee' }}
        allowedActions={['SUGGEST']}
        act={act}
      />,
    )
    await userEvent.type(screen.getByRole('textbox', { name: 'Wort der Mehrheit' }), 'Kaffee')
    await userEvent.click(screen.getByRole('button', { name: 'Raten' }))

    expect(act).toHaveBeenCalledWith('SUGGEST', { text: 'Kaffee' })
  })

  it('shows the reveal and offers the room admin to accept the guess', async () => {
    const act = vi.fn()
    render(<UndercoverPhoneView content={ON_REVEAL} allowedActions={['ACCEPT_ANSWER']} act={act} />)

    expect(screen.getByText('Carla war der Spion')).toBeVisible()
    expect(screen.getByText('Tee')).toBeVisible()
    expect(screen.getByText('Tipp: Kakao (falsch)')).toBeVisible()
    expect(screen.getByText('Anna → Carla')).toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'Tipp anerkennen' }))

    expect(act).toHaveBeenCalledWith('ACCEPT_ANSWER')
  })

  it('shows a rejection at the voting buttons that sent it', async () => {
    const { rerender } = render(
      <UndercoverPhoneView content={ON_VOTING} allowedActions={['SUGGEST']} act={vi.fn()} />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Anna' }))
    rerender(
      <UndercoverPhoneView
        content={ON_VOTING}
        allowedActions={['SUGGEST']}
        act={vi.fn()}
        problem="Diesen Spieler gibt es nicht."
      />,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Diesen Spieler gibt es nicht.')
  })
})
