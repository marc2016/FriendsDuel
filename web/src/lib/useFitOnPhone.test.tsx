import { render, screen } from '@testing-library/react'
import { useRef } from 'react'
import { TIGHTEST_FIT, useFitOnPhone } from './useFitOnPhone'

/** A page as high as its text says, which gives up 50 px with every step. */
function Page({ height, active = true }: { height: number; active?: boolean }) {
  const page = useRef<HTMLElement>(null)
  useFitOnPhone(page, active)
  return <main ref={page}>{height}</main>
}

describe('useFitOnPhone', () => {
  beforeEach(() => {
    vi.stubGlobal('innerHeight', 600)
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return Number(this.textContent) - 50 * Number(this.dataset.fit ?? 0)
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  const fit = () => screen.getByRole('main').dataset.fit

  it('leaves everything on a page that fits', () => {
    render(<Page height={600} />)

    expect(fit()).toBe('0')
  })

  it('takes as few steps as the page needs, and more once it grows', async () => {
    const { rerender } = render(<Page height={690} />)
    expect(fit()).toBe('2')

    rerender(<Page height={740} />)

    await vi.waitFor(() => expect(fit()).toBe('3'))
  })

  it('gives the decoration back once the page is shorter again', async () => {
    const { rerender } = render(<Page height={800} />)
    expect(fit()).toBe('4')

    rerender(<Page height={620} />)

    await vi.waitFor(() => expect(fit()).toBe('1'))
  })

  it('stops at the tightest step', () => {
    render(<Page height={5000} />)

    expect(fit()).toBe(String(TIGHTEST_FIT))
  })

  it('leaves a large screen alone', () => {
    render(<Page height={5000} active={false} />)

    expect(fit()).toBeUndefined()
  })
})
