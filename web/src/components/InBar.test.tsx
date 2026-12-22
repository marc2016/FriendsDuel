import { render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { ControlsSlot, InBar } from '@/components/InBar'

function Page() {
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  return (
    <ControlsSlot value={slot}>
      <section aria-label="Wand">
        <InBar>
          <button type="button">STOPP</button>
        </InBar>
      </section>
      <section aria-label="Leiste" ref={setSlot} />
    </ControlsSlot>
  )
}

describe('InBar', () => {
  it('puts the controls of a phone view into the place the platform offers', () => {
    render(<Page />)

    expect(
      within(screen.getByRole('region', { name: 'Leiste' })).getByRole('button', { name: 'STOPP' }),
    ).toBeVisible()
    expect(within(screen.getByRole('region', { name: 'Wand' })).queryByRole('button')).toBeNull()
  })

  it('leaves them where they are without such a place', () => {
    render(
      <InBar>
        <button type="button">STOPP</button>
      </InBar>,
    )

    expect(screen.getByRole('button', { name: 'STOPP' })).toBeVisible()
  })
})
