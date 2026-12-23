import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { UndercoverView, WhoAmIView, WordRoundView } from '@/generated/messages'
import { undercover } from '@/rounds/undercover/undercover'
import { whoAmI } from '@/rounds/whoAmI/whoAmI'
import { wordRound } from '@/rounds/wordRound/wordRound'
import type { RoundTypeBlocks } from '@/rounds/roundTypes'

const players = (count: number) =>
  Array.from({ length: count }, (_, place) => ({
    nickname: `Spieler ${place + 1}`,
    filled: 0,
    questionsLeft: 5,
  }))

function cameraOf(blocks: RoundTypeBlocks, content: object) {
  return typeof blocks.camera === 'function' ? blocks.camera(content) : blocks.camera
}

describe('the question games in the studio', () => {
  it.each([
    ['Undercover', undercover, 8],
    ['Wer bin ich?', whoAmI, 8],
    ['Stadt, Land, Fluss', wordRound, 4],
  ])('shows %s on the broad wall until it has too many players', (_, blocks, most) => {
    expect(cameraOf(blocks, { players: players(most) })).toBe('wide')
    expect(cameraOf(blocks, { players: players(most + 1) })).toBe('close')
  })

  it('lets the teams step aside while the words are checked and the spy is revealed', () => {
    const checking = { phase: 'checking', players: players(2), categories: ['Stadt'] }
    expect(wordRound.taskPanel!.finished!(checking as unknown as WordRoundView)).toBeNull()
    const revealing = { phase: 'revealing', players: players(4), voted: [] }
    expect(undercover.taskPanel!.finished!(revealing as unknown as UndercoverView)).toBeNull()
  })

  it('lights the lamp of whoever has a word in every category', () => {
    const [anna, ben] = players(2)
    const writing = {
      phase: 'writing',
      players: [{ ...anna, filled: 2 }, ben],
      categories: ['Stadt', 'Land'],
    }
    expect(wordRound.taskPanel!.finished!(writing as unknown as WordRoundView)).toEqual({
      'Spieler 1': true,
      'Spieler 2': false,
    })
  })

  it('gives the bar of a large screen the votes on a question and „Stopp“ on the words', async () => {
    const act = vi.fn()
    const Votes = whoAmI.taskPanel!.Choices!
    const voting = { players: players(2), turn: { player: 'Spieler 1', phase: 'VOTING' } }
    const { unmount } = render(
      <Votes
        content={voting as unknown as WhoAmIView}
        allowedActions={['SUGGEST']}
        act={act}
        problem="Zu spät."
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Nein' }))
    expect(act).toHaveBeenLastCalledWith('SUGGEST', { choice: 1 })
    expect(screen.getByRole('alert')).toHaveTextContent('Zu spät.')
    unmount()

    const Stopp = wordRound.taskPanel!.Choices!
    const full = { phase: 'writing', turnCount: 3, stoppedBy: null, ownSheet: ['Ulm'] }
    render(
      <Stopp content={full as unknown as WordRoundView} allowedActions={['SUGGEST']} act={act} />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Stopp' }))
    expect(act).toHaveBeenLastCalledWith('SUGGEST', { text: 'stopp' })
  })
})
