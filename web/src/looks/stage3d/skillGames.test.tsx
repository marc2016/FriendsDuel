import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { BombGlyph } from '@/generated/messages'
import { PixelSign } from '@/looks/PixelSign'
import { useDetailForStage3d } from '@/looks/stage3d/detail'
import { BombControls } from '@/rounds/confettiBomb/BombControls'
import { BombGlyphSign } from '@/rounds/confettiBomb/BombGlyphSign'
import { GLYPH_NAMES } from '@/rounds/confettiBomb/confettiBombText'
import { FRONTS } from '@/rounds/confettiBomb/fixtures'
import { HotPotatoPhoneView } from '@/rounds/hotPotato/HotPotatoPhoneView'
import { potatoView } from '@/rounds/hotPotato/fixtures'
import signs from '../../../../stage3d/games/confetti_bomb/signs.json?raw'

function Detail() {
  return <output data-testid="detail">{JSON.stringify(useDetailForStage3d())}</output>
}

const detail = () => JSON.parse(screen.getByTestId('detail').textContent)
const spots = (container: HTMLElement) =>
  [...container.querySelectorAll('[data-stage-spot]')].map((each) =>
    each.getAttribute('data-stage-spot'),
  )

describe('what the 3D show learns from the skill games', () => {
  it('draws the same signs on the bomb', () => {
    const inGodot = JSON.parse(signs) as Record<BombGlyph, string[]>
    expect(Object.keys(inGodot).sort()).toEqual(Object.keys(GLYPH_NAMES).sort())
    for (const glyph of Object.keys(GLYPH_NAMES) as BombGlyph[]) {
      const { container, unmount } = render(<BombGlyphSign glyph={glyph} />)
      const { container: other, unmount: remove } = render(
        <PixelSign rows={inGodot[glyph]} label={GLYPH_NAMES[glyph]} />,
      )
      expect(other.innerHTML).toBe(container.innerHTML)
      unmount()
      remove()
    }
  })

  it('tells which wire is chosen and where the wires are', () => {
    const { container } = render(
      <>
        <BombControls front={FRONTS.wires} enabled act={vi.fn()} clockEnd={null} />
        <Detail />
      </>,
    )
    expect(spots(container)).toEqual(
      expect.arrayContaining(['front', 'serial', 'wire-0', 'wire-4', 'cut']),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Draht 2: Blau' }))
    expect(detail()).toEqual({ wire: 1 })
  })

  it('tells that the button is held', () => {
    render(
      <>
        <BombControls front={FRONTS.button} enabled act={vi.fn()} clockEnd={null} />
        <Detail />
      </>,
    )
    act(() => void fireEvent.pointerDown(screen.getByRole('button', { name: 'PARTY' })))
    expect(detail()).toEqual({ held: true })
  })

  it('marks at whom the potato can be thrown', () => {
    const { container } = render(
      <HotPotatoPhoneView
        content={potatoView({ taps: 8 })}
        allowedActions={['SUGGEST']}
        act={vi.fn()}
      />,
    )
    expect(spots(container)).toEqual(['picture', 'throw-Carla', 'throw-Dirk'])
  })
})
