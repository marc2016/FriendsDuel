import { render, screen, within } from '@testing-library/react'
import { ShowMomentsContext } from '@/connection/showMoments'
import type { PictureWhispersEffectUnion, PictureWhispersView } from '@/generated/messages'
import {
  chainIn,
  CHOOSING,
  drawing,
  FIVE_STEPS,
  withVotes,
} from '@/rounds/pictureWhispers/fixtures'
import { PictureWhispersSpectatorView } from '@/rounds/pictureWhispers/PictureWhispersSpectatorView'

function popping(content: PictureWhispersView, effect: PictureWhispersEffectUnion) {
  const { unmount } = render(
    <ShowMomentsContext
      value={[{ id: 7, moment: { type: 'roundEffect', roundType: 'pictureWhispers', effect } }]}
    >
      <PictureWhispersSpectatorView content={content} />
    </ShowMomentsContext>,
  )
  const numbers = screen
    .getAllByRole('listitem')
    .map((step, index) => (step.classList.contains('motion-safe:animate-pop') ? index + 1 : 0))
    .filter((number) => number > 0)
  unmount()
  return numbers
}

describe('picture whispers on the television', () => {
  it('shows that Carla is done and neither a picture nor a sentence', () => {
    render(<PictureWhispersSpectatorView content={{ ...drawing(), task: null, done: ['Carla'] }} />)

    expect(screen.getByRole('heading', { name: 'Zeichnen und beschreiben!' })).toBeInTheDocument()
    expect(screen.getByText('Durchgang 1 von 4')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Anna',
      'Ben',
      'Eva',
      'Carla ✓ ist fertig',
      'Dennis',
      'Finn',
    ])
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('says that everybody chooses a sentence, and at the end that the round is over', () => {
    const { rerender } = render(<PictureWhispersSpectatorView content={CHOOSING} />)
    expect(screen.getByRole('heading', { name: 'Sucht euch einen Satz aus!' })).toBeInTheDocument()
    expect(screen.queryByText(/Durchgang/)).not.toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Spieler' })).toBeInTheDocument()

    rerender(<PictureWhispersSpectatorView content={{ ...CHOOSING, phase: 'OVER' }} />)

    expect(
      screen.getByRole('heading', { name: 'Die Stille Post ist angekommen.' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('shows the steps that have appeared, each with its player and team', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    render(
      <PictureWhispersSpectatorView
        content={chainIn('SHOWING', { steps: FIVE_STEPS.slice(0, 3) })}
      />,
    )

    expect(screen.getByText('Kette 1 von 6')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'So hat sich der Satz verändert' }),
    ).toBeInTheDocument()
    const steps = within(screen.getByRole('list', { name: 'Kette von Anna' })).getAllByRole(
      'listitem',
    )
    expect(steps.map((step) => step.dataset.team)).toEqual(['RED', 'BLUE', 'RED'])
    expect(steps[0]).toHaveTextContent('Anna beginnt mitEin Pinguin bestellt Pizza')
    expect(steps[1]).toHaveTextContent('Carla')
    expect(within(steps[1]).getByRole('img', { name: 'Zeichnung' })).toBeInTheDocument()
    expect(steps[2]).toHaveTextContent('Ben schreibtEin Kellner serviert Torte')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('counts who has voted and then shows how many votes the steps got', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    const { rerender } = render(
      <PictureWhispersSpectatorView content={{ ...chainIn('VOTING'), done: ['Anna', 'Finn'] }} />,
    )
    expect(
      screen.getByRole('heading', { name: 'Welcher Schritt ist am lustigsten?' }),
    ).toBeInTheDocument()
    expect(screen.getByText('2 von 6 sind fertig')).toBeInTheDocument()

    rerender(
      <PictureWhispersSpectatorView
        content={chainIn('RESULT', { steps: withVotes(0, 1, 5, 0, 0) })}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Das war am lustigsten!' })).toBeInTheDocument()
    expect(screen.queryByText(/fertig/)).not.toBeInTheDocument()
    const steps = screen.getAllByRole('listitem')
    expect(steps[1]).toHaveTextContent('1 Stimme')
    expect(steps[2]).toHaveTextContent('5 Stimmen')
    expect(screen.getAllByText(/Stimme/)).toHaveLength(2)
    expect(steps.map((step) => step.dataset.winner)).toEqual([
      undefined,
      undefined,
      'true',
      undefined,
      undefined,
    ])
  })

  it('says so if a chain got no votes', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    render(
      <PictureWhispersSpectatorView
        content={chainIn('RESULT', { steps: withVotes(0, 0, 0, 0, 0) })}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Keine Stimmen für diese Kette' })).toBeVisible()
    expect(document.querySelector('[data-winner]')).toBeNull()
  })

  it('lets the step that appears pop up, and then the steps with the most votes', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)

    expect(
      popping(chainIn('SHOWING', { steps: FIVE_STEPS.slice(0, 3) }), {
        type: 'stepShown',
        step: 3,
      }),
    ).toEqual([3])
    expect(
      popping(chainIn('RESULT', { steps: withVotes(0, 1, 0, 1, 0) }), {
        type: 'votesShown',
        winners: ['Carla', 'Dennis'],
      }),
    ).toEqual([2, 4])
  })

  it('leads with arrows from step to step', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    render(<PictureWhispersSpectatorView content={chainIn('SHOWING')} />)

    expect(
      screen
        .getAllByRole('listitem')
        .map((step) => step.querySelector<HTMLElement>('[data-arrow]')?.dataset.arrow),
    ).toEqual([undefined, 'right', 'down', 'left', 'down'])
  })

  it('puts the third and last step of a short chain in the middle, its arrow below the second', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    render(
      <PictureWhispersSpectatorView
        content={chainIn('SHOWING', { steps: FIVE_STEPS.slice(0, 3), stepCount: 3 })}
      />,
    )

    const last = screen.getAllByRole('listitem')[2]
    expect(last).toHaveClass('col-span-2', 'mx-auto')
    expect(last.querySelector('[data-arrow="down"]')).toHaveClass('left-4/5')
  })
})
