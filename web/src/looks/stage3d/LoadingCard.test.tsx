import { render, screen } from '@testing-library/react'
import { useStage3d, type Stage3d } from '@/looks/stage3d/engine'
import { LoadingCard } from '@/looks/stage3d/LoadingCard'

vi.mock('@/looks/stage3d/engine', () => ({ useStage3d: vi.fn() }))

function show(stage: Partial<Stage3d>) {
  vi.mocked(useStage3d).mockReturnValue({ status: 'off', scenes: [], games: [], ...stage })
  render(<LoadingCard />)
}

describe('LoadingCard', () => {
  it('tells while the 3D show loads and how much is there', () => {
    show({ status: 'loading', loaded: 0.4 })

    const card = screen.getByRole('status')
    expect(card).toHaveTextContent('3D-Show wird geladen')
    expect(card.querySelector('.stage3d-loading-bar > span')).toHaveStyle({ width: '40%' })
  })

  it.each(['off', 'ready', 'failed'] as const)('says nothing when the show is %s', (status) => {
    show({ status })

    expect(screen.queryByRole('status')).toBeNull()
  })
})
